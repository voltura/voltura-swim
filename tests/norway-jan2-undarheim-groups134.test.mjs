import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyUndarheimGroups134,undarheimGroups134 as r} from "../scripts/norwegian-undarheim-groups134.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:30:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(){const f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Undarheim standing coached club groups only with explicit named school pool",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyUndarheimGroups134("no",f,s,entry,at),true);
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.source.url,r.url);
 assert.match(s.amenities.classes.guidance,/Masters/);assert.match(s.amenities.classes.guidance,/ikkje ordinær/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,classes:before.amenities.classes},before.amenities);
 assert.equal(applyUndarheimGroups134("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-05-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="independent-positive")s.amenities.classes={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyUndarheimGroups134("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Undarheim production overlay preserves previous physical facts and supports class filter",()=>{
 const c=structuredClone(seed),s=c.facilities.find(f=>f.id===r.sectionId).sections[0];
 applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.hotTub.available,false);assert.equal(s.pools[0].length,25);
 validateMarketCatalogue("no",c);
});
