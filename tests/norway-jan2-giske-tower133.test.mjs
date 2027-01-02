import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyGiskeTower133,giskeTower133 as r} from "../scripts/norwegian-giske-tower133.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Giske supplier documented fixed tower at current named pool; conflicting lane count remains unchanged",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyGiskeTower133("no",f,s,entry,at),true);
 assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.source.url,r.url);
 assert.match(s.amenities.divingTower.guidance,/Høyde, tilgjengelighet og bruk på besøksdagen er ikke bekreftet/);
 assert.equal(s.pools[0].lanes,5);assert.ok(s.visit.notes.includes(r.laneConflict));assert.ok(s.visit.links.some(x=>x.url===r.current.url));
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.equal(applyGiskeTower133("no",f,s,entry,at),false);
});
test("Giske exact scope rejects altered destination, physical footprint, future or independent evidence",()=>{
 for(const mode of ["early","expired","other-site","changed-pool","independent-negative"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="changed-pool")s.pools[0].length=50;
  if(mode==="independent-negative")s.amenities.divingTower={available:false,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyGiskeTower133("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Giske production exact reviewed scope exposes tower, keeps previous independent pools and receipts",()=>{
 const c=structuredClone(seed),{s}=fixture(c),before=structuredClone(s.pools);
 applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.divingTower.available,true);assert.deepEqual(s.pools,before);validateMarketCatalogue("no",c);
});
