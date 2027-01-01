import test from "node:test";
import assert from "node:assert/strict";
import {collectExactPublicVisitorFacilityNotes,exactPublicVisitorFacilityNotes,verifyExactPublicVisitorFacilityPage} from "../scripts/swedish-public-visitor-facility-notes.mjs";
const now="2027-01-01T20:00:00Z";
const html=p=>"<html><head><title>"+p.title+"</title>"+(p.canonical?'<link rel="canonical" href="'+p.canonical+'">':"")+"</head><body><main>"+p.headings.map(h=>"<h1>"+h+"</h1>").join("")+p.proof.map(v=>"<p>"+v+"</p>").join("")+"</main></body></html>";
const map=new Map(exactPublicVisitorFacilityNotes.flatMap(r=>r.pages.map(p=>[p.url,html(p)])));
const read=async u=>{if(!map.has(u))throw Error("transport");return map.get(u);};
const safe=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
function target(r){
 const s={id:r.id,name:r.name,address:r.address,website:r.site,environment:r.environment,amenities:{gym:{available:true},cafe:{available:true},hotTub:{available:false}},pools:[{name:"Pool"}],hours:[],sources:{facts:{url:r.site,checkedAt:now}},
  visit:{notes:["Annan uppgift"],links:[{title:"Övrig uppgift",url:r.pages[0].url}]}};
 if(r.requiresClosure)s.closure={text:"Tillfälligt stängt",url:r.closureUrl??r.site,...(r.requiresGymClosure&&{unavailableAmenities:["gym"]})};
 return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[s]};
}
test("exact current public visitor notes retain independent scope, links, status and other facts",async()=>{
 const {collectVerifiedSwedishFilters}=await import("../scripts/swedish-verified-visitor-filters.mjs");
 for(const r of exactPublicVisitorFacilityNotes){
  const f=target(r),s=f.sections[0];
  const result=await collectVerifiedSwedishFilters(f,s,now,read,safe,now.slice(0,10));
  const n=result.sections[0];assert.ok(n.visit.notes.includes(r.note),r.id);assert.ok(n.visit.notes.includes("Annan uppgift"));
  assert.deepEqual(n.sources.visit,{url:r.pages[0].url,checkedAt:now});
  assert.deepEqual(n.amenities,s.amenities);
  assert.deepEqual(n.pools,s.pools);assert.deepEqual(n.hours,s.hours);assert.deepEqual(n.closure,s.closure);
  assert.ok(n.visit.links.some(l=>l.title==="Övrig uppgift"));
  for(const l of r.links)assert.ok(n.visit.links.some(x=>x.url===l.url));
  for(const p of r.pages){
   assert.equal(verifyExactPublicVisitorFacilityPage(html(p),p),true);
   assert.equal(verifyExactPublicVisitorFacilityPage(html({...p,title:"Wrong venue"}),p),false);
   assert.equal(verifyExactPublicVisitorFacilityPage(html({...p,proof:["Wrong article"]}),p),false);
   assert.equal(verifyExactPublicVisitorFacilityPage(html(p).replace("<main>","<main hidden>"),p),false);
  }
  const cloned=structuredClone(f);cloned.sections[0].address="Fel adress";
  assert.deepEqual(await collectExactPublicVisitorFacilityNotes(cloned,s,now,()=>assert.fail("wrong identity"),safe),cloned);
 }
});
test("daily retention keeps timestamp on transport, readable source change/expiry removes only dedicated note",async()=>{
 for(const r of exactPublicVisitorFacilityNotes){
  const f=target(r),s=f.sections[0],a=await collectExactPublicVisitorFacilityNotes(f,s,now,read,safe);
  const recent=await collectExactPublicVisitorFacilityNotes(f,a.sections[0],"2027-01-01T21:00:00Z",()=>assert.fail("fresh source"),safe);
  assert.equal(recent.sections[0].sources.visit.checkedAt,now);
  const offline=async()=>{throw Error("transport");};
  const b=await collectExactPublicVisitorFacilityNotes(a,a.sections[0],"2027-01-03T20:00:00Z",offline,safe);
  assert.equal(b.sections[0].sources.visit.checkedAt,now);
  assert.ok(b.sections[0].visit.notes.includes(r.note));
  const changed=await collectExactPublicVisitorFacilityNotes(b,b.sections[0],"2027-01-03T20:00:00Z",async u=>u===r.pages[1].url?html({...r.pages[1],proof:["Wrong article"]}):read(u),safe);
  assert.deepEqual(changed,f);
  const expired=await collectExactPublicVisitorFacilityNotes(a,a.sections[0],"2027-07-01T20:00:00Z",()=>assert.fail("expired"),safe);
  assert.deepEqual(expired,f);
  if(r.requiresClosure){const open=structuredClone(a);delete open.sections[0].closure;
   const out=await collectExactPublicVisitorFacilityNotes(open,a.sections[0],now,()=>assert.fail("expired closure"),safe);
   assert.ok(!out.sections[0].visit.notes.includes(r.note));assert.equal(out.sections[0].closure,undefined);
  }
 }
});
