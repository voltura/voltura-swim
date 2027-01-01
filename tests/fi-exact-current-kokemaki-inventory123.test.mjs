import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T23:30:00Z",id="fi-kokemaen-uimahalli";
const url="https://kokemaki.fi/vapaa-aika/uimahalli/";
const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(x=>x.namedPhysicalInventory);
function fixture(){
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
 const temp={url:"https://api.lipas.fi/v1/sports-places/505853",checkedAt:"2026-12-07T17:43:22.149Z"};
 s.name=review.name;s.address="Koulupolku 5, 32800 Kokemäki";s.website=url;s.environment="indoor";s.reservationOnly=false;
 delete s.poolCount;delete s.sources.poolMeasurements;
 s.sources.address={url,checkedAt:"2026-12-30T04:25:55.106Z"};
 s.pools=[{name:"Pääallas",length:25,kind:"lap",temperature:27,temperatureSource:temp,lanes:4,lanesSource:{url,checkedAt:"2026-12-07T22:48:28.115Z"}},{name:"Allas 2",length:8,temperature:30,temperatureSource:temp}];
 s.amenities.hotTub={available:null};s.amenities.cafe={available:null};
 return {cat:{...fi,facilities:[f]},s};
}
test("exact city three-basin inventory preserves prior independent geometry and temperature, appends cold basin once and resolves only separate warm whirlpool",async()=>{
 const {cat,s}=fixture(),prior=structuredClone(s);
 const q=await collectionHealth(cat,new Date(at));assert.ok(q.queue.some(x=>x.section===id&&x.field==="hotTub"));
 recordFinnishVisitorFacts(s,entry,at);
 assert.ok(isCatalogue(cat));assert.deepEqual(s.pools.slice(0,2),prior.pools);
 assert.equal(s.pools.length,3);const cold=s.pools[2];
 assert.deepEqual([cold.name,cold.length,cold.width,cold.depth,cold.temperature],["Kylmävesiallas",2,1,[1.35,1.35],13]);
 assert.deepEqual(cold.temperatureSource,{url,checkedAt:entry.checkedAt});assert.match(cold.note,/LIPAS.*7 °C/);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");assert.match(s.amenities.hotTub.note,/vesihierontasuihkua/);
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.amenities.cafe,prior.amenities.cafe);
 recordFinnishVisitorFacts(s,entry,at);assert.equal(s.pools.length,3);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.cafe.available,false);assert.equal(s.pools.length,3);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(x=>x.section===id&&x.field==="hotTub"));
 assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(x=>x.section===id&&x.field==="hotTub"));
 const newer={available:true,source:{url:"https://example.com/new-whirlpool",checkedAt:"2027-01-03T00:00:00Z"}};
 s.amenities.hotTub=newer;recordFinnishVisitorFacts(s,entry,"2027-01-04T00:00:00Z",true);assert.deepEqual(s.amenities.hotTub,newer);
});
test("unknown/changed venue identity, layout, source, or proof horizon cannot append a cold basin or infer separate warm tub absence",()=>{
 for(const [field,value] of [["name","other"],["address","other"],["website","https://example.com/"],["environment","outdoor"],["id","fi-other"],["reservationOnly",true],["pools",[{name:"New pool"}]]]){
  const {s}=fixture();s[field]=value;const old=structuredClone(s.pools);recordFinnishVisitorFacts(s,entry,at);assert.deepEqual(s.pools,old);assert.equal(s.amenities.hotTub.available,null);
 }
 for(const changed of [{...entry,digest:"wrong"},{...entry,negativeProofThrough:"2028-01-01"}]){
  const {s}=fixture();recordFinnishVisitorFacts(s,changed,at);assert.equal(s.amenities.hotTub.available,null);
 }
 const {s}=fixture();recordFinnishVisitorFacts(s,entry,"2027-07-01T00:00:00Z",true);assert.equal(s.pools.length,2);assert.equal(s.amenities.hotTub.available,null);
});
