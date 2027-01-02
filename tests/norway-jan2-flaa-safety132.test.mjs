import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyFlaaSafety132,flaaSafety132 as r} from "../scripts/norwegian-flaa-safety132.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T04:30:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Flå linked municipal pool rules supply exact dimensions and scoped water adaptation, not building access",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyFlaaSafety132("no",f,s,entry,at),true);
 assert.equal(s.pools[0].width,10);assert.deepEqual(s.pools[0].depth,[1,1.8]);
 assert.deepEqual(s.amenities.accessible,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.match(r.guidance,/ikke en verifisert vurdering av inngang/);
 assert.deepEqual({...s,pools:before.pools,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual(s.pools[0].temperatureSource,before.pools[0].temperatureSource);
 assert.equal(applyFlaaSafety132("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","new-pool","changed-receipt","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-receipt")s.sources.poolMeasurements.url="https://example.org";
  if(mode==="independent-positive"){s.amenities.accessible={available:true,source:{url:"https://example.org",checkedAt:at}};s.pools[0].width=11;s.pools[0].depth=[1.1,2];}
  const before=structuredClone(s);assert.equal(applyFlaaSafety132("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Flå production overlay keeps earlier temperature and public hours",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.accessible.available,false);assert.equal(s.pools[0].width,10);validateMarketCatalogue("no",c);
});
