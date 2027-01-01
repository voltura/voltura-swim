import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T15:18:00Z";
for(const [id,available,proof] of [
 ["fi-vaasan-sisasataman-avantouintipaikka",false,"negativeProofThrough"],
 ["fi-vartiokylan-talviuintipaikka-helsinki",true,"positiveProofThrough"],
])test(`${id} independently verified exact winter sauna scope and finite review`,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=review.entries.find(x=>x[proof]),old=structuredClone(s);
 s.website=review.website;s.address=review.address;
 assert.equal(s.environment,"outdoor");assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="sauna"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.sauna.available,available);assert.equal(s.amenities.sauna.validTo,"2027-04-30");
 assert.match(s.amenities.sauna.note,/erillinen/);
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,sauna:old.amenities.sauna},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="sauna"));assert.ok((await collectionHealth(cat,new Date("2027-05-01T00:00:00Z"))).queue.some(q=>q.field==="sauna"));
 const newer={available:!available,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.sauna=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.sauna,newer);
 s.amenities.sauna={available:null};s.address="Other address";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.sauna.available,null);s.address=review.address;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.sauna.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.sauna.available,available);
});

test("Sotku exact public winter site has changing room but no onsite sauna or indoor gym; separate gym contract may include fee",async()=>{
 const id="fi-sotkun-talviuintipaikka",review=finnishVisitorReviews.find(r=>r.section===id),f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=review.entries.find(x=>x.negativeProofThrough),old=structuredClone(s);
 s.address=review.address;s.website=review.website;
 const q=(await collectionHealth(cat,new Date(at))).queue;for(const field of ["sauna","gym"])assert.ok(q.some(q=>q.field===field));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));
 for(const field of ["sauna","gym"]){assert.equal(s.amenities[field].available,false);assert.equal(s.amenities[field].validTo,"2027-04-30");}
 assert.match(s.amenities.gym.note,/Petterintie 12/);assert.match(s.amenities.gym.note,/eri paikoissa/);
 assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.pools,old.pools);
 assert.deepEqual({...s.amenities,sauna:old.amenities.sauna,gym:old.amenities.gym},old.amenities);
 const now=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date("2027-05-01T00:00:00Z"))).queue;
 for(const field of ["sauna","gym"]){assert.ok(!now.some(q=>q.field===field));assert.ok(expired.some(q=>q.field===field));}
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.amenities.sauna={available:null};s.address="Other address";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.sauna.available,null);assert.equal(s.amenities.gym.available,null);s.address=review.address;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.sauna.available,null);assert.equal(s.amenities.gym.available,null);
 recordFinnishVisitorFacts(s,{...e,amenities:{cafe:false}},at);assert.deepEqual(s.amenities.cafe,old.amenities.cafe);
 applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.sauna.available,false);assert.equal(s.amenities.gym.available,false);
});
