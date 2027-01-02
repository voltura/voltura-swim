import assert from "node:assert/strict";
import {test} from "node:test";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {matchesRegattaPhysical121,recordFiSpaPhysical121} from "../scripts/fi-spa-physical121.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-regatta-spa",now="2027-01-02T10:00:00Z",expire="2027-07-01T00:00:00Z";
const review=finnishVisitorReviews.find(r=>r.section===id);
const entry=review.entries.find(e=>e.spaPhysical121==="regattaTower");
const historical=review.entries.find(e=>e.spaPhysical121==="regatta");
function fixture(){
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
  assert.ok(recordFiSpaPhysical121(s,historical,now));
  assert.ok(matchesRegattaPhysical121(s));
  return {f,s,cat};
}
test("exact Regatta main, therapy and cold pool footprint adds only finite fixed tower absence",async()=>{
  for(const absent of [true,false]){
    const {f,s,cat}=fixture();
    if(absent)delete s.amenities.divingTower;else s.amenities.divingTower={available:null};
    const before=structuredClone(s),q=await collectionHealth(cat,new Date(now));
    assert.ok(q.queue.some(q=>q.section===id&&q.field==="divingTower"));
    assert.ok(recordFinnishVisitorFacts(s,entry,now));
    assert.equal(s.amenities.divingTower.available,false);
    assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
    assert.equal(s.amenities.divingTower.source.checkedAt,entry.checkedAt);
    assert.ok(!recordFinnishVisitorFacts(s,entry,now));
    const kept=structuredClone(s);
    if(absent)delete kept.amenities.divingTower;else kept.amenities.divingTower=before.amenities.divingTower;
    assert.deepEqual(kept,before);
    assert.ok(isCatalogue(cat));
    assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="divingTower"));
    assert.ok((await collectionHealth(cat,new Date(expire))).queue.some(q=>q.section===id&&q.field==="divingTower"));
    assert.ok(finnishVisitorPages("fi",f,now,true).some(p=>p.entry.spaPhysical121==="regattaTower"));
    assert.ok(!finnishVisitorPages("fi",f,"2027-01-01T22:30:00Z",true).some(p=>p.entry.spaPhysical121==="regattaTower"));
  }
});
test("Regatta fixed tower requires exact current footprint and untouched previous scope, not altered source/dates",()=>{
  for(const mutate of [s=>s.address="Other address",s=>s.reservationOnly=true,s=>s.pools.pop(),
    s=>s.pools[0].length=20,s=>s.amenities.divingTower={available:true,source:{url:"https://other.invalid",checkedAt:now}},
    s=>s.website="https://other.invalid/"]){
    const {s}=fixture();mutate(s);const b=structuredClone(s);
    assert.ok(!recordFiSpaPhysical121(s,entry,now));assert.deepEqual(s,b);
  }
  const {s}=fixture(),b=structuredClone(s);
  for(const at of ["2027-01-02T06:00:00Z",expire])assert.ok(!recordFiSpaPhysical121(s,entry,at));
  assert.ok(!recordFiSpaPhysical121(s,{...entry,digest:"0".repeat(64)},now));assert.deepEqual(s,b);
  const old=structuredClone(catalogue.facilities.find(f=>f.id===id).sections[0]);
  assert.ok(!recordFiSpaPhysical121(old,entry,now));
  const {cat,s:section}=fixture();assert.ok(applyFinnishVisitorFacts(cat,now));
  assert.equal(section.amenities.divingTower.available,false);
});
