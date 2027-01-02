import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySlagelse159 as apply,slagelse159 as records} from "../scripts/danish-slagelse-inventory159.mjs";
const now="2027-01-02T13:25:00Z";
for(const r of records)test(r.sectionId+" preserves main and restricted warm temperature, restores exact separate basins",()=>{
 const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0];
 s.pools=[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:{url:"https://svomning.dk/haller/haller_info.php?id="+(r.sectionId.includes("korsoer")?69:87),checkedAt:"2026-12-31T02:15:00Z"}}];
 if(r.sectionId.includes("slagelse"))s.pools.push({name:"Varmtvandsbassin (Aqua-baby, tilmeldt babysvømning)",kind:"teaching",restricted:true,temperature:[33,34],temperatureSource:{url:"https://www.aqua-baby.dk/slagelse",checkedAt:"2027-01-01T12:15:41.814Z"}});
 const before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 const src={url:r.corroborating.url,checkedAt:r.corroborating.checkedAt};before.pools.push(...r.additions);before.sources.poolInventory=src;before.visit.notes.push(r.note);before.visit.links.push({...src,title:"Svømmehallens bassiner"});delete before.visit.links.at(-1).checkedAt;
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 for(const [mut,time] of [[v=>{v.name="Wrong";},now],[v=>{v.sections[0].pools[0].name="Other basin";},now],[v=>{v.sections[0].sources.poolInventory={url:r.url,checkedAt:now};},now],[()=>{},"2027-01-02T13:20:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
 const n=structuredClone(v);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
});
