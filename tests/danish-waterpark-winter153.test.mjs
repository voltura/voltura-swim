import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {waterparkWinter153,danishWaterparkWinter153Route as route,verifyWaterparkWinter153 as verify} from "../scripts/danish-waterpark-winter153.mjs";
import {availability} from "../src/availability.ts";
const now=new Date("2027-01-02T10:46:00Z");
function draft(r){const f=structuredClone(seed.facilities.find(f=>f.id===r.id));return {f,s:f.sections[0]};}
test("exact current waterpark closures use status-only route without creating ordinary or future hours",()=>{
 for(const r of waterparkWinter153){const {f,s}=draft(r),a=route(f,now);assert.equal(a.statusOnly,true);assert.equal(a.matches(f,s),true);assert.equal(a.through,r.through);assert.equal(s.hours.length,0);
 s.closure=structuredClone(r.closure);s.sources.status={url:r.url,checkedAt:now.toISOString()};assert.equal(a.matches(f,s),true);assert.equal(availability(f,now,true).kind,"closed");assert.equal(s.hours.length,0);
 const next=new Date(Date.parse(r.through+"T23:59:59Z")+1000);assert.equal(route(f,next),undefined);
 assert.equal(availability(f,next,true).kind,"unconfirmed");
 assert.equal(route(f,new Date("2027-01-01T10:46:00Z")),undefined);
 }
});
test("preserves independently changed closure, standing hours, venue and source identity",()=>{
 for(const r of waterparkWinter153){let {f,s}=draft(r),a=route(f,now);s.name+=" different";assert.equal(a.matches(f,s),false);({f,s}=draft(r));s.hours.push({kind:"swim"});assert.equal(a.matches(f,s),false);({f,s}=draft(r));s.closure={...r.closure,to:"2027-12-31"};assert.equal(a.matches(f,s),false);({f,s}=draft(r));s.sources.hours.checkedAt="2027-01-01T10:00:00Z";assert.equal(a.matches(f,s),false);}
});
test("all exact published closure receipts require both reviewed digest and current closure proof",()=>{
 for(const r of waterparkWinter153)for(const p of r.pages){assert.doesNotThrow(()=>verify(p,{digest:p.digest,text:p.proof}));assert.throws(()=>verify(p,{digest:"changed",text:p.proof}));assert.throws(()=>verify(p,{digest:p.digest,text:"different"}));}
});
