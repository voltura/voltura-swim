import test from "node:test";
import assert from "node:assert/strict";
import { fetchSourceResponse, withFinnishHolidayClubCooldown, isTransientSourceError, sourceChecks } from "../scripts/source-response.mjs";
import { refreshNordicBatch } from "../scripts/nordic-source-resilience.mjs";

const origin="https://www.holidayclubresorts.com";
const timeout = () => new TypeError("fetch failed",{cause:{code:"UND_ERR_CONNECT_TIMEOUT"}});
const refused = e => e.name==="SourceOriginCooldown" && isTransientSourceError(e);

test("only distinct Holiday Club transport failures defer actual requests and a successful probe recovers",async()=>{
  let clock=0, actual=0, fail=true;
  const logs=[], attempts=[];
  const observed=e=>attempts.push(e);
  sourceChecks.subscribe(observed);
  const request=async()=>{actual++;if(fail)throw timeout();return new Response("source");};
  const get=path=>fetchSourceResponse(origin+path,{},request);
  try {
    await withFinnishHolidayClubCooldown(async()=>{
      await assert.rejects(get("/a"),/fetch failed/u);
      await assert.rejects(get("/a"),/fetch failed/u);
      await assert.rejects(get("/b"),/fetch failed/u);
      await assert.rejects(get("/c"),refused);
      await assert.rejects(get("/d"),refused);
      assert.equal(actual,3); assert.equal(attempts.length,3);
      await fetchSourceResponse("https://example.test/other",{},async()=>new Response("other"));
      assert.equal(attempts.length,4);
      clock=119999;await assert.rejects(get("/c"),refused);
      clock=120000;fail=false;await get("/c");await get("/d");
      assert.equal(actual,5);assert.equal(attempts.length,6);
    },{clock:()=>clock,report:x=>logs.push(x)});
    assert.match(logs[0],/deferred 3 requests, 1 cooldowns, 1 successful recovery probes/u);
    // New collection run starts clean.
    fail=true;await assert.rejects(get("/e"),/fetch failed/u);
    assert.equal(actual,6);
  } finally {sourceChecks.unsubscribe(observed);}
});

test("cooldown is exact, temporary, and only typed connect failure can open it",async()=>{
  let clock=0, actual=0;
  const get=(path,error)=>fetchSourceResponse(origin+path,{},async()=>{actual++;if(error)throw error;return new Response("x",{status:429});});
  await withFinnishHolidayClubCooldown(async()=>{
    await assert.rejects(get("/a",new Error("parse failed")),/parse failed/u);
    await get("/b"); assert.equal(actual,2);
    await assert.rejects(get("/a",timeout()),/fetch failed/u);
    await assert.rejects(get("/b",timeout()),/fetch failed/u);
    await assert.rejects(get("/c",timeout()),refused);
    clock=120000;
    await assert.rejects(get("/c",timeout()),/fetch failed/u);
    await assert.rejects(get("/d",timeout()),refused);
    clock=240000;
    await get("/d");
    await get("/e");
    assert.equal(actual,7);
  },{clock:()=>clock,report:()=>{}});
});

test("budgeted cooldown retains exact prior sections with no restamp and other origin still refreshes",async()=>{
  const prior={id:"old",hours:[{label:"prior"}],exceptions:[],sources:{hours:{url:origin+"/a",checkedAt:"2026-12-30T12:00:00Z"}}};
  const mk=(id,url)=>({id,name:id,url,prior:structuredClone(prior),parse:()=>({hours:[{label:"new"}]})});
  let actual=0;
  const entries=[mk("a",origin+"/a"),mk("b",origin+"/b"),mk("c",origin+"/c"),mk("d","https://example.test/other")];
  const result=await withFinnishHolidayClubCooldown(()=>refreshNordicBatch(entries,{
    fetchImpl:async(url)=>{actual++;if(url.startsWith(origin))throw timeout();return new Response("source");},
    fetchOptions:{retries:0}, now:new Date("2027-01-02T04:30:00Z"),report:()=>{}
  }),{clock:()=>0,report:()=>{}});
  assert.equal(actual,3);
  assert.deepEqual(result.results.slice(0,3).map(r=>r.section),[prior,prior,prior]);
  assert.ok(result.results.slice(0,3).every(r=>!r.refreshed));
  assert.equal(result.results[3].section.sources.hours.checkedAt,"2027-01-02T04:30:00.000Z");
  assert.equal(result.results[3].refreshed,true);
});
