import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyGomaTower132,applyGomaStandalone132,gomaTower132 as r} from "../scripts/norwegian-goma-tower132.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T04:30:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Goma current opening announcement documents a seaside fixed diving tower without inferring pool or operation",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyGomaTower132("no",f,s,entry,at),true);
 assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.source.url,r.url);
 assert.match(s.amenities.divingTower.guidance,/ikke et svømmebasseng/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 for(const mode of ["early","expired","other-site","new-pool","changed-receipt","independent-negative"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-receipt")s.amenities.sauna.source.url="https://example.org";
  if(mode==="independent-negative")s.amenities.divingTower={available:false,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyGomaTower132("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Goma production exact reviewed venue can expose tower while retaining empty constructed pool inventory",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.divingTower.available,true);assert.equal(s.pools.length,0);validateMarketCatalogue("no",c);
});
test("Goma standalone booked sauna inventory excludes separate hotTub and dedicated gym, not neighboring property",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);assert.equal(applyGomaStandalone132("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.gym.available,false);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.match(s.amenities.gym.guidance,/ikke noe om andre anlegg/);
 assert.equal(applyGomaStandalone132("no",f,s,entry,at),false);
 const x=fixture();x.s.amenities.gym={available:true,source:{url:"https://example.org",checkedAt:at}};
 const preserved=structuredClone(x.s.amenities.gym);assert.equal(applyGomaStandalone132("no",x.f,x.s,x.entry,at),true);
 assert.deepEqual(x.s.amenities.gym,preserved);assert.equal(x.s.amenities.hotTub.available,false);
 for(const mode of ["early","expired","other-site","new-pool","changed-receipt"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-receipt")s.amenities.sauna.source.url="https://example.org";
  const before=structuredClone(s);assert.equal(applyGomaStandalone132("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Goma production overlay exposes tower and both exact standalone negative scopes",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.gym.available,false);assert.equal(s.pools.length,0);validateMarketCatalogue("no",c);
});
