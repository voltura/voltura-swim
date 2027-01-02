import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyThreePoolAbsence136,threePoolAbsence136} from "../scripts/norwegian-three-pool-absence136.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T11:30:00Z";
function fixture(r){const original=seed.facilities.find(f=>f.id===r.sectionId),f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};if(r.emptyReviewedPool){s.pools=r.poolNames.map(([name,length])=>({name,length}));s.sources.poolMeasurements={url:r.emptyReviewedPool,checkedAt:r.poolReceiptAt??"2026-12-30T22:15:45.639Z"};}return {f,s,entry};}
for(const r of threePoolAbsence136)test(r.sectionId+" exact public complete pool roster, no standalone warm tub",()=>{
 const {f,s,entry}=fixture(r),before=structuredClone(s);
 assert.equal(applyThreePoolAbsence136("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/vanlige massasjedyser/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applyThreePoolAbsence136("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","new-pool","independent-positive",...(r.poolReceiptAt?["wrong-registry-receipt"]:[])]){
  const {f,s,entry}=fixture(r);let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="wrong-registry-receipt")s.sources.poolMeasurements.checkedAt="2027-01-02T03:01:00Z";
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyThreePoolAbsence136("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Three exact pool-roster overlays preserve existing geometry and unrelated Garnes before its later independent review",()=>{
 const c=structuredClone(seed);applyReviewedSections(c,seed,"2027-01-02T08:30:00Z",()=>{});
 for(const r of threePoolAbsence136){const s=c.facilities.find(f=>f.id===r.sectionId).sections[0];assert.equal(s.amenities.hotTub.available,false);assert.equal(s.pools[0].length,r.poolNames[0][1]);assert.equal(s.pools.length,r.poolNames.length);}
 assert.notEqual(c.facilities.find(f=>f.id==="no-garnes").sections[0].amenities.hotTub.available,false);
 validateMarketCatalogue("no",c);
});
