import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyFinnsnesWater132,finnsnesWater132 as r} from "../scripts/norwegian-finnsnes-water132.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T04:30:00Z";
const original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Finnsnes exact competition nominal range and observed lane count with scoped finite temperature review",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyFinnsnesWater132("no",f,s,entry,at),true);
 assert.deepEqual(s.pools[0].temperatureRangeApproximate,[27,28]);assert.equal(s.pools[0].lanes,6);
 assert.equal(s.pools[0].temperatureSource.url,r.url);assert.equal(s.pools[0].lanesSource.url,r.url);
 assert.deepEqual({...s,pools:before.pools,visit:before.visit},before);
 assert.match(s.visit.notes.at(-1),/ikke en sanntidsmåling/);
 assert.equal(applyFinnsnesWater132("no",f,s,entry,"2027-04-01T04:00:00Z"),true);
 assert.equal(s.pools[0].temperatureSource,undefined);assert.equal(s.pools[0].lanes,6);
 for(const mode of ["early","wrong-pin","new-body","independent-water","independent-lanes"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="wrong-pin")s.location=[0,0];
  if(mode==="new-body")s.pools.push({name:"New pool"});
  if(mode==="independent-water"){s.pools[0].temperatureApproximate=26;s.pools[0].temperatureSource={url:"https://example.org",checkedAt:at};}
  if(mode==="independent-lanes"){s.pools[0].lanes=5;s.pools[0].lanesSource={url:"https://example.org",checkedAt:at};}
  const prior=structuredClone(s),changed=applyFinnsnesWater132("no",f,s,entry,t);
  if(mode.startsWith("independent")){
   assert.equal(changed,true);
   const fields=mode==="independent-water"?["temperatureApproximate","temperatureSource"]:["lanes","lanesSource"];
   for(const k of fields)assert.deepEqual(s.pools[0][k],prior.pools[0][k]);
  }else{assert.equal(changed,false,mode);assert.deepEqual(s,prior);}
 }
});
test("Finnsnes actual production seed path fills only the existing named basin",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.deepEqual(s.pools[0].temperatureRangeApproximate,[27,28]);assert.equal(s.pools[0].lanes,6);validateMarketCatalogue("no",c);
});
