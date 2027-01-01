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

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const before="2027-01-01T02:20:00Z",at="2027-01-01T02:50:00Z",fresh=r=>r.checkedAt>before&&r.checkedAt<"2027-01-01T02:45:00Z";
const visits=danishVisitorReviews.filter(fresh),pools=danishPoolReviews.filter(fresh),orgs=swimOrganiserReviews.filter(r=>r.market==="dk"&&fresh(r));
const source=r=>({url:r.url,checkedAt:r.checkedAt});
function owner(c,r){const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),section=facility.sections.find(s=>s.id===r.sectionId);return {facility,section};}
function pin(c,r){const a=owner(c,r);assert.equal(isNordicReviewDestination("dk",a.facility,a.section,a,r,before),false);assert.ok(isNordicReviewDestination("dk",a.facility,a.section,a,r,at),r.sectionId);const copy=structuredClone(a.section);copy.address="Wrong venue";assert.equal(isNordicReviewDestination("dk",a.facility,copy,a,r,at),false);}


test("seventh-cohort visitor proof records scoped facilities and explicit pauses without overwriting independent facts",()=>{
  assert.equal(visits.length,3);const c=structuredClone(seed),prior=structuredClone(c);
  for(const r of visits){const {section:s}=owner(c,r),{section:p}=owner(prior,r);pin(c,r);for(const key of Object.keys(r.amenities))s.amenities[key]=r.unknownPrior?.[key]?{available:null,source:r.unknownPrior[key]}:{available:null};assert.ok(recordNordicVisitorFacts(s,r,source(r)),r.sectionId);
    for(const key of Object.keys(r.amenities)){const value=!r.absent?.includes(key);assert.deepEqual(s.amenities[key],{available:value,source:source(r),guidance:r.amenityGuidance[key]});s.amenities[key]={available:!value,source:{url:"https://example.invalid/independent",checkedAt:at}};}
    const known=structuredClone(s.amenities);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities,known,r.sectionId);assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);assert.deepEqual(s.pools,p.pools);
  }
  assert.ok(isCatalogue(c));
  assert.deepEqual(orgs.filter(r=>r.available===false).map(r=>r.sectionId).sort(),["dk-bov-svoemmehal","dk-lyngby-svoemmehal","dk-maribo-svoemmehal"]);
  assert.match(orgs.find(r=>r.sectionId==="dk-lyngby-svoemmehal").guidance,/Det gælder ikke andre svømmehaller/);
  assert.match(visits.find(r=>r.sectionId==="dk-herfoelge-svoemmehal").amenityGuidance.accessible,/ikke dokumentation for badelift/);
});

test("seventh-cohort measured water and seasonal swimming lane preserve independent lane evidence",()=>{
  assert.equal(pools.length,4);const c=structuredClone(seed),independent={url:"https://example.invalid/independent",checkedAt:before};
  for(const r of pools){const {section:s}=owner(c,r);pin(c,r);delete s.poolCount;delete s.sources.poolMeasurements;
    if(r.inventory){s.pools=r.inventory.map(name=>({name,kind:"lap",length:25,lanes:6,lanesSource:independent}));}
    else s.pools=r.pools.map(rule=>({name:rule.name,...(rule.kind?{kind:rule.kind}:{}),...(rule.length?{length:rule.length,lanes:6,lanesSource:independent}:{})}));
    const old=structuredClone(s);const unrelated=structuredClone(s);if(r.inventory){unrelated.pools.push({name:"Unrelated new pool"});if(r.inventory.length===0)assert.equal(recordNordicPoolReview(unrelated,r,source(r)),false,r.sectionId);}
    assert.ok(recordNordicPoolReview(s,r,source(r)),r.sectionId);
    for(const [i,p] of old.pools.entries())if(p.lanesSource)assert.deepEqual(s.pools[i].lanesSource,p.lanesSource);
    const known=structuredClone(s);recordNordicPoolReview(s,r,source(r));assert.deepEqual(s,known,r.sectionId);
    assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.amenities,old.amenities);
  }
  const get=id=>owner(c,{sectionId:id}).section;
  assert.equal(get("dk-bogense-soebad").pools[0].swimLength,150);
  assert.equal(get("dk-bogense-soebad").pools[0].length,undefined);
  assert.equal(get("dk-bogense-soebad").pools[0].width,25);
  assert.ok(!pools.some(r=>r.sectionId==="dk-jyllinge-svoemmehal")); // pre-renovation temperature held
  assert.equal(get("dk-stevnsbadet").pools[0].temperature[0],27);
  assert.deepEqual(get("dk-durup-svoemmehal").pools[1].temperatureRangeApproximate,[30,34]);
  assert.equal(get("dk-saeby-svoemmebad").pools[1].temperature[0],33);
  assert.ok(isCatalogue(c));
});

test("seventh-cohort independent organiser programmes are destination-pinned and expire",async()=>{
  assert.equal(orgs.length,9);const c=structuredClone(seed);for(const r of orgs){pin(c,r);owner(c,r).section.amenities[r.key]={available:null};}
  const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector(orgs),noFetch=()=>assert.fail("Reviewed seed should not download");const run=checkedAt=>refresh({candidate:c,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});
  assert.equal(await run(at),true);for(const r of orgs)assert.deepEqual(owner(c,r).section.amenities[r.key],{available:r.available!==false,source:source(r),validTo:r.validTo,guidance:r.guidance});assert.ok(isCatalogue(c));
  await run("2027-07-01T00:00:00Z");for(const r of orgs)assert.deepEqual(owner(c,r).section.amenities[r.key],{available:null});
});

test("a springboard or unspecified jumping height does not establish a diving tower",()=>{
  assert.ok(visits.every(r=>!Object.hasOwn(r.amenities,"divingTower")));
  assert.ok(!visits.find(r=>r.sectionId==="dk-herfoelge-svoemmehal").absent?.includes("divingTower"));
});

test("a separate cafe and generic seating are not standalone bathing amenities",()=>{
 assert.ok(!visits.some(r=>r.sectionId==="dk-bogense-soebad"||r.sectionId==="dk-gudhjem-svoemmehal"));
});
