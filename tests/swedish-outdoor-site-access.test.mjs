import assert from "node:assert/strict";
import test from "node:test";
import {collectOutdoorSiteAccess,outdoorSiteRules,verifyOutdoorSitePage} from "../scripts/swedish-outdoor-site-access.mjs";
const now="2027-01-01T17:41:00Z";
const esc=s=>s.replace(/&/gu,"&amp;").replace(/</gu,"&lt;").replace(/>/gu,"&gt;");
const html=(p,lines=p.evidence,canonical=p.canonical??p.url)=>"<html><head><title>"+esc(p.title)+"</title>"+(canonical?"<link rel='canonical' href='"+canonical+"'>":"")+"</head><body><main>"+p.headings.map(x=>"<h1>"+esc(x)+"</h1>").join("")+(p.scope?"<p>"+esc(p.scope.start)+"</p>":"")+lines.map(x=>"<p>"+esc(x)+"</p>").join("")+(p.scope?"<p>"+esc(p.scope.end)+"</p>":"")+"</main></body></html>";
const map=new Map(outdoorSiteRules.flatMap(r=>r.pages.map(p=>[p.url,html(p)]))),fetch=async u=>map.get(u),attempt=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
function target(r,grouped=false){
 const s={id:r.id,name:r.name,website:r.site,environment:r.environment??"outdoor",address:r.address,amenities:{sauna:{available:true},cafe:{available:true}},visit:{notes:["Annan uppgift"],links:[{title:"Övrig info",url:r.site}]}};
 const f={id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[s]};
 if(grouped&&r.companion){const c=r.companion;return {...f,sections:[s,{id:c.id,name:c.name,website:c.site,address:r.address,environment:c.environment,amenities:{gym:{available:true}}}]};}
 if(grouped&&r.parent){const p=r.parent;return {...f,id:p.id,name:p.name,sections:[{id:p.id,name:p.name,website:p.site,address:r.address,environment:"indoor",amenities:{gym:{available:true},accessible:{available:true}}},s]};}
 return f;
}
test("exact public gym, outdoor rest deck and entry accessibility rules preserve all other fields and accept only exact single/paired targets",async()=>{
 for(const r of outdoorSiteRules){
  assert.ok(r.guidance.length<=500,"Catalogue amenity guidance limit");
  for(const grouped of [false,true]){
   const f=target(r,grouped),i=f.sections.findIndex(s=>s.id===r.id),s=f.sections[i],a=await collectOutdoorSiteAccess(f,s,now,fetch,attempt);
   assert.deepEqual(a.sections[i].amenities[r.field],{available:true,source:{url:r.source,checkedAt:now},validTo:"2027-06-30",guidance:r.guidance});
   assert.deepEqual(a.sections[i].amenities.sauna,s.amenities.sauna);
   assert.deepEqual(a.sections[i].amenities.cafe,s.amenities.cafe);
   assert.ok(a.sections[i].visit.notes.includes("Annan uppgift"));
   assert.ok(a.sections[i].visit.notes.includes(r.guidance));
   if(i===1)assert.deepEqual(a.sections[0],f.sections[0]);
   if(grouped&&r.companion){assert.deepEqual(a.sections[1],f.sections[1]);const wrongCompanion={...f,sections:[s,{...f.sections[1],website:"https://example.com/"}]};assert.deepEqual(await collectOutdoorSiteAccess(wrongCompanion,s,now,()=>assert.fail("wrong companion"),attempt),wrongCompanion);}
   const wrong={...f,sections:f.sections.map((x,j)=>j===i?{...x,address:"Fel adress"}:x)};
   assert.deepEqual(await collectOutdoorSiteAccess(wrong,s,now,()=>assert.fail("wrong identity"),attempt),wrong);
  }
  for(const p of r.pages){
   assert.equal(verifyOutdoorSitePage(html(p),p),true);
   assert.equal(verifyOutdoorSitePage(html(p,[]),p),false);
   assert.equal(verifyOutdoorSitePage(html(p,p.evidence,"https://example.com/"),p),false);
   if(r.field==="relaxArea"&&/soldäck|solterrass|soltrappa/iu.test(p.evidence.join(" ")))assert.equal(verifyOutdoorSitePage(html(p,[...p.evidence,"Soldäcket är permanent stängt."]),p),false);
   if(p.scope){
    assert.equal(verifyOutdoorSitePage(html({...p,scope:undefined}),p),false);
    assert.equal(verifyOutdoorSitePage(html(p,[]).replace("</main>",p.evidence.map(x=>"<p>"+esc(x)+"</p>").join("")+"</main>"),p),false);
   }
  }
 }
});
test("owned observations cache original timestamps, reject changed scope, preserve independent evidence and expire",async()=>{
 for(const r of outdoorSiteRules){
  const f=target(r),s=f.sections[0],a=await collectOutdoorSiteAccess(f,s,now,fetch,attempt),prior=a.sections[0],later="2027-01-02T18:00:00Z";
  const recent=await collectOutdoorSiteAccess(f,prior,"2027-01-01T18:00:00Z",()=>assert.fail("cache"),attempt);
  assert.equal(recent.sections[0].amenities[r.field].source.checkedAt,now);
  const mismatch=await collectOutdoorSiteAccess(a,prior,later,async u=>u===r.pages[0].url?html(r.pages[0],[]):fetch(u),attempt);
  assert.equal(mismatch.sections[0].amenities[r.field].available,null);
  assert.ok(!mismatch.sections[0].visit.notes.includes(r.guidance));
  assert.ok(mismatch.sections[0].visit.notes.includes("Annan uppgift"));
  const transport=await collectOutdoorSiteAccess(f,prior,later,async()=>{throw Error("transport")},attempt);
  assert.equal(transport.sections[0].amenities[r.field].source.checkedAt,now);
  const expired=await collectOutdoorSiteAccess(a,prior,"2027-07-01T00:00:00Z",()=>assert.fail("expired"),attempt);
  assert.equal(expired.sections[0].amenities[r.field].available,null);
  for(const available of [true,false,null]){
   const independent={...s,amenities:{...s.amenities,[r.field]:{available,source:{url:"https://example.com/independent-scope",checkedAt:now}}}};
   const keep=await collectOutdoorSiteAccess(f,independent,now,()=>assert.fail("independent"),attempt);
   assert.deepEqual(keep.sections[0].amenities[r.field],independent.amenities[r.field]);
  }
 }
});
