import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyFroyaAbsence134,froyaAbsence134 as r} from "../scripts/norwegian-froya-absence134.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:30:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(){const f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};s.pools.push({name:"Terapibasseng",kind:"leisure"});return {f,s,entry};}
test("Frøya current ordinary two basin inventory, no separate warm tub",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyFroyaAbsence134("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/inntil videre stengt terapibad/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applyFroyaAbsence134("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","new-pool","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyFroyaAbsence134("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Frøya production overlay retains separate therapy closure and pool geometry",()=>{
 const c=structuredClone(seed),s=c.facilities.find(f=>f.id===r.sectionId).sections[0];
 applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.pools.length,2);
 assert.equal(s.pools[0].length,25);assert.match(s.visit.notes.join(" "),/terapibadet er stengt/);
 validateMarketCatalogue("no",c);
});
