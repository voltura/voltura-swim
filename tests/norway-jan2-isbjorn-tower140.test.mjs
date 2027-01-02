import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {applyIsbjornTower140,isbjornTower140 as review} from "../scripts/norwegian-isbjorn-tower140.mjs";
import {hammerfestVenue} from "../scripts/norwegian-hammerfest-pair.mjs";
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8")),at="2027-01-02T08:30:00Z";
function specimen(){
 const owner=catalogue.facilities.find(f=>f.id===review.sectionId),entry={facility:owner,section:owner.sections[0]};
 const f=structuredClone(owner),s=f.sections[0];
 s.pools[0].temperatureApproximate=27;
 s.pools[0].temperatureSource={url:"https://www.medley.no/dokumenter/innbydelser/2026/April/20260425HammerfestSLKIsbjOrnsvOmI.pdf",checkedAt:"2027-01-01T13:29:03.787Z"};
 return {f,s,entry};
}
test("exact Isbjørnhallen fixed structure only; same municipal pool and independent temperature preserved",()=>{
 const {f,s,entry}=specimen(),old=structuredClone(s);
 assert.equal(hammerfestVenue("no",f,s),"i");
 assert.equal(applyIsbjornTower140("no",f,s,entry,at),true);
 assert.equal(s.amenities.divingTower.available,true);
 assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
 assert.deepEqual(s.amenities.divingTower.source,{url:review.url,checkedAt:review.checkedAt});
 assert.deepEqual(s.pools,old.pools);
 assert.deepEqual(s.sources,old.sources);
 assert.deepEqual(s.hours,old.hours);
 assert.deepEqual(s.visit.notes,old.visit.notes);
 assert.deepEqual({...s.amenities,divingTower:old.amenities.divingTower},{...old.amenities,divingTower:old.amenities.divingTower});
 assert.equal(hammerfestVenue("no",f,s),"i");
 assert.equal(applyIsbjornTower140("no",f,s,entry,at),false);
});
test("reject wrong hall, independent negative, changed water scope, early and expired evidence",()=>{
 for(const patch of [s=>s.address="Other",s=>s.location=[0,0],s=>s.amenities.divingTower={available:false},s=>s.pools.pop()]){
  const {f,s,entry}=specimen();patch(s);const old=structuredClone(s);
  assert.equal(applyIsbjornTower140("no",f,s,entry,at),false);assert.deepEqual(s,old);
 }
 for(const time of ["2027-01-02T04:52:00Z","2027-06-30T22:00:00Z"]){
  const {f,s,entry}=specimen(),old=structuredClone(s);assert.equal(applyIsbjornTower140("no",f,s,entry,time),false);assert.deepEqual(s,old);
 }
});
