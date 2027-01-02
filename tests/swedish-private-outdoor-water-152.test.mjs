import test from "node:test";
import assert from "node:assert/strict";
import {refreshSwedishOutdoorWater152,daftoWater152,swedishOutdoorWater152Pages,verifyDaftoWater152} from "../scripts/swedish-private-outdoor-water-152.mjs";
const r=daftoWater152,stamp="2027-01-02T12:30:00Z",today=stamp.slice(0,10);
function fixture(){
 const s={id:r.id,name:r.name,address:r.address,website:r.url,environment:"outdoor",pools:[
  {name:"Äventyrsbassäng med piratskepp",kind:"leisure"},
  {name:"Barnbassäng",kind:"leisure"},
  {name:"Utomhusbassäng",kind:"leisure",length:25.5,width:12.5}
 ]};
 return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[s]};
}
const safe=async()=>undefined;
test("Daftö 2027 approximate pool target is not measured or a child pool guarantee",async()=>{
 const f=fixture(),before=structuredClone(f),s=f.sections[0],p=s.pools[2];
 assert.deepEqual(swedishOutdoorWater152Pages(f,s,today),[{url:r.url,keys:["temperature"],validTo:r.validTo}]);
 await refreshSwedishOutdoorWater152([f],new Map(),assert.fail,safe,stamp,today);
 assert.equal(p.temperatureApproximate,25);assert.deepEqual(p.temperatureSource,{url:r.url,checkedAt:r.checkedAt});
 assert.equal(p.temperature,undefined);assert.equal(p.temperatureMinimum,undefined);
 assert.deepEqual(s.pools.slice(0,2),before.sections[0].pools.slice(0,2));
 await refreshSwedishOutdoorWater152([f],new Map(),assert.fail,safe,"2027-09-06T12:30:00Z","2027-09-06");
 assert.deepEqual(f,before);
 assert.deepEqual(swedishOutdoorWater152Pages(f,s,"2027-09-06"),[]);
});
test("Daftö wrong identity or different pool inventory never receives the target",async()=>{
 for(const mutate of [f=>f.sections[0].address="Other",f=>f.sections[0].pools[2].length=50,f=>f.sections[0].pools.push({name:"New pool"}),f=>f.operator="Other"]){
  const f=fixture();mutate(f);const before=structuredClone(f);
  await refreshSwedishOutdoorWater152([f],new Map(),assert.fail,safe,stamp,today);assert.deepEqual(f,before);
 }
});
test("Daftö independent measured water overrides receipt",async()=>{
 const f=fixture(),s=f.sections[0];s.pools[2].temperature=[26,27];s.pools[2].temperatureSource={url:"https://example.test/independent",checkedAt:stamp};
 const before=structuredClone(f);await refreshSwedishOutdoorWater152([f],new Map(),assert.fail,safe,stamp,today);assert.deepEqual(f,before);
});
test("Daftö changed primary page retires only owned target",async()=>{
 const f=fixture(),s=f.sections[0];await refreshSwedishOutdoorWater152([f],new Map(),assert.fail,safe,stamp,today);
 const checked=structuredClone(s),wrong='<html><head><title>different</title></head><body>Wrong</body></html>';
 assert.equal(verifyDaftoWater152(wrong),false);
 const refresh=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await refreshSwedishOutdoorWater152([f],new Map([[s.id,checked]]),async()=>wrong,refresh,"2027-01-03T12:30:00Z","2027-01-03");
 assert.deepEqual(f,fixture());
});
