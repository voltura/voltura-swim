import assert from "node:assert/strict";
import test from "node:test";
import {taarnbyPriceFingerprint,taarnbyPriceUrls} from "../scripts/danish-taarnby-tariff-source.mjs";
import {danishHvidovreSeasonRoute,hvidovreSeasonClosure} from "../scripts/danish-hvidovre-season.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
function fixture(index){
 const url=taarnbyPriceUrls[index],path=new URL(url).pathname,name=["Kastrup Svømmehal","Vestamager Svømmehal"][index],id=[16177,16184][index];
 const model={Headline:"Priser",Id:id,CurrentPageId:id,Breadcrumb:[{Name:name,Url:path.slice(0,-"priser/".length)},{Name:"Priser",Url:path}],
   MainContent:["Børn","Voksne","Pensionister","Enkeltbillet","Klippekort","Årskort","Driftstop"].map(n=>'<h2>'+n+'</h2><p>Public fact</p>').join("")};
 return {url,model};
}
const doc=m=>'<head><title>Priser</title></head><main><div class="js-gridcontentpage" data-model="'+JSON.stringify(m).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+'"></div></main>';
test("Tårnby's exact public price component cannot be swapped between its two pools",()=>{
 const a=fixture(0),b=fixture(1);
 assert.match(taarnbyPriceFingerprint(doc(a.model),a.url).digest,/^[\da-f]{64}$/);
 assert.throws(()=>taarnbyPriceFingerprint(doc(a.model),b.url));
 assert.notEqual(taarnbyPriceFingerprint(doc(a.model),a.url).text,"");
 a.model.MainContent='<div hidden>Different tariff</div>'+a.model.MainContent;
 assert.throws(()=>taarnbyPriceFingerprint(doc(a.model),a.url));
 const k=nordicTicketReviews.get("dk-kastrup-svoemmehal")[0],v=nordicTicketReviews.get("dk-vestamager-svoemmehal")[0];
 for(const r of [k,v]){const s={id:r.sectionId};assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T12:00:00Z"},true),true);}
 assert.ok(k.offer.prices.some(t=>t.startsWith("Varmtvandsbassin:")));
 assert.ok(!v.offer.prices.some(t=>t.startsWith("Varmtvandsbassin:")));
});
test("Hvidovre seasonal closure ends May 31 and never implies a summer timetable",()=>{
 const id="dk-hvidovre-friluftsbad",site="https://friluftsbadet.hvidovre.dk/",
 s={id,name:"Hvidovre Friluftsbad",website:site,address:"Præstemosen 209B, 2650 Hvidovre",environment:"outdoor",
   outdoorStatusRequired:true,hours:[],exceptions:[],holidays:[],notices:[],sources:{hours:{url:site,checkedAt:""}}};
 const f={id,name:s.name,operator:"Hvidovre Kommune",municipalityCode:"167",sections:[s]};
 const now=new Date("2026-12-31T12:01:00Z"),r=danishHvidovreSeasonRoute(f,now);
 assert.equal(r.matches(f,s),true);s.closure=structuredClone(hvidovreSeasonClosure);s.sources.status={url:r.url,checkedAt:now.toISOString()};
 assert.equal(r.matches(f,s),true);assert.equal(s.closure.to,"2027-05-31");assert.equal(s.hours.length,0);
 assert.equal(danishHvidovreSeasonRoute(f,new Date("2027-05-31T22:00:00Z")),undefined);
 const independent={...s,closure:{...hvidovreSeasonClosure,to:"2027-06-02"}};
 assert.equal(r.matches({...f,sections:[independent]},independent),false);
});

test("Jan 1 Tårnby tariff changes replace only exact archived purchases per venue",()=>{
 for(const [id,warm] of [["dk-kastrup-svoemmehal",true],["dk-vestamager-svoemmehal",false]]){
  const [old,now]=nordicTicketReviews.get(id),source={url:now.url,checkedAt:now.checkedAt};
  assert.equal(old.until,now.checkedAt);
  assert.equal(recordNordicTicket({id},old,{url:old.url,checkedAt:old.until},true),false);
  const s={id,admission:[structuredClone(now.previous)]};
  assert.equal(recordNordicTicket(s,now,source),true);
  assert.deepEqual(s.admission,[{...source,...now.offer}]);
  assert.ok(now.offer.prices.includes("Voksen 55 kr."));
  assert.ok(now.offer.prices.includes("Barn 2–17 år eller offentlig pensionist 32 kr."));
  assert.equal(now.offer.prices.some(t=>t.startsWith("Varmtvandsbassin:")),warm);
  assert.ok(now.offer.prices.includes("Årskort, voksen: Tårnby-borger 2.075 kr., udenbys 3.000 kr."));
  assert.ok(now.offer.prices.includes("Årskort, barn: Tårnby-borger 890 kr., udenbys 1.350 kr."));
  assert.equal(recordNordicTicket({id},now,{url:taarnbyPriceUrls[warm?1:0],checkedAt:source.checkedAt},true),false);
  const independent={...structuredClone(now.previous),prices:["Other price"]};s.admission=[independent];
  assert.equal(recordNordicTicket(s,now,source),false);assert.deepEqual(s.admission,[independent]);
 }
});
