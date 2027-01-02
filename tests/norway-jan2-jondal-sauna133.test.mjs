import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyJondalSauna133,jondalSauna133 as r} from "../scripts/norwegian-jondal-sauna133.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Jondal public club sauna is seasonal and never transferred to other public sessions",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyJondalSauna133("no",f,s,entry,at),true);
 assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.sauna.source.url,r.url);
 assert.match(s.amenities.sauna.guidance,/ikkje stadfesting for alle kommunale økter/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,sauna:before.amenities.sauna},before.amenities);
 assert.equal(applyJondalSauna133("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","independent-positive","independent-negative"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-23T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="independent-positive")s.amenities.sauna={available:true,source:{url:"https://example.org",checkedAt:at}};
  if(mode==="independent-negative")s.amenities.sauna={available:false,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyJondalSauna133("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Jondal production overlay applies the exact same public club sauna",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.hotTub.available,null);
 validateMarketCatalogue("no",c);
});
