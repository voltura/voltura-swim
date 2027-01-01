import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T14:18:00Z";
test("Molskis current public gym offering absent, former operator relocated, other gyms separate",async()=>{
 const id="fi-kurikan-uimahalli-molskis",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]},old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.match(s.amenities.gym.note,/Keskuspuistikko 33/);
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.address="Keskuspuistikko 33";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.address=old.address;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);
});

test("Polskis sells separate gym cards, no public gym in exact pool section, no transfer of Molskis proof",async()=>{
 const id="fi-jalasjarven-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 s.website="https://api.lipas.fi/v1/sports-places/505828";const old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough),ep=finnishVisitorReviews.find(r=>r.section==="fi-kurikan-uimahalli-molskis").entries.find(e=>e.negativeProofThrough);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,ep,at);assert.equal(s.amenities.gym.available,null);recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.match(s.amenities.gym.note,/Kulmantie 9/);
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 s.amenities.gym={available:null};s.address="Kulmantie 9, 61600 Jalasjärvi";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);
});
