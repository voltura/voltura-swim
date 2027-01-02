import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyTonsbergAbsence132,tonsbergAbsence132 as r} from "../scripts/norwegian-tonsberg-absence132.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T04:30:00Z";
function fixture(c=structuredClone(seed)){
 const original=seed.facilities.find(f=>f.id===r.sectionId),f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};
 const receipt={url:r.url,checkedAt:"2027-01-01T21:45:41.283Z"};
 s.sources.poolMeasurements=receipt;s.pools=r.pools.map(p=>({...p,temperatureSource:{...receipt}}));
 return {f,s,entry};
}
test("Tønsberg two measured public basins exclude only separately installed warm whirlpool",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyTonsbergAbsence132("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.match(s.amenities.hotTub.guidance,/integrerte massasjedyser/);
 for(const mode of ["early","expired","other-site","new-pool","changed-receipt","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-receipt")s.sources.poolMeasurements.url="https://example.org";
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyTonsbergAbsence132("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Tønsberg production review preserves exact live pool evidence",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);validateMarketCatalogue("no",c);
});
