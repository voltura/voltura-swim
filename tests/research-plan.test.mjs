import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp,rm } from "node:fs/promises";
import { join } from "node:path";
import { plan,monitorEvents } from "../scripts/research-plan.mjs";
import { claim,researchLinks } from "../scripts/research-worker.mjs";
import { nextMarket } from "../scripts/research-cycle.mjs";
import { monitorLines } from "../scripts/collection-history.mjs";

const now = new Date("2026-12-12T12:00:00Z");
const base = "https://pool.example.org/";
const report = ()=>({
  summary:{market:"no",upcoming:[{section:"4",date:"2026-12-13"}]},
  registry:["1","2","3","4"].map(section=>({section,facility:section,name:"Pool "+section,evidence:{hours:{url:base+section}}})),
  discovery:["1","2","3","4"].map(section=>({section,operator:section==="2"?"A":section==="3"?"A":null,
    pages:[{url:base+"directory"}]})),
  queue:["1","2","3"].map(section=>({section,url:section==="3"?base+"other":base,field:"sauna",priority:5}))
});

test("merge transitive operator and URL matches, not a shared directory; prioritize imminent expiry",()=>{
  const batches=plan(report(),[],now);
  assert.deepEqual(batches.map(b=>b.facilities),[["4"],["1","2","3"]]);
  assert.equal(batches[1].count,3);
  assert.equal(batches[0].items[0].questions[0].action,"programme-review");
});

test("only a relevant change after deferral reopens a task, no raw journal values",()=>{
  const r=report();
  const task=r.queue[0];
  Object.assign(task,{deferredAt:"2026-12-11T20:00:00Z",deferredUntil:"2026-12-22"});
  const stream=fields=>monitorLines({market:"no",at:now.toISOString()},1,[{url:base,fields}],new Map())
    .map(MESSAGE=>JSON.stringify({_SYSTEMD_INVOCATION_ID:"a".repeat(32),MESSAGE})).join("\n");
  const events=monitorEvents(stream(["hours"]),now);
  assert.equal(events.length,1);
  plan(r,events,now);
  assert.ok(task.deferredUntil);
  const logs=stream(["amenities"]);
  assert.ok(!logs.includes(base));
  plan(r,monitorEvents(logs+"\n"+logs,now),now);
  assert.ok(task.reopened);
  assert.equal(task.deferredUntil,undefined);
  assert.deepEqual(monitorEvents(logs,new Date(+now+86400001)),[]);
});

test("leases prevent overlap even after regrouping and expire in one hour",async t=>{
  const dir=await mkdtemp("research-test-");
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const path=join(dir,"locks.sqlite");
  const batches=plan(report(),[],now);
  const a=claim(path,batches,"one",now,"sauna");
  assert.equal(a.count,3);
  assert.equal(claim(path,[{...a,id:"other",facilities:["3"]}],"two",now),null);
  assert.equal(claim(path,batches,"two",now).count,1);
  assert.equal(claim(path,batches,"three",now),null);
  assert.equal(claim(path,batches,"three",new Date(+now+3600001)),null);
  batches[0].items[0].questions[0].action="check-download";
  assert.equal(claim(path,batches,"three",new Date(+now+3600002)).count,1);
  assert.equal(claim(path,batches,"four",new Date(+now+86400001)).count,3);
});

test("sibling discovery respects cache, per-domain budget and preserves earlier leads on failure",async()=>{
  const batches=plan(report(),[],now);
  const first=await researchLinks(batches,[],now,async()=>({status:200,bytes:Buffer.from('<main><a href="/prices.pdf">Priser</a></main>')}));
  assert.equal(first.pages.length,1);
  assert.equal(first.leads.length,1);
  let calls=0;
  const fail=async()=>{calls++;return {status:503};};
  const again=await researchLinks([ {urls:[first.pages[0].url],items:[]} ],first.pages,now,fail);
  assert.equal(calls,0);
  const later=await researchLinks(batches,again.pages,new Date(+now+8*86400000),fail);
  assert.equal(later.pages[0].error,"HTTP 503");
  assert.deepEqual(later.leads,first.leads);
  assert.equal(nextMarket({},+now),"no");
  assert.equal(nextMarket({no:+now},+now),"dk");
});
