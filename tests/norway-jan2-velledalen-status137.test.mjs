import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyVelledalenStatus137,velledalenClosure137,velledalenStatusEvidence137,velledalenStatusRoute137,parseVelledalenStatus137} from "../scripts/norwegian-velledalen-status137.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const id="no-velledalen-symjehall",at="2027-01-02T07:00:00Z",url=velledalenClosure137.url;
const origin=seed.facilities.find(f=>f.id===id),entry={facility:origin,section:origin.sections[0]};
const fixture=()=>structuredClone(origin),source={url,checkedAt:at};
const observed="2027-01-02T03:38:37.018Z";
const evidence={title:"Velledalen Symjehall. Hovedside.",digest:"520686363cdcbadbdced82924fe97c9a3ccd7a1c9f9dc1588629206c3445ef56",
 text:"I høve opning nyttår 2027: Symjehallen har for tida tekniske problem og vil halde stengd inntil dette er fiksa. Vi kjem tilbake når vi veit meir."};
test("temporary observed technical closure never invents start, reopening or ordinary hours",()=>{
 const f=fixture(),s=f.sections[0],before=structuredClone(s);
 assert.equal(applyVelledalenStatus137("no",f,s,entry,at),true);
 assert.deepEqual(s.closure,velledalenClosure137);assert.equal(s.closure.to,undefined);assert.equal(s.sources.status.checkedAt,observed);
 assert.deepEqual({...s,closure:undefined,sources:before.sources},{...before,closure:undefined});
 assert.equal(applyVelledalenStatus137("no",f,s,entry,at),false);
 for(const variant of ["wrong","later","hours","early","expired"]){
  const f=fixture(),s=f.sections[0];let t=at;
  if(variant==="wrong")s.location=[0,0];
  if(variant==="later")s.sources.status={url:"https://example.org/",checkedAt:at};
  if(variant==="hours")s.sources.hours.checkedAt=at;
  if(variant==="early")t="2027-01-02T03:00:00Z";
  if(variant==="expired")t="2027-02-01T10:00:00Z";
  const before=structuredClone(s);assert.equal(applyVelledalenStatus137("no",f,s,entry,t),false,variant);assert.deepEqual(s,before);
 }
});
test("status-only route requires exact observed source, rejects stale, changed and independent opening",()=>{
 const f=fixture(),s=f.sections[0],route=velledalenStatusRoute137(f,new Date(at));assert.equal(route.statusOnly,true);assert.equal(route.matches(f,s),true);
 assert.deepEqual(velledalenStatusEvidence137(evidence,source,id),{hours:[],closure:velledalenClosure137});
 assert.throws(()=>velledalenStatusEvidence137({...evidence,digest:"changed"},source,id));
 assert.throws(()=>velledalenStatusEvidence137({...evidence,text:"Ope"},source,id));
 assert.throws(()=>parseVelledalenStatus137("<title>Velledalen Symjehall. Hovedside.</title><p>Ope</p>",source,id));
 assert.equal(velledalenStatusRoute137(f,new Date("2027-01-02T03:00:00Z")),undefined);
 applyVelledalenStatus137("no",f,s,entry,at);assert.equal(route.matches(f,s),true);
 s.sources.status={url:"https://example.org/",checkedAt:at};assert.equal(route.matches(f,s),false);
});
test("whole catalogue static review retains prior programme unknown and exact status receipt",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(f=>f.id===id).sections[0];assert.deepEqual(s.closure,velledalenClosure137);assert.deepEqual(s.hours,[]);assert.equal(s.sources.hours.checkedAt,"");assert.equal(s.sources.status.checkedAt,observed);assert.equal(s.amenities.babysim.available,true);
});
