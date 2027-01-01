import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/registered-venues.json" with { type: "json" };
import admissionRules from "../data/admission-sources.json" with { type: "json" };
import reviewedSpas from "../data/reviewed-spas.json" with { type: "json" };
import {parseRegistered, importRegistered, registeredImages} from "../scripts/registered.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {applyReviewedSpas} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="hotell-lappland-sele-spa-club", oldId="hotell-lappland-pool-relax";
const url="https://www.hotelllappland.se/spa", oldUrl=url+"/pool-relax", contactUrl="https://www.hotelllappland.se/kontakt";
const stamp="2027-01-01T21:30:00Z", today="2027-01-01";
const venue=registry.find(v=>v.id===id), oldVenue=registry.find(v=>v.id===oldId);
const photo="/__l5e/assets-v1/e7af5127-63d1-42ce-b748-dc6d4db3fbd9/spa-relax-fire.jpg";
const html=`<!doctype html><html><head><title>Sele Spa Club | Hotell Lappland</title><link rel="canonical" href="${url}"></head><body><main>
<h1>Sele Spa Club<span>1 700 m² sparadis</span></h1>
<ul><li>11 pooler — varm, kall, bubbel &amp; relax</li><li>5 bastur — torr- och ångbastu</li><li>Ute-soldäck vid älven</li><li>Tropical room med tropiskt regn</li><li>Upplevelsedusch &amp; tvagningsrum</li><li>Badrock, tofflor &amp; handdukar ingår</li></ul>
<p>Du har också fri tillgång till te och kall dryck.</p><p>På Sele Spa Club råder åldersgräns 13 år, men barn får självklart vistas i vår pool- och relaxavdelning.</p><p>Hotell Lappland erbjuder inga spabehandlingar.</p>
<div><h2>Entrépriser</h2><ul><li><span>Måndag – torsdag</span><span>495 kr / person</span></li><li><span>Fredag – lördag</span><span>595 kr / person</span></li></ul><p>Helgpris kan förekomma på helgdagar och högtider, även om de infaller på en vardag</p><p>Lån av badrock och tofflor ingår alltid. Spaentré ingår ej i hotellbokning där du endast bokat logi — vi rekommenderar att du förbokar din plats i god tid via vår onlinebokning.</p></div>
<div><h2>Åldersgräns &amp; regler</h2><ul><li>Sele Spa Club är barnfritt — åldersgräns 13 år.</li><li>Sele Spa Club är ett kontantfritt spa.</li><li>Förbokning av spaentré rekommenderas — boka spa online.</li></ul></div>
<div><h2>Öppettider</h2><div><div><span>Måndag – torsdag</span><span>13.00 – 22.00</span></div><div><span>Fredag – lördag</span><span>11.00 – 23.30</span></div><div><span>Söndag</span><span>Stängt</span></div></div><p>Observera att avvikande öppettider kan förekomma på helgdagar.</p></div>
<div><h2>Öppettider under jul &amp; nyår</h2><div><div><p>Nyårsdagen</p><p>1/1</p><p>11:00–23:30</p></div><div><p>Lördag</p><p>2/1</p><p>11:00–23:30</p></div></div></div>
<img src="${photo}" alt="Sele Spa Club pool med stjärnhimmel och utsikt över Lycksele">
</main></body></html>`;
const contact='<footer><ul><li>Reception<a href="mailto:bokning@hotelllappland.se">bokning</a></li><li>Sele Spa Club<a href="tel:+4695037000">0950 37000</a><a href="mailto:spa@hotelllappland.se">spa@hotelllappland.se</a></li></ul></footer>';
const read=async url=>{if(url===contactUrl)return contact;if(url===venue.url)return html;throw Error("not this product");};
const tolerate=async(_label,run)=>{try{return await run();}catch{return undefined;}};
const fail=async(_label,run)=>run();
const direct=(page=html,day=today)=>parseRegistered(venue,page,page,day,stamp);
const wk=[[{start:780,end:1320}],[{start:780,end:1320}],[{start:780,end:1320}],[{start:780,end:1320}],[{start:660,end:1410}],[{start:660,end:1410}],[]];

test("Sele is a separate registered product; original Pool & Relax retains own registry and admissions",()=>{
  assert.equal(registry.filter(v=>v.id===id).length,1);
  assert.equal(venue.url,url);assert.equal(oldVenue.url,oldUrl);assert.equal(venue.reservationOnly,undefined);
  assert.equal(venue.environment,"indoor");assert.equal(venue.facilityId,undefined);
  assert.equal(venue.pools.length,0);assert.equal(venue.photoSources.length,1);
  assert.equal(admissionRules[oldId][0].url,oldUrl+"#priser");
  assert.equal(reviewedSpas[oldId],undefined);assert.deepEqual(reviewedSpas[id],{url,name:"Sele Spa Club"});
});

