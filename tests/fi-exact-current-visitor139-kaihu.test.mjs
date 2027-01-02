import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:00:00Z",id="fi-saunaravintola-kaihu-mikkeli",key="hotTub";
test("Kaihu sole 28 C heated leisure basin separate from lake access, no additional whirlpool, preserve all independent features",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities.hotTub===false);
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 assert.equal(recordFinnishVisitorFacts(s,e,at),false);
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 assert.deepEqual(s.pools,[{name:"Vilvoitteluallas (ulkoallas)",kind:"leisure",temperature:[28,28],temperatureSource:{url:"https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu",checkedAt:"2027-01-02T00:48:28.453Z"}}]);
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;assert.ok(before.some(q=>q.section===id&&q.field===key));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,e.negativeProofThrough);assert.equal(s.amenities[key].source.url,e.url);
 assert.match(s.amenities[key].note,/mahdollisista hierovalaitteista/);
 const masked={...s.amenities};masked[key]=old.amenities[key];assert.deepEqual(masked,old.amenities);assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 const after=(await collectionHealth(cat,new Date(at))).queue;assert.ok(!after.some(q=>q.section===id&&q.field===key));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===id&&q.field===key));
 s.amenities[key]={available:null};
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["poolCount",1],["pools",[]],["pools",[{...s.pools[0],temperature:[34,34]}]],["pools",[{...s.pools[0],temperatureSource:{url:"https://example.org",checkedAt:e.checkedAt}}]],["pools",[...s.pools,{name:"Other",kind:"leisure"}]]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);if(old===undefined)delete s[field];else s[field]=old;assert.equal(s.amenities[key].available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities[key].available,null);
});
