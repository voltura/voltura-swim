import test from "node:test";
import assert from "node:assert/strict";
import fi from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-vasatokan-avantosauna-inari",url="https://vasatokka.fi/esteettomat-palvelut/";
const r=finnishVisitorReviews.find(x=>x.section===id),entry=r.entries.find(e=>e.url===url);
const now="2027-01-01T17:50:00Z",late="2027-07-01T12:00:00Z";
const seed=()=>structuredClone(fi.facilities.find(f=>f.id===id));
test("Only exact shoreline sauna ramp and accessible WC resolve adapted access, not water or benches",async()=>{
 const f=seed(),s=f.sections[0],cat={...fi,facilities:[f]},before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="accessible"));
 assert.ok(recordFinnishVisitorFacts(s,entry,now));
 assert.deepEqual(s.amenities.accessible,{available:true,source:{url,checkedAt:entry.checkedAt},validTo:"2027-06-30",note:entry.amenityNotes.accessible,guidance:entry.amenityNotes.accessible});
 const unchanged=structuredClone(s);unchanged.amenities.accessible=before.amenities.accessible;assert.deepEqual(unchanged,before);
 assert.ok(isCatalogue(cat));assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="accessible"));
 assert.ok((await collectionHealth(cat,new Date(late))).queue.some(q=>q.section===id&&q.field==="accessible"));
 assert.ok(finnishVisitorPages("fi",f,now,true).some(p=>p.url===url&&p.keys.includes("accessible")));
 assert.ok(!finnishVisitorPages("fi",f,late,true).some(p=>p.url===url));
 const fresh=seed();applyFinnishVisitorFacts({...fi,facilities:[fresh]},now);assert.equal(fresh.sections[0].amenities.accessible.available,true);
 const wrong=seed().sections[0];wrong.address="Other address";assert.ok(!recordFinnishVisitorFacts(wrong,entry,now));assert.equal(wrong.amenities.accessible.available,null);
 const expired=seed().sections[0];assert.ok(!recordFinnishVisitorFacts(expired,entry,late));assert.equal(expired.amenities.accessible.available,null);
 for(const known of [{available:true,source:{url:"https://example.com/verified",checkedAt:now}},{available:false,source:{url:"https://example.com/verified",checkedAt:now}}]){
  const other=seed(),s=other.sections[0];s.amenities.accessible=structuredClone(known);recordFinnishVisitorFacts(s,entry,now);assert.deepEqual(s.amenities.accessible,known);
 }
});
