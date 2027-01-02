import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyNibe158 as apply,nibe158 as r} from "../scripts/danish-nibe158.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T13:15:00Z";
const actual=()=>{const v=structuredClone(f);v.sections[0].pools=[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:{url:"https://svomning.dk/haller/haller_info.php?id=196",checkedAt:"2026-12-31T02:13:00.000Z"},temperature:[28,28],temperatureSource:{url:"https://www.visitdenmark.dk/danmark/explore/nibe-svoemmebad-i-nibe-gdk596007",checkedAt:"2026-12-31T10:09:00.000Z"}}];return v;};
test("Nibe complete post-2019 footprint, distinct child basin and 2026 boards, preserve independent lap precision",()=>{
 const v=actual(),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 before.pools.push(r.child);before.sources.poolInventory={url:r.url,checkedAt:r.checkedAt};before.visit.notes.push(r.note);before.visit.links.push({url:r.url,title:"Børnebassin ved genåbningen i 2019"});
 before.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=actual();applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.divingTower.available,false);assert.equal(a.sections[0].pools.length,2);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T12:52:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
 const n=actual();mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=actual();n.sections[0].amenities.divingTower={available:true,source:{url:r.website,checkedAt:now}};assert.equal(apply("dk",n,n.sections[0],entry,now),true);assert.equal(n.sections[0].amenities.divingTower.available,true);
});
