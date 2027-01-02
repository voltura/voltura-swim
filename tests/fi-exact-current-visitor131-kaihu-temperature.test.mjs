import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const cat=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-saunaravintola-kaihu-mikkeli",at="2027-01-02T04:00:00Z";
const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.kaihuPool131);
function fixture(){const f=structuredClone(cat.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);s.pools=[];delete s.poolCount;delete s.sources.poolMeasurements;return {cat:{...cat,facilities:[f]},s};}
const row={name:"Vilvoitteluallas (ulkoallas)",kind:"leisure",temperature:[28,28],temperatureSource:{url:e.url,checkedAt:e.checkedAt}};
test("Kaihu exact nominal heated outdoors temperature fills only one genuine constructed pool question",async()=>{
 const {cat,s}=fixture();const prior=structuredClone(s);
 const start=(await collectionHealth(cat,new Date(at))).queue;assert.ok(start.some(q=>q.section===id&&q.field==="temperature"));assert.ok(start.some(q=>q.section===id&&q.field==="dimensions"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.deepEqual(s.pools,[row]);assert.deepEqual({...s,pools:prior.pools},prior);
 const end=(await collectionHealth(cat,new Date(at))).queue;assert.ok(!end.some(q=>q.section===id&&q.field==="temperature"));assert.ok(end.some(q=>q.section===id&&q.field==="dimensions"));
 assert.equal(recordFinnishVisitorFacts(s,e,at),false);s.pools[0].length=2.5;s.pools[0].temperature=[30,30];s.pools[0].temperatureSource={url:"https://example.com/new",checkedAt:"2027-01-02T05:00:00Z"};const newer=structuredClone(s);assert.equal(recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true),false);assert.deepEqual(s,newer);
});
test("Kaihu exact identity, expiry, no pool count/different basin guess and gym/tower preservation",()=>{
 const {cat,s}=fixture();
 for(const [key,value] of [["id","fi-other"],["name","Other"],["address","Other"],["website","https://example.com"],["environment","outdoor"],["reservationOnly",true],["poolCount",1],["pools",[{name:"Other pool",kind:"leisure"}]]]){
  const prior=s[key];s[key]=value;assert.equal(recordFinnishVisitorFacts(s,e,at),false);if(prior===undefined)delete s[key];else s[key]=prior;
 }
 assert.equal(recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at),false);assert.equal(recordFinnishVisitorFacts(s,e,"2027-07-01T00:00:00Z"),false);assert.deepEqual(s.pools,[]);
 assert.ok(recordFinnishVisitorFacts(s,e,at));s.amenities.gym={available:null};s.amenities.divingTower={available:null};applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.divingTower.available,false);assert.deepEqual(s.pools,[row]);assert.ok(isCatalogue(cat));
});
