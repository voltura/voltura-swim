import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { noticeApplies } from "../src/availability.ts";
import { refreshAdmission } from "../scripts/admission.mjs";
import { parseRegistered } from "../scripts/registered.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { selmaCitySpaWorks, selmaClosureUrl } from "../scripts/selma-city-spa-works.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };

const date = "2026-12-20", stamp = date + "T12:00:00Z";
const grinda = venues.find(v=>v.id==="grinda-sea-lodge-bastu");
const selma = venues.find(v=>v.id==="selma-city-spa-stockholm");
const safe = async (_,fn)=>{try{return await fn();}catch{return undefined;}};
const grindaSource = '<link rel="canonical" href="'+grinda.url+'"><main><h1>Bastu Sea Lodge</h1></main>';
const headline = "Vilka datum håller Selma City Spa stängt?";
function closureHtml(line="Selma City Spa håller stängt från och med 1 februari 2027 till och med 15 maj 2027.", url=selmaClosureUrl, attrs="") {
  return load('<link rel="canonical" href="'+url+'"><main><div itemprop="mainEntity" '+attrs+'><h3 itemprop="name">'+
    headline+'</h3><div itemprop="text"><p>'+line+'</p></div></div></main>');
}
test("A licensed, correctly scoped Sea Lodge sauna listing appears separately from Källviken",()=>{
  const existing=venues.find(v=>v.id==="grinda-kallvikens-bastu");
  assert.notDeepEqual(grinda.location,existing.location);
  const f=parseRegistered(grinda,grindaSource,grindaSource,date,stamp);
  applyReviewedPhotos([f]);
  const s=f.sections[0];
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(s.hours,[]);
  assert.equal(s.sources.hours.checkedAt,"","a product page does not certify hours");
  assert.deepEqual(s.sources.booking,{url:grinda.url,checkedAt:stamp});
  assert.equal(s.booking[0].url,grinda.url);
  assert.equal(s.photos.length,1);
  assert.equal(s.photos[0].cover,true);
  assert.equal(s.photos[0].license.name,"CC0 1.0");
  assert.equal(s.photos[0].credit,"Salgo60");
  assert.throws(()=>parseRegistered(grinda,grindaSource.replace("Bastu Sea Lodge","Bastu Källviken"),grindaSource,date,stamp),
    /Unrecognized facility page/u);
});

test("Selma's published closure is inclusive, but never changes winter hours outside its dates",()=>{
  const x=selmaCitySpaWorks(selma,closureHtml(),date,stamp);
  assert.equal(x.closure.from,"2027-02-01");
  assert.equal(x.closure.to,"2027-05-15");
  assert.equal(noticeApplies(x.closure,"2027-01-31"),false);
  assert.equal(noticeApplies(x.closure,"2027-02-01"),true);
  assert.equal(noticeApplies(x.closure,"2027-05-15"),true);
  assert.equal(noticeApplies(x.closure,"2027-05-16"),false);
  assert.deepEqual(x.hoursSource,{url:selmaClosureUrl,checkedAt:stamp});
  assert.equal(selmaCitySpaWorks(selma,closureHtml(undefined,undefined,"hidden"),date,stamp),undefined);
  assert.equal(selmaCitySpaWorks(selma,closureHtml(undefined,"https://www.example.org/"),date,stamp),undefined);
  assert.equal(selmaCitySpaWorks(selma,closureHtml(), "2027-05-16",stamp),undefined);
  assert.deepEqual(selmaCitySpaWorks(selma,undefined,date,"2026-12-20T13:00:00Z",
    {closure:x.closure,sources:{hours:x.hoursSource}}),x);
  for (const unverified of [closureHtml("Vi har öppnat igen."), closureHtml(undefined, undefined, "hidden"),
    closureHtml(undefined, "https://www.example.org/"), closureHtml("Selma City Spa håller stängt från och med 15 maj 2027 till och med 1 februari 2027.")]) {
    assert.deepEqual(selmaCitySpaWorks(selma,unverified,date,"2026-12-20T13:00:00Z",
      {closure:x.closure,sources:{hours:x.hoursSource}}),x);
    assert.equal(selmaCitySpaWorks(selma,unverified,"2027-05-16",stamp,
      {closure:x.closure,sources:{hours:x.hoursSource}}),undefined);
  }
});
test("Admission keeps separate weekday and weekend external fares and Sea Lodge group rates",async()=>{
  const grindaHtml='<div class="pricemenu--item-row"><span class="pricemenu-text">Bastu / Sauna Källviken</span> 800 kr</div>'+
    '<div class="pricemenu--item-row"><span class="pricemenu-text">Bastu / Sauna Sea Lodge 1 tim / hour 1-4 pers</span> 500 kr</div>'+
    '<div class="pricemenu--item-row"><span class="pricemenu-text">Grupp / Group</span> 1000 kr</div>';
  const fareGroup=(title,adult)=>'<ul><li class="product-menu__group-item"><span class="product-menu__group-item__heading">'+title+
    '</span><ul><li>'+adult+' sek Extern gäst</li><li>295 sek Extern barn 3 - 15 år (09.00-11:30)</li>'+
    '<li>195 sek Hotellgäst barn</li></ul></li></ul>';
  const selmaHtml="<main>"+fareGroup("Måndag - Torsdag",445)+fareGroup("Fredag - Söndag",645)+"</main>";
  const f=[grinda,selma].map(v=>({name:v.name,sections:[{id:v.id}]}));
  await refreshAdmission(f,admission,new Map(),async url=>url.includes("grinda.se")?grindaHtml:selmaHtml,safe,stamp,date);
  assert.deepEqual(f[0].sections[0].admission[0].prices,["Bastu / Sauna Sea Lodge 1 tim / hour 1-4 pers 500 kr","Grupp / Group 1000 kr"]);
  assert.deepEqual(f[1].sections[0].admission.map(x=>x.prices[0]),["445 sek Extern gäst","645 sek Extern gäst"]);
  assert.ok(f[1].sections[0].admission.every(x=>x.prices.length===2&&x.prices.every(line=>!line.includes("Hotellgäst"))));
});

test("A partial Sea Lodge price page retains both rates and the old stamp while Villa Foresta refreshes", async () => {
  const villa = venues.find(v=>v.id==="villa-foresta-acqua-di-foresta");
  const fresh = () => [grinda,villa].map(v=>({name:v.name,sections:[{id:v.id}]}));
  const html = '<div class="pricemenu--item-row"><span class="pricemenu-text">Bastu / Sauna Sea Lodge 1 tim / hour 1-4 pers</span> 500 kr</div>';
  const group = '<div class="pricemenu--item-row"><span class="pricemenu-text">Grupp / Group</span> 1000 kr</div>';
  const villaHtml = price => '<main><a href="https://boka.villaforesta.se/">Boka dagspa från '+price+' kr</a></main>';
  const old = fresh(), now = fresh();
  await refreshAdmission(old,admission,new Map(),async url => url.includes("grinda.se") ? html + group : villaHtml(495),safe,stamp,date);
  const retained = old[0].sections[0].admission;
  assert.equal(retained[0].prices.length,2);
  const nextStamp = "2026-12-20T13:00:00Z";
  await refreshAdmission(now,admission,new Map(old.map(f=>[f.sections[0].id,f.sections[0]])),
    async url => url.includes("grinda.se") ? html : villaHtml(545),safe,nextStamp,date);
  assert.deepEqual(now[0].sections[0].admission,retained);
  assert.equal(now[1].sections[0].admission[0].checkedAt,nextStamp);
  assert.deepEqual(now[1].sections[0].admission[0].prices,["Boka dagspa från 545 kr"]);
});
