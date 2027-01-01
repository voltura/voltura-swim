import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";
import {danishPoolReviews} from "../scripts/danish-pool-reviews.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
// Production's reviewed spa access policy already requires reservations at Rox.
for (const id of ["dk-rox","dk-lubker"]) seed.facilities.find(f=>f.id===id).sections[0].reservationOnly=true;
const before="2027-01-01T02:45:00Z",at="2027-01-01T03:20:00Z",fresh=r=>r.checkedAt>before&&r.checkedAt<at;
const visits=danishVisitorReviews.filter(fresh),pools=danishPoolReviews.filter(fresh);
const source=r=>({url:r.url,checkedAt:r.checkedAt});
function owner(c,r){const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),section=facility.sections.find(s=>s.id===r.sectionId);return {facility,section};}
function pin(c,r){const a=owner(c,r);assert.equal(isNordicReviewDestination("dk",a.facility,a.section,a,r,before),false);assert.ok(isNordicReviewDestination("dk",a.facility,a.section,a,r,at),r.sectionId);const copy=structuredClone(a.section);copy.address="Wrong venue";assert.equal(isNordicReviewDestination("dk",a.facility,copy,a,r,at),false);}


test("eighth-cohort visitor proof records scoped facilities and explicit tower distinction without overwriting independent facts",()=>{
  assert.equal(visits.length,14);const c=structuredClone(seed),prior=structuredClone(c);
  for(const r of visits){const {section:s}=owner(c,r),{section:p}=owner(prior,r);pin(c,r);for(const key of Object.keys(r.amenities))s.amenities[key]=r.unknownPrior?.[key]?{available:null,source:r.unknownPrior[key]}:{available:null};assert.ok(recordNordicVisitorFacts(s,r,source(r)),r.sectionId);
    for(const key of Object.keys(r.amenities)){const value=!r.absent?.includes(key);assert.deepEqual(s.amenities[key],{available:value,source:source(r),guidance:r.amenityGuidance[key]});s.amenities[key]={available:!value,source:{url:"https://example.invalid/independent",checkedAt:at}};}
    const known=structuredClone(s.amenities);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities,known,r.sectionId);assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);assert.deepEqual(s.pools,p.pools);
  }
  assert.ok(isCatalogue(c));
  const tower=visits.filter(r=>r.amenities.divingTower);
  assert.deepEqual(tower.map(r=>r.sectionId).sort(),["dk-kraftvaerket-videbaek-svoemmehal","dk-ruds-vedby-friluftsbad","dk-saeby-svoemmebad"]);
  for(const r of tower) assert.match(r.amenities.divingTower,/udspringstårn|(?:3|5) meter tårn/i);
  assert.match(visits.find(r=>r.sectionId==="dk-roedby-svoemmehal").amenities.accessible,/Bassinlift/);
  assert.match(visits.find(r=>r.sectionId==="dk-jetsmark-svoemmehal").amenities.accessible,/handicaplift/);
  assert.match(visits.find(r=>r.sectionId==="dk-arndal-spa").amenities.relaxArea,/lounge/);
  assert.match(visits.find(r=>r.sectionId==="dk-rox").amenities.relaxArea,/daybed/);

});

test("eighth-cohort measured water preserves distinct pool scope and independent lane evidence",()=>{
  assert.equal(pools.length,5);const c=structuredClone(seed),independent={url:"https://example.invalid/independent",checkedAt:before};
  for(const r of pools){const {section:s}=owner(c,r);pin(c,r);delete s.poolCount;delete s.sources.poolMeasurements;
    if(r.sectionId==="dk-dgi-huset-vejle"){s.poolCount=5;s.sources.poolMeasurements={url:r.url,checkedAt:before};s.pools=[{name:"Sportsbassin",kind:"lap",temperature:[27,27],temperatureSource:independent},{name:"Varmtvandsbassin",kind:"leisure"},{name:"Undervisningsbassin",kind:"teaching"},{name:"Springbassin",kind:"diving"},{name:"Soppebassin",kind:"leisure"}];}
    else if(r.inventory){s.pools=r.inventory.map(name=>({name,kind:"lap",length:25,lanes:6,lanesSource:independent}));}
    else s.pools=r.pools.map(rule=>({name:rule.name,...(rule.kind?{kind:rule.kind}:{}),...(rule.length?{length:rule.length,lanes:6,lanesSource:independent}:{})}));
    const old=structuredClone(s);const unrelated=structuredClone(s);if(r.inventory){unrelated.pools.push({name:"Unrelated new pool"});if(r.inventory.length===0)assert.equal(recordNordicPoolReview(unrelated,r,source(r)),false,r.sectionId);}
    assert.ok(recordNordicPoolReview(s,r,source(r)),r.sectionId);
    for(const [i,p] of old.pools.entries())if(p.lanesSource)assert.deepEqual(s.pools[i].lanesSource,p.lanesSource);
    const known=structuredClone(s);recordNordicPoolReview(s,r,source(r));assert.deepEqual(s,known,r.sectionId);
    assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.amenities,old.amenities);
  }
  const get=id=>owner(c,{sectionId:id}).section;
  assert.equal(get("dk-ruds-vedby-friluftsbad").pools[0].temperatureApproximate,23);
  assert.deepEqual(get("dk-roedby-svoemmehal").pools[1].temperature,[34,34]);
  assert.deepEqual(get("dk-fredericia-idraetscenter").pools[1].temperature,[35,35]);
  assert.match(get("dk-fredericia-idraetscenter").pools[1].name,/Tropisk Badeland/);
  assert.deepEqual(get("dk-lubker").pools.map(p=>p.temperatureRangeApproximate),[[36,38],[36,38]]);
  assert.equal(get("dk-dgi-huset-vejle").pools[0].length,50);
  assert.deepEqual(get("dk-dgi-huset-vejle").pools[0].temperatureSource,independent);
  assert.equal(get("dk-dgi-huset-vejle").poolCount,5);
  assert.ok(isCatalogue(c));
});
