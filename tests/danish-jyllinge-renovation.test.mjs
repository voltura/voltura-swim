import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {readFileSync} from "node:fs";
import {danishJyllingeRenovationRoute,jyllingeClosureEvidence,jyllingeRenovationClosure} from "../scripts/danish-jyllinge-renovation.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const id="dk-jyllinge-svoemmehal",url=jyllingeRenovationClosure.url,at="2027-01-01T02:55:00.000Z";
const target=c=>structuredClone(c.facilities.find(f=>f.id===id));
const source={url,checkedAt:at};
const page={
 title:"Åbningstider Jyllingehallerne – Jyllingehallerne- sport, svømning og kultur i Jyllinge",
 canonical:url,headings:["Åbningstider Jyllingehallerne"],digest:"7afc84131805df95b8379fbeee304a80b58ad3a1c819b247ee4ce1a9b4bbb06c",
 text:"Svømmehallen ER MIDLERTIDIGT LUKKET PÅ GRUND AF RENOVERING; ÅBNER EFTER PLANEN I SOMMEREN 2027",
};
test("Jyllinge renews only the already verified closure, never a speculative opening or an unrelated venue",()=>{
 const f=target(seed),s=f.sections[0],route=danishJyllingeRenovationRoute(f,new Date(at));
 assert.ok(route.matches(f,s));
 assert.equal(danishJyllingeRenovationRoute(f,new Date("2027-06-01T00:00:00Z")),undefined);
 assert.ok(!route.matches({...f,municipalityCode:"999"},s));
 assert.ok(!route.matches(f,{...s,address:"independent address"}));
 const parsed=jyllingeClosureEvidence(page,source,id);
 assert.deepEqual(parsed,{hours:[],closure:jyllingeRenovationClosure});
 assert.equal(parsed.closure.to,undefined);
 assert.throws(()=>jyllingeClosureEvidence({...page,text:"Svømmehallen er åben"},source,id));
 assert.throws(()=>jyllingeClosureEvidence({...page,digest:"changed"},source,id));
 assert.throws(()=>jyllingeClosureEvidence(page,source,"different venue"));
 assert.throws(()=>jyllingeClosureEvidence(page,{...source,checkedAt:"2026-12-31T23:00:00Z"},id));
 s.sources.status=source;assert.ok(route.matches(f,s));
 s.closure={...s.closure,text:"independent closure"};assert.ok(!route.matches(f,s));
});
if(process.env.VOLTURA_DENMARK_SNAPSHOT)test("Actual Jyllinge closure is stale but exact and eligible for status verification",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_DENMARK_SNAPSHOT,"utf8")),f=target(c),s=f.sections[0];
 const route=danishJyllingeRenovationRoute(f,new Date(at));assert.ok(route.matches(f,s));
 assert.deepEqual(s.closure,jyllingeRenovationClosure);assert.ok(Date.parse(s.sources.status.checkedAt)<Date.parse(at)-3*3600000);
});
if(process.env.VOLTURA_LIVE_DENMARK)test("Live Jyllinge source still confirms ongoing renovation without a precise reopening date",async()=>{
 const f=target(seed),route=danishJyllingeRenovationRoute(f,new Date(at));
 const html=await fetchNordicSource(url,{retries:0});assert.deepEqual(route.parse(html,source,id),{hours:[],closure:jyllingeRenovationClosure});
});

if(process.env.VOLTURA_LIVE_DENMARK)test("Actual publication refreshes only the known Jyllinge closure status and a changed page cannot restamp it",async()=>{
 const c=process.env.VOLTURA_DENMARK_SNAPSHOT?JSON.parse(readFileSync(process.env.VOLTURA_DENMARK_SNAPSHOT,"utf8")):seed;
 const snapshot={...c,facilities:[target(c)],cardThumbnails:undefined};
 const html=await fetchNordicSource(url,{retries:0});
 const run=(data,input,when)=>refreshNordicCatalogue(data,{now:new Date(when),reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("only reviewed page");},
   fetchImpl:async address=>{
     if(String(address)!==url)throw Error("unrelated");
     return Object.defineProperty(new Response(input,{headers:{"content-type":"text/html"}}),"url",{value:url});
   }});
 const result=await run(snapshot,html,at),s=result.facilities[0].sections[0],prior=snapshot.facilities[0].sections[0];
 assert.deepEqual(s.closure,prior.closure);assert.deepEqual(s.sources.status,source);assert.deepEqual(s.sources.hours,prior.sources.hours);
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.pools,prior.pools);
 const changed=await run(result,html.replace("ÅBNER EFTER PLANEN I SOMMEREN 2027","ÅBNER I MORGEN"),"2027-01-01T04:55:00Z");
 assert.deepEqual(changed.facilities[0].sections[0].sources.status,s.sources.status);
 assert.deepEqual(changed.facilities[0].sections[0].closure,s.closure);
});
