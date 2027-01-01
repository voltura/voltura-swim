import assert from "node:assert/strict";
import test from "node:test";
import { reviewedFilterArticles } from "../scripts/reviewed-filter-articles.mjs";
import { reviewSlot,weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";

const fields = {
  "drottninghogsbadet":["classes"],
  "vessigebrobadet":["classes"],
  "jarvsobaden-spa":["classes"],
  "medley-huvudstabadet":["classes"],
  "framnasbadet":["classes"],
  "djuronaset":["classes"],
  "the-nest-downtown-camper":["classes"],
  "first-camp-orsa-utomhusbad":["classes","sauna"],
  "raa-vallar":["classes","sauna"],
  "rostanga-friluftsbad":["classes"],
  "first-camp-molle-utebad":["classes"],
  "lognas-gard-spa":["classes"],
  "astad-vingard-sinnenas-spa":["classes"],
  "hargebadets-utomhuspool":["classes"],
  "eljarodsbadet":["classes"],
  "smedstorpsbadet":["classes"],
  "spjutstorpsbadet":["classes"],
  "valabadet":["classes"],
  "orebadet":["classes"],
  "frenningebadet":["classes"],
  "ostra-farsbadet":["classes"],
  "furuboda-simhall":["classes"],
  "nynas-havsbad-spa":["classes"],
  "warmbadhuset-vastervik":["gym"],
  "kallan-hotell-spa":["gym"],
  "fjarran-hojderbadet-utomhus":["classes","gym"],
};
const rules = Object.entries(fields).flatMap(([section,keys])=>keys.map(key=>{
  const matching=swedishAmenityReviews.filter(r=>r.sectionId===section&&r.key===key);
  assert.equal(matching.length,1,section+"/"+key);
  return matching[0];
}));
const read = async(_label,fn)=>fn();
const ignore = async()=>false;
const noRead = async()=>assert.fail("no network in deterministic test");
const makeVenue = r=>{
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const section={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
  const sibling={...structuredClone(section),id:r.sectionId+"-sibling"};
  return [{id:r.facilityId,name,operator,municipalityCode,sections:[section,sibling]},section,sibling];
};

test("seasonal and booked activity evidence applies only to exact site and does not infer general access",async()=>{
  const {refreshSweden,pages}=reviewedFilterArticles(rules,html=>html,"swedishAmenities");
  for(const rows of Map.groupBy(rules,r=>r.sectionId).values()){
    const [f,s,sibling]=makeVenue(rows[0]);
    const now=new Date(Math.max(...rows.map(r=>Date.parse(r.checkedAt)))+1000).toISOString();
    await refreshSweden([f],new Map(),noRead,ignore,now,now.slice(0,10));
    for(const r of rows){
      assert.deepEqual(s.amenities[r.key],{available:true,source:{url:r.url,checkedAt:r.checkedAt},...(r.validTo&&{validTo:r.validTo}),guidance:r.guidance});
      assert.ok(pages(f,s,now.slice(0,10)).some(x=>x.url===r.url&&x.keys.includes(r.key)));
      assert.ok(!pages(f,{...s,address:s.address+" other venue"},now.slice(0,10)).some(x=>x.keys.includes(r.key)));
      assert.ok(!pages(f,{...s,environment:s.environment==="outdoor"?"indoor":"outdoor"},now.slice(0,10)).some(x=>x.keys.includes(r.key)));
      assert.ok(r.guidance.length>15);
    }
    assert.deepEqual(sibling.amenities,{});
    assert.equal(s.amenities.accessible,undefined);
    assert.equal(s.amenities.babysim,undefined);
    const previous={available:false,source:{url:"https://other.example/independent",checkedAt:now}};
    s.amenities[rows[0].key]=previous;
    await refreshSweden([f],new Map(),noRead,ignore,now,now.slice(0,10));
    assert.deepEqual(s.amenities[rows[0].key],previous);
  }
});

test("shared municipal and operator programmes download once and independently renew all exact venues",async()=>{
  for(const [url,rows] of Map.groupBy(rules,r=>r.url)){
    if(rows.length<2)continue;
    const {refreshSweden}=reviewedFilterArticles(rows,html=>html,"swedishAmenities");
    const venues=[...Map.groupBy(rows,r=>r.facilityId).values()].map(group=>makeVenue(group[0])[0]);
    const fingerprint=rows[0].digest;
    assert.ok(rows.every(r=>r.digest===fingerprint));
    const slots=weeklyReviewSlots([url]);
    let at=new Date(Math.max(...rows.map(r=>Date.parse(r.checkedAt)))+1800000).toISOString();
    while(reviewSlot(at)!==slots.get(url))at=new Date(Date.parse(at)+1800000).toISOString();
    let calls=0;
    const text=rows.map(r=>r.proof).join("\n");
    await refreshSweden(venues,new Map(),async u=>{assert.equal(u,url);calls++;return {digest:fingerprint,text};},read,at,at.slice(0,10));
    assert.equal(calls,1);
    for(const r of rows){
      const f=venues.find(v=>v.id===r.facilityId);
      assert.equal(f.sections[0].amenities[r.key].source.checkedAt,at);
      assert.deepEqual(f.sections[1].amenities,{});
    }
    const archived=structuredClone(venues);
    const next=new Date(Date.parse(at)+7*86400000).toISOString();
    let rejected=false;
    await refreshSweden(venues,new Map(),async()=>({digest:"changed",text}),async(_,fn)=>{await assert.rejects(fn);rejected=true;},next,next.slice(0,10));
    assert.ok(rejected);
    assert.deepEqual(venues,archived);
  }
});

test("dated retreats expire instead of claiming permanent classes",async()=>{
  for(const [id,end,later] of [["astad-vingard-sinnenas-spa","2027-01-18","2027-01-19T13:00:00Z"],["djuronaset","2027-01-31","2027-02-01T13:00:00Z"]]){
  const r=rules.find(r=>r.sectionId===id);
  assert.equal(r.validTo,end);
  const {refreshSweden}=reviewedFilterArticles([r],html=>html,"swedishAmenities");
  const [f,s]=makeVenue(r);
  await refreshSweden([f],new Map(),noRead,ignore,r.checkedAt,r.checkedAt.slice(0,10));
  assert.equal(s.amenities.classes.available,true);
  await refreshSweden([f],new Map(),noRead,ignore,later,later.slice(0,10));
  assert.equal(s.amenities.classes.available,null);
  const independent={available:true,source:{url:"https://other.example/independent",checkedAt:later}};
  s.amenities.classes=independent;
  await refreshSweden([f],new Map(),noRead,ignore,later,later.slice(0,10));
  assert.deepEqual(s.amenities.classes,independent);
  }
});
