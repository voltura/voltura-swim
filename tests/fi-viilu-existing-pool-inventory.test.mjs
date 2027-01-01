import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-sataman-viilu-sauna-jyvaskyla",at="2027-01-01T16:48:00Z";
const entry=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.viiluPoolInventory)).entries.find(e=>e.viiluPoolInventory);
test("Viilu exact named pools improve physical inventory without inventing lengths or temperatures",async()=>{
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const prior=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;
 assert.equal(s.pools.length,0);
 assert.equal(s.amenities.hotTub.available,true);
 recordFinnishVisitorFacts(s,entry,at);
 assert.ok(isCatalogue(cat));
 const expected=[{name:"Järvivesiallas (Jyväsjärven vesi)",kind:"leisure"},{name:"Porealtaat",kind:"leisure",quantity:2}];
 assert.deepEqual(s.pools,expected);assert.deepEqual(s.amenities,prior.amenities);assert.deepEqual(s.hours,prior.hours);
 assert.deepEqual(s.admission,prior.admission);assert.equal(s.reservationOnly,prior.reservationOnly);
 const after=(await collectionHealth(cat,new Date(at))).queue;
 assert.deepEqual(after.map(q=>[q.section,q.field,q.action]),before.map(q=>[q.section,q.field,q.action]));
 recordFinnishVisitorFacts(s,entry,at);assert.deepEqual(s.pools,expected);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.hotTub.available,true);
 assert.deepEqual(s.pools,expected);
 const fresh=structuredClone(prior),variant=structuredClone(entry);
 variant.pools[1].quantity=3;recordFinnishVisitorFacts(fresh,variant,at);assert.equal(fresh.pools.length,0);
 recordFinnishVisitorFacts(fresh,{...entry,digest:"wrong"},at);assert.equal(fresh.pools.length,0);
 for(const [field,value] of [["id","fi-other"],["address","other"],["website","https://example.com/"],["environment","outdoor"],["reservationOnly",true]]){
   const altered={...structuredClone(prior),[field]:value};
   recordFinnishVisitorFacts(altered,entry,at);assert.equal(altered.pools.length,0);
 }
 const other=structuredClone(prior);other.pools=[{name:"Other existing pool",kind:"leisure"}];
 recordFinnishVisitorFacts(other,entry,at);assert.deepEqual(other.pools,[{name:"Other existing pool",kind:"leisure"}]);
});
