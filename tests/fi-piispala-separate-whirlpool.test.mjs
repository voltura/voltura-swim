import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const ids=["fi-piispalan-uimahalli"],at="2027-01-01T15:40:00Z";
test("Piispala exact current complete four-pool inventory preserves integrated massage",async()=>{
 for(const id of ids){
  const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const old=structuredClone(s),e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false);
  assert.ok(e);assert.equal(s.amenities.hotTub.available,null);
  assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="hotTub"));
  recordFinnishVisitorFacts(s,e,e.checkedAt);
  assert.ok(isCatalogue(cat));assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
  assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
  assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="hotTub"));
  assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===id&&q.field==="hotTub"));
  s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.hotTub.available,true);
  assert.match(e.amenityNotes.hotTub,/porepenkki ja kaksi vesihierontasuihkua/);
  const changed=structuredClone(old);changed.pools.pop();recordFinnishVisitorFacts(changed,e,e.checkedAt);assert.equal(changed.amenities.hotTub.available,null);
  s.amenities.hotTub={available:null};s.address="Other address";
  applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.hotTub.available,null);
 }
});
