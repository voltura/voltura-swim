import test from "node:test";
import assert from "node:assert/strict";
import { nordicRunTiming } from "../scripts/nordic-run-timing.mjs";
import { fetchSourceResponse, sourceLatencies } from "../scripts/source-response.mjs";

test("Nordic timing reports bounded host-only totals and independent wall phases without changing responses",async()=>{
  let t=100;
  const timing=nordicRunTiming(()=>t),original=new Response("hello");
  await timing.measure(async()=>{
    assert.equal(await fetchSourceResponse("https://example.test/private?token=redacted",{},async()=>original),original);
    await assert.rejects(fetchSourceResponse("https://example.test/other",{},async()=>{throw Error("transport");}),/transport/);
    sourceLatencies.publish({host:"second.test",ms:15,ok:true});
    sourceLatencies.publish({host:"https://bad.test/path",ms:100,ok:true});
    t=125;timing.phase("venueTraversal");t=140;timing.phase("candidateWriteMonitor");
  });
  sourceLatencies.publish({host:"after.test",ms:100,ok:true});
  const result=timing.summary();
  assert.equal(result.observedSourceOperations,3);
  assert.deepEqual(result.phases,{venueTraversal:25,candidateWriteMonitor:15});
  assert.equal(result.elapsedMs,40);
  assert.equal(result.topHostsBySummedHeaderMs.find(x=>x.host==="example.test").failed,1);
  assert.equal(result.topHostsBySummedHeaderMs.find(x=>x.host==="second.test").headersMs,15);
  assert.doesNotMatch(JSON.stringify(result),/private|token|other|after\.test|bad\.test/u);
});

test("Nordic timing always detaches after a failed collection",async()=>{
  const timing=nordicRunTiming();
  await assert.rejects(timing.measure(async()=>{throw Error("failed");}),/failed/);
  sourceLatencies.publish({host:"after.test",ms:100,ok:true});
  assert.equal(timing.summary().observedSourceOperations,0);
});
