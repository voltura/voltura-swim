import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/registered-venues.json" with {type:"json"};
import admissionRules from "../data/admission-sources.json" with {type:"json"};
import {parseRegistered,importRegistered} from "../scripts/registered.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {applyReviewedSpas,sectionAmenity} from "../src/model.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="bohusgarden",spaId="bohusgarden-spa",poolId="bohusgarden-poolomrade";
const url="https://bohusgarden.se/sv/spa",contactUrl="https://bohusgarden.se/sv/kontakta-oss";
const day="2027-01-01",stamp="2027-01-01T22:30:00Z";
const venues=registry.filter(x=>x.facilityId===id);
const maintenance='<h3>Information om poolområdet</h3><p>Under perioden 16 december till och med 31 januari genomför vi tekniskt underhåll av våra poolanläggningar. Den stora poolen och bubbelpoolen är därför tillfälligt stängda.</p><p>Vårt spa håller öppet som vanligt och även bastu, relaxrum och takbaljor i poolområdet är tillgängliga.</p><p>Barn under 16 år är välkomna till spa under dagens första pass, kl. 13.00–15.30. De två senare passen är reserverade för gäster från 16 år.</p>';
const html=`<!doctype html><html><head><title>Spa på Västkusten, mitt i Bohuslän - nära Göteborg | Bohusgården</title><link rel="canonical" href="${url}"></head><body><main>${maintenance}
<h3>SPA</h3><p>I vårt helt nyrenoverade spa har vi 16-års åldersgräns. Här hittar du en lite grundare pool, en varm och en kall källa, fotbad, klassisk bastu, ångbastu, solterapi och ett rum för ljusterapi.</p>
<h3>POOLOMRÅDE</h3><p>I vårt poolområde hittar du en stor pool, jacuzzi, varma källor utomhus, en klassisk bastu, en IR-bastu, solterapi och ett relaxrum. Till poolområdet är barn i alla åldrar välkomna i målsmans sällskap.</p>
<h3>INFO &amp; PRISER</h3><p>I vårt spa och poolområde har vi slot-tider på 2,5 h. Tider: 13.00-15.30, 15.45-18.15 eller 18.30-21.00 (Tiden 18.30-21.00 är det 16-års gräns i poolområdet. Spa har 16- års gräns alla tider).</p>
<p>För dig som övernattande privatgäst som köpt rum och frukost eller ett paket där entré till spa &amp; poolområde inte ingår är välkommen att kontakta oss innan ankomst för att se om vi har lediga spatider.</p><p>Pris 295:-/vuxen. 75:-/barn/ungdom 6-15 år. (Endast entré till poolområde, ej tillgång till spa som har 16-årsgräns).</p><p>För våra övernattande konferensgäster ingår entré till spa &amp; poolområdet.</p><p>Vi erbjuder inte dagspa. Poolområde och spa är endast för övernattande gäster.</p>
</main></body></html>`;
const contact=`<html><head><link rel="canonical" href="${contactUrl}"></head><body><main><div class="cms-text-content"><p>Bohusgården Hotell &amp; Konferens</p><a href="mailto:info@bohusgarden.se">info@bohusgarden.se</a><a href="tel:+4652236420">0522-364 20</a></div></main></body></html>`;
const read=async u=>{if(u===url)return html;if(u===contactUrl)return contact;throw Error("unrelated");};
const tolerate=async(_label,run)=>{try{return await run();}catch{return undefined;}};
const fail=async(_label,run)=>run();
const direct=(id,page=html,date=day)=>parseRegistered(venues.find(v=>v.id===id),page,page,date,stamp).sections[0];
test("exact Bohusgården two hotel-only sections, three discrete passes and no invented dimensions",()=>{
 assert.deepEqual(venues.map(v=>v.id),[spaId,poolId]);
 const spa=direct(spaId),pool=direct(poolId);
 for(const s of [spa,pool]){
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(s.hours[0].week.map(w=>w.map(x=>[x.start,x.end,x.restricted])),Array.from({length:7},()=>[[780,930,true],[945,1095,true],[1110,1260,true]]));
  assert.ok(s.pools.every(p=>!p.length&&!p.temperature&&!p.quantity));
  assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.gym.available,null);
  assert.match(s.visit.notes[0],/inget dagspa/);
 }
 assert.equal(spa.environment,"indoor");assert.equal(pool.environment,"mixed");
 assert.deepEqual(spa.pools.map(p=>p.name),["Grundare relaxpool","Varm källa","Kall källa"]);
 assert.deepEqual(pool.pools.map(p=>p.name),["Stor pool","Jacuzzi","Varma utomhuskällor / takbaljor (antal ej angivet)"]);
 assert.deepEqual(pool.pools[2],{name:"Varma utomhuskällor / takbaljor (antal ej angivet)",kind:"leisure"});
 assert.ok(!pool.pools[2].quantity&&!pool.pools[2].temperature&&!pool.poolCount);
 assert.equal(spa.amenities.hotTub?.available??null,null);
 assert.equal(pool.amenities.hotTub.available,true);
 assert.equal(sectionAmenity(pool,"hotTub",day).available,false);
 assert.equal(sectionAmenity(pool,"hotTub","2027-02-01").available,true);
 assert.equal(pool.closure,undefined);assert.equal(spa.closure,undefined);
 assert.deepEqual(spa.exceptions.map(x=>[x.from,x.to]),[["2027-01-01","2027-01-31"]]);
 assert.match(spa.exceptions[0].intervals[0].note,/även barn under 16 år/);assert.match(spa.exceptions[0].intervals[1].note,/från 16 år/);
 assert.match(pool.hours[0].week[0][2].note,/från 16 år/);
 assert.deepEqual(direct(spaId,html,"2027-02-01").exceptions,[]);
 assert.deepEqual(direct(poolId,html,"2028-01-01").notices,[]);
 assert.throws(()=>direct(spaId,html.replace(maintenance,"")),/Changed Bohusgården/);
 assert.throws(()=>direct(poolId,html.replace("Vi erbjuder inte dagspa.","Dagspa erbjuds.")),/Missing exact Bohusgården/);
 assert.throws(()=>direct(spaId,html.replace("15.45-18.15","16.00-18.15")),/Missing exact Bohusgården/);
});
test("owner import groups exact sibling sections and keeps overnight-only price scopes distinct",async()=>{
 const list=await importRegistered(read,tolerate,{facilities:[]},stamp,day);
 const f=list.find(x=>x.id===id);
 assert.ok(f);assert.deepEqual(f.sections.map(x=>x.id),[spaId,poolId]);
 await refreshAdmission([f],admissionRules,new Map(),read,fail,stamp,day);
 applyReviewedSpas([f]);
 const [spa,pool]=f.sections;
 assert.deepEqual(spa.admission[0].prices,["Vuxen – tillägg 295 kr för övernattande gäst"]);
 assert.deepEqual(pool.admission[0].prices,["Vuxen – tillägg 295 kr för övernattande gäst","Barn/ungdom 6–15 år – 75 kr (endast poolområdet)"]);
 assert.match(spa.admission[0].terms.join(" "),/barnets spaavgift anges inte/);
 assert.equal(spa.spaName,"Bohusgården Spa");assert.equal(pool.spaName,undefined);
 assert.ok(f.sections.every(s=>s.contact?.source===contactUrl&&s.photos.length===0));
 assert.equal(isCatalogue({version:1,generatedAt:stamp,directories:[],facilities:[f],coverage:[],cardThumbnails:{}}),true);
 const other={id:"other",sections:[{id:spaId}]};
 await assert.rejects(refreshAdmission([other],admissionRules,new Map(),read,fail,stamp,day),/Incorrect Bohusgården/);
});