test("exact current Sele page reads weekly public hours, actual dates and scope; no invented pool data",()=>{
  const f=direct(),s=f.sections[0];
  assert.equal(f.id,id);assert.equal(s.id,id);assert.equal(s.reservationOnly,undefined);
  assert.deepEqual(s.hours[0].week,wk);assert.deepEqual(s.exceptions.map(x=>[x.from,x.to,x.intervals]),[
    ["2027-01-01","2027-01-01",[{start:660,end:1410}]],["2027-01-02","2027-01-02",[{start:660,end:1410}]]]);
  assert.deepEqual(direct(html,"2027-01-03").sections[0].exceptions,[]);
  assert.deepEqual(direct(html,"2028-01-01").sections[0].exceptions,[]);
  assert.equal(s.pools.length,0);assert.equal(s.poolCount,undefined);
  for(const key of ["sauna","hotTub","relaxArea"])assert.deepEqual(s.amenities[key],{available:true,source:{url,checkedAt:stamp}});
  assert.equal(s.amenities.classes.available,null);assert.equal(s.amenities.gym.available,null);
  assert.match(s.visit.notes.join(" "),/11 pooler/);assert.match(s.visit.notes.join(" "),/Åldersgräns 13 år/);
  assert.match(s.visit.notes.join(" "),/förbokning av entré rekommenderas/);
  assert.deepEqual(s.visit.links,[{title:"Separat Pool & Relax",url:oldUrl}]);
  assert.throws(()=>direct(html.replace('11 pooler — varm, kall, bubbel &amp; relax','10 pooler')),/Missing exact Sele/);
  assert.throws(()=>direct(html.replace('Sele Spa Club är barnfritt — åldersgräns 13 år.','Barn är välkomna.')),/Missing exact Sele/);
  assert.throws(()=>direct(html.replace(url+'"','https://example.test/"')),/Unrecognized facility page/);
});

test("registered owner import plus separate price, photo and contact; no cross-product source reuse",async()=>{
  const result=await importRegistered(read,tolerate,{facilities:[]},stamp,today);
  const f=result.find(x=>x.id===id);
  assert.ok(f);assert.equal(result.filter(x=>x.id===id).length,1);
  assert.equal(result.find(x=>x.id===oldId),undefined);
  const s=f.sections[0];
  assert.deepEqual(s.contact,{phone:"0950 37000",email:"spa@hotelllappland.se",facebook:undefined,source:contactUrl});
  assert.equal(s.photos[0].url,new URL(photo,url).href);assert.equal(s.photos[0].source,url);
  assert.equal(registeredImages(url,html.replace("Sele Spa Club pool med stjärnhimmel och utsikt över Lycksele","Pool & Relax"),venue.photoSources[0],venue).length,0);
  await refreshAdmission([f],admissionRules,new Map(),read,fail,stamp,today);
  assert.deepEqual(s.admission[0].prices,["Måndag – torsdag – 495 kr / person","Fredag – lördag – 595 kr / person"]);
  assert.equal(s.admission[0].terms.length,2);assert.match(s.admission[0].terms[1],/Spaentré ingår ej/);
  await assert.rejects(refreshAdmission([direct()],admissionRules,new Map(),async()=>html.replace("595 kr / person",""),fail,stamp,today),/Missing named admission tier/);
  applyReviewedSpas([f]);assert.equal(s.spaSource,url);assert.equal(s.spaName,"Sele Spa Club");
  // Original product only loses the mistaken Sele classification; all
  // its independently established visitor/price/amenity data is unchanged.
  const old={id:oldId,sections:[{id:oldId,website:oldUrl,spaName:"Sele Spa Club",spaSource:url,hours:[{label:"Pool & Relax"}],amenities:{hotTub:{available:true}},admission:[{prices:["Vuxen 175 kr"]}],photos:[{url:"https://example.test/pool.jpg"}]}]};
  const expected=structuredClone(old);delete expected.sections[0].spaName;delete expected.sections[0].spaSource;
  applyReviewedSpas([old]);assert.deepEqual(JSON.parse(JSON.stringify(old)),expected);
  const catalogue={version:1,generatedAt:stamp,directories:[],facilities:[f],coverage:[],cardThumbnails:{}};
  assert.equal(isCatalogue(catalogue),true);
});
