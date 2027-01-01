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

test("real registered collection order does not resurrect the three retired snack or bar cafe rules",async()=>{
 const {readFileSync}=await import("node:fs");
 const {refreshSpaAmenities}=await import("../scripts/visitor-amenities.mjs");
 const {collectVerifiedSwedishFilters}=await import("../scripts/swedish-verified-visitor-filters.mjs");
 const venues=JSON.parse(readFileSync(new URL("../data/registered-venues.json",import.meta.url),"utf8"));
 for(const r of spaRefreshmentRules.filter(x=>x.id!=="gyllene-hornet-pool")){
  const venue=venues.find(x=>x.id===r.id),f=target(r),old={...f.sections[0],sources:{facts:{checkedAt:now}},amenities:{...f.sections[0].amenities,sauna:{available:true},gym:{available:true}}};
  if(r.id!=="smygehus-havsbad-spa")old.amenities.sauna={available:true,source:{url:r.pages[0].url,checkedAt:now}};
  if(r.id==="haga-slott-spa")old.amenities.relaxArea={available:true,source:{url:r.pages[0].url,checkedAt:now}};
  f.sections=[old];
  const early=await collectVerifiedSwedishFilters(f,old,now,fetch,attempt);
  assert.deepEqual(early.sections[0].amenities.cafe,{available:null});
  const read=async u=>{if(u==="https://hagaslott.se/spa/")return html(r.pages[0],[...r.pages[0].evidence,"torr- och ångbastu"]);if(map.has(u))return map.get(u);throw Error("unrelated transport");};
  const late=await refreshSpaAmenities(early.sections[0],old,venue,read,attempt,now);
  assert.deepEqual(late.cafe,{available:null},r.id);
  assert.deepEqual(late.sauna,old.amenities.sauna);
  assert.deepEqual(late.gym,old.amenities.gym);
  assert.deepEqual(late.relaxArea,old.amenities.relaxArea);
  assert.ok(early.sections[0].visit.notes.includes(r.notes[0]));
  const lateTransport=await refreshSpaAmenities(early.sections[0],old,venue,async()=>{throw Error("transport");},attempt,now);
  assert.deepEqual(lateTransport.cafe,{available:null});
  const directLate=await refreshSpaAmenities(old,old,venue,read,attempt,now);
  assert.deepEqual(directLate.cafe,{available:null});
  for(const available of [true,false]){
   const independent={available,source:{url:"https://example.com/independent-cafe",checkedAt:now}};
   const prior={...old,amenities:{...old.amenities,cafe:independent}};
   const current={...early.sections[0],amenities:{...early.sections[0].amenities,cafe:independent}};
   assert.deepEqual((await refreshSpaAmenities(current,old,venue,read,attempt,now)).cafe,independent);
   assert.deepEqual((await refreshSpaAmenities(early.sections[0],prior,venue,read,attempt,now)).cafe,independent);
  }
  const incorrect={...early.sections[0],address:"Fel adress"};
  const legacy=await refreshSpaAmenities(incorrect,old,venue,read,attempt,now);
  assert.equal(legacy.cafe.available,true,"wrong address may not retire the configured rule");
  const revised={...venue,spaAmenityPages:venue.spaAmenityPages.map(p=>p.url===r.pages[0].url?{...p,evidence:{...p.evidence,cafe:"^Här finns ett ordinarie café[.]$"},selector:undefined}:p)};
  const revisedRead=async u=>u===r.pages[0].url?html(r.pages[0],["Här finns ett ordinarie café."]):read(u);
  assert.equal((await refreshSpaAmenities(early.sections[0],old,revised,revisedRead,attempt,now)).cafe.available,true,"new independently explicit café proof is not retired");
 }
});

test("Gyllene Hornet legacy reviewed pool-bar rule cannot resurrect café late in the registered collection",async()=>{
 const {readFileSync}=await import("node:fs");
 const {refreshSpaAmenities}=await import("../scripts/visitor-amenities.mjs");
 const {collectVerifiedSwedishFilters}=await import("../scripts/swedish-verified-visitor-filters.mjs");
 const r=spaRefreshmentRules.find(x=>x.id==="gyllene-hornet-pool"),f=target(r),s=f.sections[0];
 const venue=JSON.parse(readFileSync(new URL("../data/registered-venues.json",import.meta.url),"utf8")).find(x=>x.id===r.id);
 // Include the legacy rule's exact public heading and same selected poolbar
 // paragraph as the native source, in addition to the current identity proof.
 const read=async u=>{
  if(u===r.pages[0].url)return html(r.pages[0]).replace("<p>Poolbaren","<h2>Stor inomhuspool på Gyllene Hornet</h2><p>Poolbaren");
  if(map.has(u))return map.get(u);
  throw Error("unrelated transport");
 };
 s.sources={facts:{checkedAt:now}};
 s.amenities.sauna={available:true};
 s.amenities.gym={available:true};
 s.pools=[{name:"Inomhuspoolen",kind:"lap",length:20}];
 const legacyNote="Vid utvalda tillfällen serverar poolbaren dryck och enklare tilltugg.";
 const early=await collectVerifiedSwedishFilters(f,s,now,read,attempt,now.slice(0,10));
 assert.deepEqual(early.sections[0].amenities.cafe,{available:null});
 assert.ok(early.sections[0].visit.notes.includes(legacyNote));
 for(const note of r.notes)assert.ok(early.sections[0].visit.notes.includes(note));
 assert.deepEqual(early.sections[0].pools,s.pools);
 const late=await refreshSpaAmenities(early.sections[0],s,venue,read,attempt,now);
 assert.deepEqual(late,{...s.amenities,cafe:{available:null}});
 const offline=(await collectVerifiedSwedishFilters(early,early.sections[0],now,async()=>{throw Error("transport");},attempt,now.slice(0,10))).sections[0];
 assert.deepEqual(offline.amenities.cafe,{available:null});
 assert.ok(offline.visit.notes.includes(legacyNote));
 for(const available of [true,false]){
  const cafe={available,source:{url:"https://example.test/actual-cafe",checkedAt:now}};
  const prior={...s,amenities:{...s.amenities,cafe}};
  const current={...f,sections:[prior]};
  const a=await collectVerifiedSwedishFilters(current,prior,now,read,attempt,now.slice(0,10));
  assert.deepEqual(a.sections[0].amenities.cafe,cafe);
  const b=await collectVerifiedSwedishFilters(f,prior,now,read,attempt,now.slice(0,10));
  assert.deepEqual(b.sections[0].amenities.cafe,cafe);
  assert.deepEqual((await refreshSpaAmenities(b.sections[0],prior,venue,read,attempt,now)).cafe,cafe);
 }
});
