import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyPolarCurrent,polarHoursUrl,polarApiUrl,fetchPolarPublicContent} from "../scripts/norwegian-polarbadet-current.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import facility from "./fixtures/polar-current-2026-12-31/facility.json" with {type:"json"};
import content from "./fixtures/polar-current-2026-12-31/content.json" with {type:"json"};
const html=read(new URL("./fixtures/polar-current-2026-12-31/hours.html",import.meta.url),"utf8"),
  source={url:polarHoursUrl,checkedAt:"2026-12-31T04:10:00Z"};
test("Polarbadet's actual public date selector and JSON restore January swim times, not building closing",()=>{
  const f=structuredClone(facility),s=f.sections[0];
  assert.equal(applyPolarCurrent(html,content,f,source),true);
  const [holiday,holidayGate,regular,gate]=s.hours;
  assert.equal(holiday.validTo,"2027-01-01");assert.equal(regular.validFrom,"2027-01-02");assert.equal(regular.source.url,polarApiUrl);
  assert.deepEqual(regular.week[5],[{start:660,end:990}]);
  assert.deepEqual(regular.week[3],[{start:570,end:1110},{start:1140,end:1290,restricted:true,note:"Voksenbad 18+."}]);
  assert.deepEqual(regular.week[4],[{start:405,end:540,note:"Morgenbad."},{start:930,end:1170}]);
  assert.deepEqual(gate.week,Array(7).fill(null));assert.deepEqual(holidayGate.week,Array(7).fill(null));
  assert.deepEqual(s.exceptions.find(e=>e.from==="2026-12-31"&&e.kind==="swim").intervals,[]);
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  const tomorrow={...content,asOf:"2027-01-02"},later={...source,checkedAt:"2027-01-02T05:10:00Z"};
  assert.equal(applyPolarCurrent(html,tomorrow,f,later),true);
  const changed=structuredClone(tomorrow);changed.timetable.current.week.pool[1][0].end="14:00";
  assert.throws(()=>applyPolarCurrent(html,changed,f,later),/changed/u);
  assert.throws(()=>applyPolarCurrent(html,{...tomorrow,notices:[{title:"Closed"}]},f,later),/changed/u);
  assert.throws(()=>applyPolarCurrent(html,{...tomorrow,asOf:"2027-01-01"},f,later),/changed/u);
  assert.throws(()=>applyPolarCurrent(html.replace("2mml6e0nnyzi0.js","new.js"),tomorrow,f,later),/changed/u);
  s.exceptions.push({from:"2027-01-05",to:"2027-01-05",intervals:[]});assert.equal(applyPolarCurrent(html,tomorrow,f,{...later,checkedAt:"2027-01-02T05:40:00Z"}),false);
});
test("Polarbadet collector fetches exact public GET documents and preserves last-good on API error",async()=>{
  const f=structuredClone(facility);
  const seed={version:1,market:"no",generatedAt:f.sections[0].sources.hours.checkedAt,directories:[],facilities:[f]};
  const seen=[];
  const fetcher=async url=>{
    seen.push(url);
    if(url===polarHoursUrl)return new Response(html,{headers:{"content-type":"text/html"}});
    if(url===polarApiUrl)return new Response(JSON.stringify(content),{headers:{"content-type":"application/json"}});
    return new Response("No evidence",{status:404});
  };
  const result=await refreshNordicCatalogue(seed,{now:new Date(source.checkedAt),fetchImpl:fetcher,report(){}});
  assert.equal(result.facilities[0].sections[0].sources.hours.url,polarHoursUrl);
  assert.equal(seen.filter(x=>x===polarApiUrl).length,1);
  const later=new Date("2026-12-31T04:40:00Z");
  const failed=await refreshNordicCatalogue(result,{now:later,fetchImpl:async url=>url===polarApiUrl?new Response("unavailable",{status:404}):fetcher(url),report(){}});
  assert.deepEqual(failed.facilities[0].sections[0].hours,result.facilities[0].sections[0].hours);
  await assert.rejects(fetchPolarPublicContent(async()=>new Response("<html/>",{headers:{"content-type":"text/html"}})),/API response changed/u);
});
