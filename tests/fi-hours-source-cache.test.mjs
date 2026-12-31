import test from "node:test";
import assert from "node:assert/strict";
import { sharedFinnishHoursUrls, finnishHoursPageReader } from "../scripts/fi-hours-source-cache.mjs";

test("Finnish timetable cache groups only shared ordinary HTML readers and exact URLs",()=>{
  const ordinary=(url,extraUrl)=>({url,finnish:{extraUrl}});
  const routes=[ordinary("a","b"),ordinary("c","b"),ordinary("a"),
    {url:"z",finnish:{fetch(){},extraUrl:"a"}},
    {url:"z",finnish:{readPages(){},extraUrl:"b"}},
    {url:"z",finnish:{extraUrl:"b",extra(){}}},
    {url:"z",finnish:{extraUrl:"a"},finnishCity:true},
    {url:"z",finnish:{extraUrl:"a"},oulu:true},ordinary("d")];
  assert.deepEqual(sharedFinnishHoursUrls(routes,r=>r),new Set(["a","b"]));
});

test("Finnish shared hour download succeeds once per run, retries after errors, no cache of unique URLs",async()=>{
  const calls=new Map();
  const read=async url=>{
    calls.set(url,(calls.get(url)??0)+1);
    if(url==="failed"&&calls.get(url)===1)throw Error("transient");
    if(url==="empty"&&calls.get(url)===1)return "";
    return "<main>"+url+"</main>";
  };
  const shared=new Set(["group","failed","empty"]);
  const page=finnishHoursPageReader(shared,read);
  assert.deepEqual(await Promise.all([page("group"),page("group")]),["<main>group</main>","<main>group</main>"]);
  assert.equal(await page("group"),"<main>group</main>");
  await assert.rejects(page("failed"),/transient/);
  assert.equal(await page("failed"),"<main>failed</main>");
  await assert.rejects(page("empty"),/Missing required/);
  await page("empty");
  await page("unique"); await page("unique");
  assert.deepEqual(Object.fromEntries(calls),{group:1,failed:2,empty:2,unique:2});
  const fresh=finnishHoursPageReader(shared,read);
  await fresh("group");
  assert.equal(calls.get("group"),2);
});

test("Only explicit custom ordinary primary/supplement URLs join shared routes; inventory stays separate",()=>{
  const a="https://laguuniin.fi/yhteystiedot-aukioloajat/",b="https://laguuniin.fi/talviuinti-avanto/",inventory="https://laguuniin.fi/api/booking";
  const routes=[{url:a,finnish:{extraUrl:b}},
    {url:a,finnish:{readPages(){},extraUrl:b,sharedOrdinaryUrls:[a,b,inventory]}},
    {url:inventory,finnish:{readPages(){},sharedOrdinaryUrls:[]}}];
  assert.deepEqual(sharedFinnishHoursUrls(routes,r=>r),new Set([a,b]));
});

test("Six-location shared policy retries once after a failed ordinary sequence, then caps a persistent failure",async()=>{
  const policy="https://www.loylykontti.fi/fi/saunas/espoo";
  let calls=0;
  const transient=finnishHoursPageReader(new Set([policy]),async()=>{if(++calls===1)throw Error("transient");return "current";});
  await assert.rejects(transient(policy),/transient/);
  assert.equal(await transient(policy),"current");
  assert.equal(await transient(policy),"current");
  assert.equal(calls,2);
  let failed=0;
  const permanent=finnishHoursPageReader(new Set([policy]),async()=>{failed++;throw Error("unavailable");});
  for(let i=0;i<6;i++)await assert.rejects(permanent(policy),/unavailable/);
  assert.equal(failed,2);
  const next=finnishHoursPageReader(new Set([policy]),async()=>{failed++;return "new run";});
  assert.equal(await next(policy),"new run");
  assert.equal(failed,3);
});
