import test from "node:test";
import assert from "node:assert/strict";
import { swedishFutureClosures as rows, refreshSwedishFutureClosures, verifySwedishFutureClosure, refreshEmmabodaClosureNote } from "../scripts/swedish-future-closures.mjs";

const stamp="2027-01-01T15:48:00.000Z";
const noop=async()=>{throw Error("offline")};
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const fp=(_html,_url)=>({digest:"changed",text:"changed"});
function fixture(r) {
  const section={id:r.id,name:r.name,address:r.address,website:r.website,environment:"indoor",hours:[{kind:"swim",week:Array(7).fill([{start:600,end:900}])}],sources:{hours:{url:r.website,checkedAt:stamp}},exceptions:[],holidays:[]};
  const sibling={...structuredClone(section),id:"nearby-gym"};
  const venue={id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[section,sibling]};
  return {section,sibling,venue};
}
for(const r of rows)test(r.id+" future closure preserves ordinary timetable and other sections",async()=>{
  const {section,sibling,venue}=fixture(r);
  const old=structuredClone(section),oldSibling=structuredClone(sibling);
  assert.equal(await refreshSwedishFutureClosures([venue],new Map(),noop,safe,stamp,stamp.slice(0,10),fp),true);
  assert.deepEqual(section.closure,{from:r.from,to:r.to,text:r.text,url:r.url});
  assert.deepEqual(section.hours,old.hours);
  assert.deepEqual(section.sources.hours,old.sources.hours);
  assert.deepEqual(section.sources.status,{url:r.url,checkedAt:r.checkedAt});
  assert.deepEqual(sibling,oldSibling);
  await refreshSwedishFutureClosures([venue],new Map(),noop,safe,"2028-01-01T00:00:00Z","2028-01-01",fp);
  assert.deepEqual(section,old);
});
test("contrary independent dated opening or changed venue prevents publication",async()=>{
  const r=rows[0],{section,venue}=fixture(r);
  section.exceptions=[{from:r.from,to:r.to,kind:"swim",intervals:[{start:600,end:900}]}];
  assert.equal(await refreshSwedishFutureClosures([venue],new Map(),noop,safe,stamp,stamp.slice(0,10),fp),false);
  assert.equal(section.closure,undefined);
  section.exceptions=[];
  const prior={...structuredClone(section),closure:{text:"Independently published notice",url:"https://city.example/new"}};
  assert.equal(await refreshSwedishFutureClosures([venue],new Map([[section.id,prior]]),noop,safe,stamp,stamp.slice(0,10),fp),false);
  section.address="Different bath";
  assert.equal(await refreshSwedishFutureClosures([venue],new Map(),noop,safe,stamp,stamp.slice(0,10),fp),false);
  assert.throws(()=>verifySwedishFutureClosure("synthetic",r,fp));
});
test("Emmaboda dated council decision is only a note during matching closure",()=>{
  const section={id:"emmaboda-simhall",name:"Emmaboda bad- och träningscenter",address:"Fritidsvägen",environment:"indoor",website:"https://www.emmaboda.se/uppleva--gora/gora/idrott-och-motion/bad--och-traningscenter/bad.html",
  closure:{text:"Badet tillfälligt stängt.",url:"https://www.emmaboda.se/uppleva--gora/gora/idrott-och-motion/bad--och-traningscenter/oppettider.html"},visit:{notes:["Independent gym guidance"],links:[]}};
  const venue={id:section.id,name:section.name,operator:"Emmaboda kommun",municipalityCode:"0862",sections:[section]};
  const old=structuredClone(section);
  assert.equal(refreshEmmabodaClosureNote([venue],null,null,null,stamp,stamp.slice(0,10)),true);
  assert.deepEqual(section.closure,old.closure);
  assert.equal(section.visit.notes[0],old.visit.notes[0]);
  assert.match(section.visit.notes[1],/återremitterade/u);
  delete section.closure;
  assert.equal(refreshEmmabodaClosureNote([venue],null,null,null,stamp,stamp.slice(0,10)),true);
  assert.deepEqual(section.visit,old.visit);
});
