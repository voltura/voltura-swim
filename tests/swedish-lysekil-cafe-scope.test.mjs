import test from "node:test";
import assert from "node:assert/strict";
import {collectLysekilCafeScope,lysekilCafeConsultation as r,verifyLysekilCafeOwnerPage} from "../scripts/swedish-lysekil-cafe-scope.mjs";
const now="2027-01-01T20:00:00Z";
const html=p=>"<html><head><title>"+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main><h1>'+p.heading+"</h1><p>"+p.proof+"</p></main></body></html>";
const map=new Map(r.pages.map(p=>[p.url,html(p)]));
const read=async u=>{if(!map.has(u))throw Error("transport");return map.get(u);};
const safe=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
function target(){
 const section={id:r.id,name:r.name,address:r.address,website:r.site,environment:"outdoor",amenities:{sauna:{available:true},cafe:{available:null},relaxArea:{available:true}},
  pools:[{name:"Havsbad"}],hours:[],sources:{facts:{url:r.site,checkedAt:now}},
  visit:{notes:["Annan uppgift"],links:[{title:"Övrig uppgift",url:r.pages[0].url}]}};
 return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[section]};
}
test("exact current Kallbadhusets Vänner identity supports reviewed municipal negative without restamping immutable document",async()=>{
 const {collectVerifiedSwedishFilters}=await import("../scripts/swedish-verified-visitor-filters.mjs");
 const f=target(),s=f.sections[0],x=await collectVerifiedSwedishFilters(f,s,now,read,safe,now.slice(0,10));
 const n=x.sections[0];assert.equal(n.amenities.cafe.available,false);
 assert.deepEqual(n.amenities.cafe.source,{url:r.source,checkedAt:r.checkedAt});
 assert.equal(n.amenities.cafe.validTo,r.validTo);
 assert.match(n.amenities.cafe.guidance,/inte närliggande serveringar/iu);
 assert.deepEqual(n.sources.visit,{url:r.pages[0].url,checkedAt:now});
 assert.ok(n.visit.notes.includes(r.note));assert.ok(n.visit.notes.includes("Annan uppgift"));
 assert.deepEqual(n.pools,s.pools);assert.deepEqual(n.amenities.sauna,s.amenities.sauna);assert.deepEqual(n.amenities.relaxArea,s.amenities.relaxArea);
 for(const p of r.pages){
  assert.equal(verifyLysekilCafeOwnerPage(html(p),p),true);
  assert.equal(verifyLysekilCafeOwnerPage(html({...p,title:"Fel bad"}),p),false);
  assert.equal(verifyLysekilCafeOwnerPage(html({...p,proof:"Fel verksamhet"}),p),false);
 }
 assert.equal(verifyLysekilCafeOwnerPage(html({...r.pages[1],proof:r.pages[1].proof+" Här finns ett café."}),r.pages[1]),false);
 const wrong=structuredClone(f);wrong.sections[0].address="Fel adress";
 assert.deepEqual(await collectLysekilCafeScope(wrong,s,now,()=>assert.fail("wrong identity"),safe),wrong);
});
test("independent true/false proof preserved, changed owner or expired scope removes only source-owned negative",async()=>{
 const f=target(),s=f.sections[0],a=await collectLysekilCafeScope(f,s,now,read,safe);
 for(const available of [true,false]){
  const cafe={available,source:{url:"https://example.test/actual-cafe",checkedAt:now}};
  const prior={...s,amenities:{...s.amenities,cafe}};
  const result=await collectLysekilCafeScope(a,prior,now,read,safe);
  assert.deepEqual(result.sections[0].amenities.cafe,cafe);
  assert.ok(!result.sections[0].visit.notes.includes(r.note));
  const other={...f,sections:[prior]};
  assert.deepEqual(await collectLysekilCafeScope(other,s,now,read,safe),other);
 }
 const recent=await collectLysekilCafeScope(f,a.sections[0],"2027-01-01T21:00:00Z",()=>assert.fail("fresh owner evidence"),safe);
 assert.equal(recent.sections[0].amenities.cafe.source.checkedAt,r.checkedAt);
 assert.equal(recent.sections[0].sources.visit.checkedAt,now);
 const offline=async()=>{throw Error("transport");};
 const b=await collectLysekilCafeScope(a,a.sections[0],"2027-01-03T20:00:00Z",offline,safe);
 assert.deepEqual(b.sections[0].amenities.cafe,a.sections[0].amenities.cafe);
 assert.equal(b.sections[0].sources.visit.checkedAt,now);
 const changed=await collectLysekilCafeScope(b,b.sections[0],"2027-01-03T20:00:00Z",async u=>u===r.site?html({...r.pages[1],proof:r.pages[1].proof+" Här finns ett café."}):read(u),safe);
 assert.deepEqual(changed,f);
 const expired=await collectLysekilCafeScope(a,a.sections[0],"2027-07-01T20:00:00Z",()=>assert.fail("expired"),safe);
 assert.deepEqual(expired,f);
});
