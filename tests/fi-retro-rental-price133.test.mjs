import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {stableFinnishTariffSlots} from "../scripts/fi-stable-tariff-slots.mjs";
import {reviewSlot} from "../scripts/nordic-review-slots.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-retrosauna-uurainen", at="2027-01-02T05:00:00Z";
const review=finnishVisitorReviews.find(r=>r.section===id), price=review.entries.find(e=>e.retroRentalPrice133), amenities=review.entries.find(e=>e.scoped123Amenity);
function fixture(){
 const facility=structuredClone(fi.facilities.find(f=>f.id===id)), section=facility.sections.find(s=>s.id===id);
 section.admission=[structuredClone(price.priorAdmission)];
 section.website=review.website;delete section.address;section.reservationOnly=true;section.pools=[];
 const cat={...fi,facilities:[facility]};
 return {cat,facility,section};
}
test("Retro municipal private group rental replaces only the exact old disclaimer, no walk-in hours",async()=>{
 const {cat,section}=fixture(), prior=structuredClone(section);
 assert.deepEqual(price.admission.prices,["Kertavuokra 125,50 € / koko tila (100 € + alv)"]);
 assert.match(price.admission.scope,/enintään 10 saunojaa.*ei henkilökohtainen pääsylippu/u);
 assert.equal(amenities.checkedAt,"2027-01-02T01:43:02.285Z");
 assert.equal(amenities.digest,price.digest);assert.equal(amenities.digestCheckedAt,price.checkedAt);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="admission"));
 assert.equal(recordFinnishVisitorFacts(section,price,at),true);
 assert.deepEqual(section.admission,[{...price.admission,url:price.url,checkedAt:price.checkedAt}]);
 assert.deepEqual({...section,admission:prior.admission},prior);assert.ok(isCatalogue(cat));
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="admission"));
 assert.ok((await collectionHealth(cat,new Date(Date.parse(price.checkedAt)+86400001))).queue.some(q=>q.section===id&&q.field==="admission"));
 assert.equal(recordFinnishVisitorFacts(section,price,"2027-01-02T17:00:00Z",true),true);
 assert.equal(section.admission[0].checkedAt,"2027-01-02T17:00:00Z");
 const independent={...section.admission[0],url:"https://example.com/new",prices:["New rate"]};
 section.admission=[structuredClone(independent)];
 assert.equal(recordFinnishVisitorFacts(section,price,"2027-01-02T18:00:00Z",true),false);
 assert.deepEqual(section.admission,[independent]);
 for(const [k,v] of [["id","fi-other"],["name","Other"],["website","https://example.com/"],["address","Other"],["reservationOnly",false],["environment","outdoor"],["pools",[{name:"New pool"}]]]){
  const other=structuredClone(prior);other[k]=v;
  assert.equal(recordFinnishVisitorFacts(other,price,at),false);
  assert.deepEqual(other.admission,prior.admission);
 }
 for(const changed of [{...price,digest:"wrong"},{...price,admission:{...price.admission,prices:["Wrong price"]}},{...price,checkedAt:"2027-01-03T00:00:00Z"}]){
  const other=structuredClone(prior);assert.equal(recordFinnishVisitorFacts(other,changed,at),false);
  assert.deepEqual(other.admission,prior.admission);
 }
 const restored=fixture();applyFinnishVisitorFacts(restored.cat,at);
 assert.deepEqual(restored.section.admission,[{...price.admission,url:price.url,checkedAt:price.checkedAt}]);
});
test("Retro source exact visible fingerprint and twice daily stable schedule, changes not accepted",()=>{
 const {facility,section}=fixture();
 const planned=finnishVisitorPages("fi",facility,at,true).filter(p=>p.url===price.url);
 assert.equal(planned.length,2);assert.ok(planned.some(p=>p.keys.includes("admission")));
 assert.equal(new Set(planned.map(p=>p.entry.digest)).size,1);
 const urls=finnishVisitorReviews.flatMap(r=>r.entries.filter(e=>e.admission&&e.digest).map(e=>e.url));
 const earlier=stableFinnishTariffSlots(urls.filter(u=>u!==price.url),"visitor"),after=stableFinnishTariffSlots(urls,"visitor");
 for(const [u,v] of earlier)assert.equal(after.get(u),v);
 const active=[];
 for(let n=0;n<48;n++){
  const t=new Date(Date.parse("2027-01-02T00:00:00Z")+n*1800000).toISOString();
  if(finnishVisitorPages("fi",facility,t).some(p=>p.url===price.url&&p.keys.includes("admission")))active.push(t);
 }
 assert.equal(active.length,2);assert.equal(Date.parse(active[1])-Date.parse(active[0]),12*3600000);
 for(const t of active)assert.equal(reviewSlot(t)%24,after.get(price.url)%24);
 const changed="<title>Uurainen - Varaa aika</title><p>Retro-Sauna. Changed rental price.</p>";
 assert.notEqual(nordicPageFingerprint(changed,price.url).digest,price.digest);
 assert.throws(()=>applyFinnishVisitorPage(planned.find(p=>p.keys.includes("admission")),section,changed,at),/changed/u);
 assert.deepEqual(section.admission,[price.priorAdmission]);
});
