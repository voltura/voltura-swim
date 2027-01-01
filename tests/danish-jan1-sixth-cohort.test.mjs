import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";
import {danishPoolReviews} from "../scripts/danish-pool-reviews.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySvendborgLocation} from "../scripts/danish-reviewed-locations.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const before="2027-01-01T02:01:00Z",at="2027-01-01T02:25:00Z",fresh=r=>r.checkedAt>before&&r.checkedAt<at;
const visits=danishVisitorReviews.filter(fresh),pools=danishPoolReviews.filter(fresh),orgs=swimOrganiserReviews.filter(r=>r.market==="dk"&&fresh(r));
const source=r=>({url:r.url,checkedAt:r.checkedAt});
function owner(c,r){const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),section=facility.sections.find(s=>s.id===r.sectionId);return {facility,section};}
function pin(c,r){const a=owner(c,r);assert.equal(isNordicReviewDestination("dk",a.facility,a.section,a,r,before),false);assert.ok(isNordicReviewDestination("dk",a.facility,a.section,a,r,at),r.sectionId);const copy=structuredClone(a.section);copy.address="Wrong venue";assert.equal(isNordicReviewDestination("dk",a.facility,copy,a,r,at),false);}

test("sixth-cohort visitor evidence qualifies partial accessibility and separate venue facilities",()=>{
  assert.equal(visits.length,10);const c=structuredClone(seed),prior=structuredClone(c);
  const sv=visits.find(r=>r.sectionId==="dk-svendborg-svoemmeland");for(const v of [c,prior]){const a=owner(v,sv);assert.ok(applySvendborgLocation(a.facility,a.section,structuredClone(a),at));}
  for(const r of visits){const {section:s}=owner(c,r),{section:p}=owner(prior,r);pin(c,r);for(const key of Object.keys(r.amenities))s.amenities[key]={available:null};assert.ok(recordNordicVisitorFacts(s,r,source(r)),r.sectionId);
    for(const key of Object.keys(r.amenities)){assert.deepEqual(s.amenities[key],{available:true,source:source(r),guidance:r.amenityGuidance[key]});s.amenities[key]={available:false,source:{url:"https://example.invalid/independent",checkedAt:at}};}
    const known=structuredClone(s.amenities);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities,known,r.sectionId);assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);assert.deepEqual(s.pools,p.pools);
  }
  assert.ok(isCatalogue(c));
  const a=visits.find(r=>r.sectionId==="dk-engholm-svoemmehal");assert.match(a.amenityGuidance.accessible,/ikke lift, rampe eller trappe ned i vandet/);
  const k=visits.find(r=>r.sectionId==="dk-kattegat-strand-camping-pool");assert.match(k.amenityGuidance.accessible,/ikke dokumentation for niveaufri adgang til eller lift i selve swimmingpoolen/);
  assert.match(visits.find(r=>r.sectionId==="dk-svendborg-svoemmeland").amenityGuidance.gym,/ikke inkluderet i svømmeentré/);
});

test("sixth-cohort exact basin measurements preserve independent lanes, source dates and estimated values",()=>{
  assert.equal(pools.length,11);const c=structuredClone(seed),independent={url:"https://example.invalid/independent",checkedAt:before};
  for(const r of pools){const {section:s}=owner(c,r);pin(c,r);delete s.poolCount;delete s.sources.poolMeasurements;
    if(r.inventory){s.pools=r.inventory.map(name=>({name,kind:r.sectionId==="dk-center-thyregod"?"leisure":"lap",length:25,lanes:6,lanesSource:independent}));}
    else s.pools=r.pools.map(rule=>({name:rule.name,...(rule.kind?{kind:rule.kind}:{}),...(rule.length?{length:rule.length,lanes:6,lanesSource:independent}:{}),...(rule.documentedTemperature?{temperature:structuredClone(rule.temperature)}:{})}));
    const old=structuredClone(s);const unrelated=structuredClone(s);if(r.inventory){unrelated.pools.push({name:"Unrelated new pool"});if(r.inventory.length===0)assert.equal(recordNordicPoolReview(unrelated,r,source(r)),false,r.sectionId);}
    assert.ok(recordNordicPoolReview(s,r,source(r)),r.sectionId);
    for(const [i,p] of old.pools.entries())if(p.lanesSource)assert.deepEqual(s.pools[i].lanesSource,p.lanesSource);
    const known=structuredClone(s);recordNordicPoolReview(s,r,source(r));assert.deepEqual(s,known,r.sectionId);
    assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.amenities,old.amenities);
  }
  const get=id=>owner(c,{sectionId:id}).section;
  assert.equal(get("dk-fjerritslev-svoemmehal").pools[0].temperatureMinimum,27);
  assert.equal(get("dk-dgi-huset-vordingborg").pools[0].temperatureApproximate,27);
  assert.equal(get("dk-dgi-huset-vordingborg").pools[2].temperatureApproximate,33);
  assert.equal(get("dk-sluseholmen").pools[0].swimLength,25);
  assert.equal(get("dk-sluseholmen").pools[0].length,undefined);
  assert.equal(get("dk-sluseholmen").pools[1].depthMaximum,0.3);
  assert.ok(isCatalogue(c));
});

test("sixth-cohort independent operator programmes expire without replacing unrelated known facts",async()=>{
  assert.equal(orgs.length,5);const c=structuredClone(seed);for(const r of orgs){pin(c,r);owner(c,r).section.amenities[r.key]={available:null};}
  const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector(orgs),noFetch=()=>assert.fail("Reviewed seed should not download");const run=checkedAt=>refresh({candidate:c,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});
  assert.equal(await run(at),true);for(const r of orgs)assert.deepEqual(owner(c,r).section.amenities[r.key],{available:true,source:source(r),validTo:r.validTo,guidance:r.guidance});assert.ok(isCatalogue(c));
  await run("2027-07-01T00:00:00Z");for(const r of orgs)assert.deepEqual(owner(c,r).section.amenities[r.key],{available:null});
});
