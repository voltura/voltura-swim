import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySolroed159 as apply,solroed159 as r} from "../scripts/danish-solroed-temperature159.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T13:28:00Z";
function live(){const v=structuredClone(f),s=v.sections[0];s.sources.visit={url:r.website,checkedAt:"2026-12-11T12:23:00Z"};s.visit.links.push({url:r.website+"/nye-takster-pr-01012027",title:"Takster fra 1. januar 2027"});return v;}
test("Solrød temperature belongs to exact existing warm basin, not main or teaching basin",()=>{
 const v=live(),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 before.pools[1].temperature=[33,33];before.pools[1].temperatureSource={url:r.url,checkedAt:r.checkedAt};before.visit.notes.push(r.note);before.visit.links.push({url:r.url,title:"Vandtemperatur ved Svøm for Sjovs babyhold"});
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 for(const [mut,time] of [[v=>{v.name="Wrong";},now],[v=>{v.sections[0].pools[1].name="Other basin";},now],[v=>{v.sections[0].pools[1].temperature=[30,31];},now],[()=>{},"2027-01-02T13:25:00Z"],[()=>{},"2027-06-26T00:00:00Z"]]){
 const n=live();mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);assert.equal(apply("dk",n,n.sections[0],entry,now),false);assert.deepEqual(n,f);
});
