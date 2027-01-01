import {test} from "node:test";
import assert from "node:assert/strict";
import fi from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-laguuni-keilaniemi",url="https://shop.laguuniin.fi/fi_FI/aktiviteetit/sauna/mindfulness-sauna";
const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.url===url);
const now="2027-01-01T17:35:00Z",late="2027-01-31T12:00:00Z";
const seed=()=>structuredClone(fi.facilities.find(f=>f.id===id));
test("Exact public January mindfulness programme is visitor guidance, not group exercise",async()=>{
 const f=seed(),s=f.sections[0],cat={...fi,facilities:[f]},before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="classes"));
 assert.ok(recordFinnishVisitorFacts(s,entry,now));
 assert.deepEqual(s.amenities.classes,before.amenities.classes);
 assert.ok(s.visit.notes.includes(entry.scopedNote));assert.ok(s.visit.links.some(l=>l.url===url));
 const unchanged=structuredClone(s);unchanged.visit=before.visit;assert.deepEqual(unchanged,before);
 assert.ok(isCatalogue(cat));assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="classes"));
 assert.ok((await collectionHealth(cat,new Date(late))).queue.some(q=>q.section===id&&q.field==="classes"));
 assert.ok(finnishVisitorPages("fi",f,now,true).some(p=>p.url===url&&p.keys.includes("visitor")&&!p.keys.includes("classes")));
 const retired=seed().sections[0];retired.amenities.classes={available:true,source:{url,checkedAt:entry.checkedAt},validTo:"2027-01-30",guidance:entry.retiredClassGuidance};
 assert.ok(recordFinnishVisitorFacts(retired,entry,now));assert.deepEqual(retired.amenities.classes,{available:null});
 for(const known of [{available:true,source:{url:"https://example.com/verified",checkedAt:now}},{available:false,source:{url:"https://example.com/verified",checkedAt:now}}]){
  const other=seed(),s=other.sections[0];s.amenities.classes=structuredClone(known);recordFinnishVisitorFacts(s,entry,now);assert.deepEqual(s.amenities.classes,known);
 }
 const sister=structuredClone(fi.facilities.find(f=>f.id==="fi-laguuni-mustikkamaa-talviuintipaikka"));
 applyFinnishVisitorFacts({...fi,facilities:[sister]},now);assert.equal(sister.sections[0].amenities.classes.available,null);
});
