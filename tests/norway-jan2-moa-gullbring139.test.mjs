import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {applyMoaDiving139,applyGullbringTower139,moaInventory139,gullbringTower139} from "../scripts/norwegian-moa-gullbring139.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {moaPool} from "../scripts/norwegian-moa-hours.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8")),at="2027-01-02T08:00:00Z";
function specimen(r){
 const owner=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:owner,section:owner.sections[0]};
 const f=structuredClone(owner),s=f.sections[0];
 return {f,s,entry};
}
function moa(){
 const x=specimen(moaInventory139),s=x.s,receipt={url:moaInventory139.url,checkedAt:"2026-12-31T08:16:37.963Z"};
 s.sources.poolMeasurements=receipt;s.pools=[{name:"Konkurransebasseng",kind:"lap",length:25},{name:"Terapibasseng",kind:"leisure",temperature:[33,33],temperatureSource:receipt}];
 return x;
}
test("Moa independently registered diving basin survives older native owner recheck",()=>{
 const {f,s,entry}=moa(),old=structuredClone(s);
 assert.equal(moaPool.matches(f,s),true);
 assert.equal(applyMoaDiving139("no",f,s,entry,at),true);
 assert.deepEqual(s.pools, [...old.pools,{name:"Stupebasseng",kind:"diving"}]);
 assert.deepEqual(s.sources,old.sources);assert.deepEqual(s.amenities,old.amenities);
 assert.equal(moaPool.matches(f,s),true);
 const rule=nordicPoolReviews.get(s.id).find(x=>x.url===moaInventory139.url),source={url:rule.url,checkedAt:at};
 assert.equal(recordNordicPoolReview(s,rule,source,true),true);
 assert.deepEqual(s.pools,[old.pools[0],{...old.pools[1],temperatureSource:source},{name:"Stupebasseng",kind:"diving"}]);assert.deepEqual(s.sources.poolMeasurements,source);
 const saved=structuredClone(s);
 assert.equal(recordNordicPoolReview(s,{...rule,digest:"changed"},source,true),false);assert.deepEqual(s,saved);
 for(const patch of [s=>s.location=[0,0],s=>s.pools.push({name:"Other",kind:"leisure"}),s=>s.sources.poolMeasurements={url:"https://other.invalid",checkedAt:at}]){
  const {f,s,entry}=moa();patch(s);const before=structuredClone(s);assert.equal(applyMoaDiving139("no",f,s,entry,at),false);assert.deepEqual(s,before);
 }
});
test("Gullbring exact fixed tower, independent other water features unchanged",()=>{
 const {f,s,entry}=specimen(gullbringTower139);s.pools=[{name:"Hovedbasseng",kind:"lap",length:25},{name:"Terapibasseng",kind:"leisure"}];
 s.sources.poolMeasurements={url:gullbringTower139.url,checkedAt:gullbringTower139.checkedAt};delete s.amenities.divingTower;
 const old=structuredClone(s);
 assert.equal(applyGullbringTower139("no",f,s,entry,at),true);assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
 assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.amenities.hotTub,old.amenities.hotTub);assert.deepEqual(s.sources,old.sources);assert.deepEqual(s.hours,old.hours);
 assert.equal(applyGullbringTower139("no",f,s,entry,at),false);
 s.amenities.divingTower={available:null};s.sources.poolMeasurements.url="https://other.invalid";
 assert.equal(applyGullbringTower139("no",f,s,entry,at),false);
});
