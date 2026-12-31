import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { applyFunenVisitorFilters, funenVisitorFilterSource } from "../scripts/funen-visitor-facts.mjs";
import { hoursFor } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now=new Date("2026-12-31T02:46:00Z");
const base="https://www.kertemindesport.dk/",news=base+"nyhed-1/",pool=base+"portfolio/svoemmehal/";
const load=name=>readFile(new URL("./fixtures/"+name,import.meta.url),"utf8");
const catalogue=async()=>{
  const snapshot=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const f=snapshot.facilities.find(i=>i.id==="dk-munkebo-idraetscenter"),s=f.sections[0];
  const prior=JSON.parse(await load("munkebo-prior-programme-dec31.json"));
  Object.assign(s,{...prior,sources:{...s.sources,...prior.sources}});
  return {...snapshot,facilities:[f]};
};
const pages=async()=>new Map([[base,await load("munkebo-dec31.html")],[news,await load("munknews-dec31.html")],[pool,await load("munkpool-dec31.html")]]);
const response=(url,body,status=200)=>Object.defineProperty(new Response(body,{status,headers:{"content-type":"text/html"}}),"url",{value:url});

test("Munkebo holiday announcement covers December 27 and January 1 while leaving January regular hours unconfirmed",async()=>{
  const seed=await catalogue(),f=seed.facilities[0],s=f.sections[0],before=structuredClone(s);
  const documents=await pages(),fetchImpl=async u=>response(String(u),documents.get(String(u)));
  const {danish:route,url}=nordicRoute("dk",f,now),source={url,checkedAt:now.toISOString()};
  assert.equal(url,news);assert.equal(route.extraUrl,base);
  const first=await route.collect({source,facility:f,section:s,fetchImpl});
  assert.equal(first.hours[0].validTo,"2026-12-20");
  assert.deepEqual(first.hours[0].source,before.hours[0].source);
  const holiday=first.hours.find(h=>h.label==="Offentlig svømning i juleferien");
  const calculate=date=>hoursFor({...s,...first},holiday,date,"dk");
  assert.deepEqual(calculate("2026-12-27"),[{start:420,end:780}]);
  assert.deepEqual(calculate("2026-12-31"),[]);
  assert.deepEqual(calculate("2027-01-01"),[]);
  assert.equal(calculate("2027-01-02"),null);
  assert.deepEqual(first.hoursSupplement,{url:base,checkedAt:source.checkedAt});
  assert.equal(nordicRoute("dk",f,new Date("2027-01-02T03:00:00Z")).filtersOnly,true);
  Object.assign(s,first,{sources:{...s.sources,hours:source,hoursSupplement:first.hoursSupplement}});
  assert.deepEqual(await route.collect({source,facility:f,section:s,fetchImpl}),first);
  await assert.rejects(route.collect({source,facility:f,section:s,fetchImpl:async u=>response(String(u),
    String(u)===news?documents.get(news).replace("31. dec.","30. dec."):documents.get(String(u)))}),/source changed/u);
});

test("Munkebo verified measured second basin and still refreshes the scoped holiday without restamping historical hours",async()=>{
  const seed=await catalogue(),f=seed.facilities[0],s=f.sections[0];
  const documents=await pages(),source={url:pool,checkedAt:now.toISOString()};
  const lanesBefore=structuredClone(s.pools[0].lanesSource),hoursBefore=structuredClone(s.hours);
  applyFunenVisitorFilters(f,s,documents.get(pool),source);
  assert.deepEqual(s.pools[0].lanesSource,lanesBefore);
  assert.deepEqual(s.pools[0].depth,[1.1,3.8]);
  assert.deepEqual(s.pools[1],{name:"Børnebassin",kind:"leisure",length:12.5,width:6,depth:[0.9,0.9],temperature:[33.4,33.4],temperatureSource:source});
  assert.deepEqual(s.hours,hoursBefore);
  assert.equal(funenVisitorFilterSource("dk",f,s),pool);
  assert.throws(()=>applyFunenVisitorFilters(f,s,documents.get(pool).replace("90 centimer","80 centimer"),source),/small basin measurements changed/u);
  const result=await refreshNordicCatalogue(seed,{now,report:()=>{},fetchImpl:async u=>response(String(u),documents.get(String(u))??"",documents.has(String(u))?200:404)});
  const live=result.facilities[0].sections[0];
  assert.deepEqual(live.pools,s.pools);
  assert.equal(live.sources.hours.url,news);
  assert.equal(live.hours[0].validTo,"2026-12-20");
  assert.deepEqual(hoursFor(live,live.hours.find(h=>h.label==="Offentlig svømning i juleferien"),"2027-01-01","dk"),[]);
});
