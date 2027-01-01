import assert from "node:assert/strict";
import {test} from "node:test";
import {collectVoteBuildingAccess,verifyArchivedVoteBuilding,verifyCurrentVoteBuilding,voteBuildingRules,voteBuildingSource} from "../scripts/swedish-vote-building-access.mjs";
const now="2027-01-01T16:00:00Z",later="2027-01-02T16:00:00Z";
const byUrl=new Map(voteBuildingRules.flatMap(r=>r.pages.map(p=>[p.url,p])));
const html=(p,change)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main>'+
 (p.headings??p.headingPrefix).map(h=>'<h1>'+h+'</h1>').join("")+'<p>'+(change??p.evidence.join(" "))+'</p></main></body></html>';
const read=async u=>html(byUrl.get(u)),attempt=async(_name,fn)=>{try{return await fn()}catch{return undefined;}};
function f(r){return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[{id:r.id,name:r.name,website:r.site,address:r.address,environment:"indoor",amenities:{gym:{available:true}},pools:[{name:"Bassäng",kind:"lap",length:25}],visit:{notes:["Annan uppgift"],links:[{title:"Besöksregler",url:r.site}]}}]}}
test("only exact archived physical observations and current ordinary entry identity qualify",async()=>{
 assert.equal(voteBuildingRules.length,2);
 for(const r of voteBuildingRules){
  assert.equal(verifyArchivedVoteBuilding(r),true);
  assert.equal(verifyArchivedVoteBuilding({...r,observed:{...r.observed,wheelchair:"Nej"}}),false);
  assert.equal(verifyArchivedVoteBuilding({...r,observed:{...r.observed,address:"Annan gata"}}),false);
  for(const p of r.pages){
   assert.equal(verifyCurrentVoteBuilding(html(p),p),true);
   assert.equal(verifyCurrentVoteBuilding(html(p,"Annan anläggning"),p),false);
   assert.equal(verifyCurrentVoteBuilding(html(p).replace(p.url,"https://example.org/"),p),false);
  }
  const x=f(r),out=await collectVoteBuildingAccess(x,undefined,now,read,attempt),s=out.sections[0];
  assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,voteBuildingSource);
  assert.equal(s.amenities.accessible.source.checkedAt,"2027-01-01T15:47:19.384Z");assert.equal(s.amenities.accessible.validTo,"2027-03-31");
  assert.match(s.amenities.accessible.guidance,/13 september 2026/);assert.match(s.amenities.accessible.guidance,/vatteninträde/);
  assert.deepEqual(s.pools,x.sections[0].pools);assert.deepEqual(s.amenities.gym,x.sections[0].amenities.gym);
  assert.deepEqual(s.visit.notes,["Annan uppgift",r.guidance]);
  assert.ok(s.visit.links.some(l=>l.url===voteBuildingSource));
  for(const p of r.pages)assert.deepEqual(await collectVoteBuildingAccess(x,undefined,now,async u=>u===p.url?html(p,"Annan anläggning"):read(u),attempt),x);
  const wrong=f(r);wrong.sections[0].address="Annan gata";assert.deepEqual(await collectVoteBuildingAccess(wrong,undefined,now,read,attempt),wrong);
 }
});
test("no archive fetch, no timestamp rollover, exact ownership and expiry",async()=>{
 for(const r of voteBuildingRules){
  const x=f(r),calls=[],out=await collectVoteBuildingAccess(x,undefined,now,async u=>{calls.push(u);return read(u)},attempt),s=out.sections[0];
  assert.deepEqual(calls,r.pages.map(p=>p.url));assert.ok(!calls.includes(voteBuildingSource));
  const retained=await collectVoteBuildingAccess(x,s,later,async()=>{throw Error("offline")},attempt);
  assert.deepEqual(retained.sections[0].amenities.accessible,s.amenities.accessible);
  const current=await collectVoteBuildingAccess(out,s,later,read,attempt);assert.deepEqual(current.sections[0].amenities.accessible,s.amenities.accessible);
  const changed=await collectVoteBuildingAccess(out,s,later,async u=>html(byUrl.get(u),"Ändrad entré"),attempt);
  assert.equal(changed.sections[0].amenities.accessible,undefined);assert.deepEqual(changed.sections[0].visit,x.sections[0].visit);
  const expired=await collectVoteBuildingAccess(out,s,"2027-04-01T00:00:00Z",async()=>assert.fail("should not fetch after review"),attempt);
  assert.equal(expired.sections[0].amenities.accessible,undefined);assert.deepEqual(expired.sections[0].visit,x.sections[0].visit);
  const early=await collectVoteBuildingAccess(x,undefined,"2027-01-01T15:00:00Z",read,attempt);assert.deepEqual(early,x);
  const independent=f(r);independent.sections[0].amenities.accessible={available:false,source:{url:r.site,checkedAt:now}};
  assert.deepEqual(await collectVoteBuildingAccess(independent,undefined,later,read,attempt),independent);
  assert.deepEqual(await collectVoteBuildingAccess(x,independent.sections[0],later,read,attempt),x);
 }
});
