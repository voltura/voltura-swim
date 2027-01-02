import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAskoyGym135,askoyGym135 as r} from "../scripts/norwegian-askoy-gym135.mjs";
import {askoyReviewedSeed} from "../scripts/norwegian-askoy-inventory127.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T06:00:00Z",original=askoyReviewedSeed().find(f=>f.id===r.sectionId);
function fixture(){const f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Askøy Arena restricted real IRA strength room, not ordinary public gym",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyAskoyGym135("no",f,s,entry,at),true);
 assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.source.url,r.url);
 assert.match(s.amenities.gym.guidance,/100 m²/);assert.match(s.amenities.gym.guidance,/lag tilknyttet IRA/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,gym:before.amenities.gym},before.amenities);
 assert.equal(applyAskoyGym135("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="independent-positive")s.amenities.gym={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyAskoyGym135("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Askøy Arena production overlay preserves new inventory and independently known cafe/access, not Terapibad",()=>{
 const c=structuredClone(seed),reviewed=structuredClone(seed);for(const target of [c,reviewed])for(const f of askoyReviewedSeed())if(!target.facilities.some(x=>x.id===f.id))target.facilities.push(f);
 const s=c.facilities.find(f=>f.id===r.sectionId).sections[0],other=c.facilities.find(f=>f.id==="no-askoy-terapibad").sections[0];
 applyReviewedSections(c,reviewed,at,()=>{});
 assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.accessible.available,true);
 assert.notEqual(other.amenities.gym.source?.url,r.url);
 validateMarketCatalogue("no",c);
});
