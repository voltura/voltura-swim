import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNarvikGroups135,narvikGroups135 as r} from "../scripts/norwegian-narvik-groups135.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T06:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(){const f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Narvik exact municipal Idrettens Hus organized exercise and coached club groups",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyNarvikGroups135("no",f,s,entry,at),true);
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.source.url,r.url);
 assert.match(s.amenities.classes.guidance,/Idrettens Hus/);assert.match(s.amenities.classes.guidance,/ikke ordinær publikumsbading/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,classes:before.amenities.classes},before.amenities);
 assert.equal(applyNarvikGroups135("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-05-31T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="independent-positive")s.amenities.classes={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyNarvikGroups135("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Narvik production overlay preserves all pool temperatures and prior baby swim",()=>{
 const c=structuredClone(seed),s=c.facilities.find(f=>f.id===r.sectionId).sections[0],p=structuredClone(s.pools);
 applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.babysim.available,true);assert.deepEqual(s.pools.map(x=>x.temperature),p.map(x=>x.temperature));
 validateMarketCatalogue("no",c);
});
