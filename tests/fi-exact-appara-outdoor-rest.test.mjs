import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T17:44:00Z";
test("Appara completed purpose-built shared outdoor dock seating only exact sauna and finite horizon",async()=>{
 const id="fi-apparan-rantasauna-hameenlinna",review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.positiveProofThrough&&e.amenities?.relaxArea)),f=structuredClone(fi.facilities.find(f=>f.id===(review.facility??id))),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},e=review.entries.find(x=>x.positiveProofThrough&&x.amenities?.relaxArea);
 s.website="https://www.appara.fi/ahveniston-rantasauna";s.address="Olympiakatu 18-20, 13130 Hämeenlinna";s.environment="mixed";s.reservationOnly=true;s.amenities.relaxArea={available:null};
 const prior=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;
 assert.ok(before.some(q=>q.section===id&&q.field==="relaxArea"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-06-30");
 assert.match(s.amenities.relaxArea.note,/istuskelualue/);assert.match(s.amenities.relaxArea.note,/Ei erillistä sisärentoutumistilaa/);
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.admission,prior.admission);assert.equal(s.reservationOnly,prior.reservationOnly);
 const after=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue;
 assert.ok(!after.some(q=>q.section===id&&q.field==="relaxArea"));assert.ok(expired.some(q=>q.section===id&&q.field==="relaxArea"));
 s.amenities.relaxArea={available:false,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
 const newer=structuredClone(s.amenities.relaxArea);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.relaxArea,newer);
 s.amenities.relaxArea={available:null};
 for(const [k,v]of [["name","other"],["address","other"],["website","https://example.com/"],["reservationOnly",false],["environment","outdoor"],["id","fi-other"],["pools",[{name:"Other",kind:"leisure"}]]]){
  const old=s[k];s[k]=v;recordFinnishVisitorFacts(s,e,at);s[k]=old;assert.equal(s.amenities.relaxArea.available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.relaxArea.available,null);
 recordFinnishVisitorFacts(s,{...e,positiveProofThrough:"2027-07-31"},at);assert.equal(s.amenities.relaxArea.available,null);
 recordFinnishVisitorFacts(s,e,"2027-07-01T00:00:00Z",true);assert.equal(s.amenities.relaxArea.available,null);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.relaxArea.available,true);
});
