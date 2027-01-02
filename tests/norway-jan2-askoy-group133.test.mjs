import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAskoyGroup133,askoyGroup133 as r} from "../scripts/norwegian-askoy-group133.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-04T05:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Askøy coach-available group swimming starts Jan 4, not lessons or ordinary admission",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyAskoyGroup133("no",f,s,entry,"2027-01-02T05:00:00Z"),false);assert.deepEqual(s,before);
 assert.equal(applyAskoyGroup133("no",f,s,entry,at),true);
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.source.url,r.url);
 assert.match(s.amenities.classes.guidance,/ingen svømmeopplæring/);assert.match(s.amenities.classes.guidance,/ikke ordinær publikumsbadetid/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,classes:before.amenities.classes},before.amenities);
 assert.equal(applyAskoyGroup133("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","independent-positive","independent-negative"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-03T22:59:59Z";
  if(mode==="expired")t="2027-03-31T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="independent-positive")s.amenities.classes={available:true,source:{url:"https://example.org",checkedAt:at}};
  if(mode==="independent-negative")s.amenities.classes={available:false,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyAskoyGroup133("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Askøy production overlay honors Jan 4 gate",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,"2027-01-02T05:00:00Z",()=>{});
 assert.equal(s.amenities.classes.available,null);
 applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.hotTub.available,false);
 validateMarketCatalogue("no",c);
});
