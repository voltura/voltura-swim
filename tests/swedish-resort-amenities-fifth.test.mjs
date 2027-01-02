import assert from "node:assert/strict";
import test from "node:test";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {reviewSlot,weeklyReviewSlots} from "../scripts/nordic-review-slots.mjs";
import {swedishAmenityPages,refreshSwedishAmenities} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";

const fields = {
  "arctic-camp-utebad":["sauna","hotTub","relaxArea"],
  "boda-sands-badland":["sauna","gym"],
  "dafto-resort-poolomrade":["gym","classes","relaxArea"],
  "first-camp-sommarvik-utomhusbad":["sauna","hotTub","relaxArea"],
  "hafstens-poolomrade":["sauna","hotTub","relaxArea"],
  "hede-camping-utomhusbad":["sauna","gym"],
  "kosta-bad-och-camping":["cafe"],
  "lundegards-beachpool":["sauna","classes"],
  "skrea-camping-pool":["sauna"],
  "sonjas-camping-pool":["gym","classes"],
  "vastervik-resort-upplevelsebad":["gym","classes"],
  "ursands-poolomrade":["sauna","hotTub","gym"],
  "slite-strand-resort-pool":["gym","classes"],
  "vita-sandars-poolbad":["gym","sauna"],
  "tjornbro-arena-pool":["gym","classes"],
  "tofta-beach-club":["gym"],
  "copperhill-level-spa":["classes"],
  "vallentuna-spirit-spa":["classes"],
  "hogbo-brukshotell-spa":["classes"],
  "trosa-stadshotell-spa":["classes"],
  "season-spa-ekero":["classes"],
  "gyllene-hornet-pool":["classes"],
  "starby-spa":["classes"],
};
const rules = Object.entries(fields).flatMap(([section,keys])=>keys.map(key=>{
  const matching=swedishAmenityReviews.filter(r=>r.sectionId===section&&r.key===key);
  assert.equal(matching.length,1,section+"/"+key);
  return matching[0];
}));
const read = async(_label,fn)=>fn();
const noRead = async()=>assert.fail("no network in deterministic test");
const ignored = async()=>false;
const makeVenue = r=>{
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const section={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
  const sibling={...structuredClone(section),id:r.sectionId+"-sibling"};
  return [{id:r.facilityId,name,operator,municipalityCode,sections:[section,sibling]},section,sibling];
};

test("new resort evidence is limited to the exact section and never implies general pool accessibility",async()=>{
  for(const rows of Map.groupBy(rules,r=>r.sectionId).values()){
    const [f,s,sibling]=makeVenue(rows[0]);
    const now=new Date(Math.max(...rows.map(r=>Date.parse(r.checkedAt)))+1000).toISOString();
    await refreshSwedishAmenities([f],new Map(),noRead,ignored,now,now.slice(0,10));
    for(const r of rows){
      assert.deepEqual(s.amenities[r.key],{available:true,source:{url:r.url,checkedAt:r.checkedAt},...(r.validTo&&{validTo:r.validTo}),guidance:r.guidance});
      assert.ok(swedishAmenityPages(f,s,now.slice(0,10)).some(x=>x.url===r.url&&x.keys.includes(r.key)));
      assert.ok(!swedishAmenityPages(f,{...s,address:s.address+" other venue"},now.slice(0,10)).some(x=>x.keys.includes(r.key)));
      assert.ok(r.guidance.length>15);
    }
    assert.deepEqual(sibling.amenities,{});
    for(const key of ["accessible","babysim"]){
      const existing=swedishAmenityReviews.find(r=>r.sectionId===s.id&&r.key===key);
      if(existing&&s.amenities[key])assert.equal(s.amenities[key].source.url,existing.url);
      else assert.equal(s.amenities[key],undefined);
    }
    const previous={available:false,source:{url:"https://other.example/independent",checkedAt:now}};
    s.amenities[rows[0].key]=previous;
    await refreshSwedishAmenities([f],new Map(),noRead,ignored,now,now.slice(0,10));
    assert.deepEqual(s.amenities[rows[0].key],previous);
  }
});

test("shared articles renew each exact field once, and altered article cannot advance archived timestamps",async()=>{
  const shared=Map.groupBy(rules,r=>r.url);
  for(const [url,rows] of shared){
    if(rows.length<2)continue;
    const [f,s]=makeVenue(rows[0]);
    const {refreshSweden}=reviewedFilterArticles(rows,html=>html,"swedishAmenities");
    const slots=weeklyReviewSlots([url]);
    const fingerprint=rows[0].digest;
    assert.ok(rows.every(r=>r.digest===fingerprint));
    let at=new Date(Math.max(...rows.map(r=>Date.parse(r.checkedAt)))+1800000).toISOString();
    while(reviewSlot(at)!==slots.get(url))at=new Date(Date.parse(at)+1800000).toISOString();
    let calls=0;
    const text=rows.map(r=>r.proof).join("\n");
    await refreshSweden([f],new Map(),async u=>{assert.equal(u,url);calls++;return {digest:fingerprint,text};},read,at,at.slice(0,10));
    assert.equal(calls,1);
    for(const r of rows)assert.equal(s.amenities[r.key].source.checkedAt,at);
    const archived=structuredClone(s.amenities);
    const next=new Date(Date.parse(at)+7*86400000).toISOString();
    let rejected=false;
    await refreshSweden([f],new Map(),async()=>({digest:"changed",text}),async(_,fn)=>{await assert.rejects(fn);rejected=true;},next,next.slice(0,10));
    assert.ok(rejected);
    assert.deepEqual(s.amenities,archived);
  }
});

test("specific programme dates expire without removing independently observed classes",async()=>{
  // Only classes programme rules have this expiry behavior; the new
  // separately reviewed Daftö outdoor lounge also has a finite review.
  // Its own expiry is covered by the dedicated scope test.
  for(const r of rules.filter(r=>r.key==="classes"&&r.validTo)){
    const [f,s]=makeVenue(r);
    const now=r.checkedAt;
    await refreshSwedishAmenities([f],new Map(),noRead,ignored,now,now.slice(0,10));
    assert.equal(s.amenities.classes.available,true);
    const later=new Date(Date.parse(r.validTo)+86400000).toISOString();
    await refreshSwedishAmenities([f],new Map(),noRead,ignored,later,later.slice(0,10));
    assert.equal(s.amenities.classes.available,null);
    const independent={available:true,source:{url:"https://other.example/independent",checkedAt:later}};
    s.amenities.classes=independent;
    await refreshSwedishAmenities([f],new Map(),noRead,ignored,later,later.slice(0,10));
    assert.deepEqual(s.amenities.classes,independent);
  }
});
