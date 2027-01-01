import assert from "node:assert/strict";
import test from "node:test";
import {collectSpaRefreshmentScope,spaRefreshmentRules,verifySpaRefreshmentPage} from "../scripts/swedish-spa-refreshment-scope.mjs";
const now="2027-01-01T17:00:00Z";
const esc=s=>s.replace(/&/gu,"&amp;").replace(/</gu,"&lt;").replace(/>/gu,"&gt;");
const html=(p,lines=p.evidence)=>"<html><head><title>"+esc(p.title)+"</title><link rel='canonical' href='"+p.url+"'></head><body><main>"+p.headings.map(x=>"<h1>"+esc(x)+"</h1>").join("")+lines.map(x=>"<p>"+esc(x)+"</p>").join("")+"</main></body></html>";
const map=new Map(spaRefreshmentRules.flatMap(r=>r.pages.map(p=>[p.url,html(p)])));
const fetch=async u=>map.get(u),attempt=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
function target(r){
 const s={id:r.id,name:r.name,website:r.site,address:r.address,environment:r.environment,amenities:{cafe:{available:true,source:{url:r.pages[0].url,checkedAt:now}},relaxArea:{available:true}},visit:{notes:["Annan uppgift"],links:[{title:"Övrigt",url:r.pages[0].url}]}};
 return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[s]};
}
test("exact refreshments and booked restaurant scopes cannot create ordinary café; other data unchanged",async()=>{
 for(const r of spaRefreshmentRules){
  const f=target(r),s=f.sections[0],a=await collectSpaRefreshmentScope(f,s,now,fetch,attempt);
  assert.deepEqual(a.sections[0].amenities.cafe,{available:null});
  assert.deepEqual(a.sections[0].amenities.relaxArea,s.amenities.relaxArea);
  for(const n of r.notes)assert.ok(a.sections[0].visit.notes.includes(n));
  assert.ok(a.sections[0].visit.notes.includes("Annan uppgift"));
  assert.ok(a.sections[0].visit.links.some(x=>x.title==="Övrigt"));
  for(const p of r.pages){
   assert.equal(verifySpaRefreshmentPage(html(p),p),true);
   assert.equal(verifySpaRefreshmentPage(html(p,[]),p),false);
   assert.equal(verifySpaRefreshmentPage(html({...p,url:"https://example.com/"}),p),false);
  }
  const wrong={...f,sections:[{...s,address:"Fel adress"}]};
  assert.deepEqual(await collectSpaRefreshmentScope(wrong,s,now,()=>assert.fail("wrong identity"),attempt),wrong);
 }
});
test("independent true/false proof survives, source change removes only own notes, transport does not reassert old false café",async()=>{
 for(const r of spaRefreshmentRules){
  const f=target(r),s=f.sections[0],a=await collectSpaRefreshmentScope(f,s,now,fetch,attempt);
  for(const available of [true,false]){
   const independent={...s,amenities:{...s.amenities,cafe:{available,source:{url:"https://example.com/actual-cafe",checkedAt:now}}}};
   const keep=await collectSpaRefreshmentScope(f,independent,now,()=>assert.fail("independent proof"),attempt);
   assert.deepEqual(keep.sections[0].amenities.cafe,independent.amenities.cafe);
   const other={...f,sections:[independent]};
   assert.deepEqual(await collectSpaRefreshmentScope(other,s,now,()=>assert.fail("current independent proof"),attempt),other);
  }
  const changed=await collectSpaRefreshmentScope(a,a.sections[0],now,async u=>u===r.pages[1].url?html(r.pages[1],[]):fetch(u),attempt);
  assert.ok(!changed.sections[0].visit.notes.includes(r.notes[1]));
  assert.ok(changed.sections[0].visit.notes.includes(r.notes[0]));
  assert.ok(changed.sections[0].visit.notes.includes("Annan uppgift"));
  const transport=await collectSpaRefreshmentScope(f,s,now,async()=>{throw Error("transport")},attempt);
  assert.deepEqual(transport.sections[0].amenities.cafe,{available:null});
  assert.equal(transport.sections[0].visit.notes.length,1);
 }
});

test("Smygehus exact registered café source is retired during Swedish visitor filter stage, preserving bar and restaurant guidance",async()=>{
 const {collectVerifiedSwedishFilters}=await import("../scripts/swedish-verified-visitor-filters.mjs");
 const r=spaRefreshmentRules.find(x=>x.id==="smygehus-havsbad-spa"),f=target(r);
 const out=await collectVerifiedSwedishFilters(f,f.sections[0],now,async u=>{
  if(!map.has(u))throw Error("unrelated fixture");
  return map.get(u);
 },attempt);
 assert.deepEqual(out.sections[0].amenities.cafe,{available:null});
 assert.ok(out.sections[0].visit.notes.includes(r.notes[0]));
 assert.ok(out.sections[0].visit.notes.includes(r.notes[1]));
 assert.deepEqual(out.sections[0].amenities.relaxArea,f.sections[0].amenities.relaxArea);
});
