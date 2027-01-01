import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const url="https://www.lahti.fi/app/uploads/2026/05/lahden-vesiliikuntakeskus-hankesuunnitelma-11022026.pdf",now="2027-01-01T11:41:00Z";
const scopes={"fi-kivimaan-uimahalli":["hotTub"],"fi-nastolan-uimahalli":["hotTub","divingTower"],"fi-saksalan-uimahalli":["hotTub"]};
test("Lahti existing inventory supplies four scoped, finite nonrenewing negatives",async()=>{
  const facilities=Object.keys(scopes).map(id=>structuredClone(fi.facilities.find(f=>f.id===id))),cat={...fi,facilities};
  for(const f of facilities)for(const key of scopes[f.id])f.sections[0].amenities[key]={available:null};
  const untouched=facilities.map(f=>{let s=structuredClone(f.sections[0]);for(const k of scopes[f.id])delete s.amenities[k];return s;});
  applyFinnishVisitorFacts(cat,now);
  for(const [i,f] of facilities.entries()){
    const s=f.sections[0],entry=finnishVisitorReviews.find(r=>r.section===s.id).entries.find(e=>e.url===url);
    for(const key of scopes[s.id]){
      const p=structuredClone(s.amenities[key]);assert.equal(p.available,false);assert.equal(p.validTo,"2027-06-30");assert.equal(p.source.url,url);assert.equal(p.source.checkedAt,entry.checkedAt);
      assert.equal(documentedAmenity(s,key,"2027-06-30").available,false);assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
      recordFinnishVisitorFacts(s,entry,"2027-03-01T10:00:00Z",true);assert.deepEqual(s.amenities[key],p);
      const copy=structuredClone(s);copy.amenities[key]={available:null};recordFinnishVisitorFacts(copy,entry,"2027-07-01T12:00:00Z",true);assert.deepEqual(copy.amenities[key],{available:null});
    }
    const clone=structuredClone(s);for(const k of scopes[s.id])delete clone.amenities[k];assert.deepEqual(clone,untouched[i]);
    assert.ok(finnishVisitorPages("fi",f,"2027-06-30T12:00:00Z",true).some(p=>p.url===url));assert.ok(!finnishVisitorPages("fi",f,"2027-07-01T12:00:00Z",true).some(p=>p.url===url));
  }
  const health=await collectionHealth(cat,new Date("2027-07-01T12:00:00Z"));for(const [id,keys] of Object.entries(scopes))for(const field of keys)assert.ok(health.queue.some(q=>q.section===id&&q.field===field));
});
test("Lahti inventory rejects relabelled out-of-scope negatives and preserves a new independent observation",()=>{
  const f=structuredClone(fi.facilities.find(f=>f.id==="fi-nastolan-uimahalli")),s=f.sections[0],entry=finnishVisitorReviews.find(r=>r.section===s.id).entries[0];
  const newer={available:true,source:{url:s.website,checkedAt:"2027-02-01T00:00:00Z"}};
  s.amenities.hotTub=structuredClone(newer);applyFinnishVisitorFacts({...fi,facilities:[f]},"2027-02-02T10:00:00Z");assert.deepEqual(s.amenities.hotTub,newer);
  const l=structuredClone(fi.facilities.find(f=>f.id==="fi-lahden-uimahalli").sections[0]);l.amenities.hotTub={available:null};l.amenities.divingTower={available:null};recordFinnishVisitorFacts(l,{...entry,sectionId:l.id},now);assert.deepEqual(l.amenities.hotTub,{available:null});assert.deepEqual(l.amenities.divingTower,{available:null});
  s.amenities.babysim={available:null};recordFinnishVisitorFacts(s,{...entry,amenities:{babysim:false}},now);assert.deepEqual(s.amenities.babysim,{available:null});
  s.address="Different facility";s.amenities.hotTub={available:null};applyFinnishVisitorFacts({...fi,facilities:[f]},now);assert.deepEqual(s.amenities.hotTub,{available:null});
});
