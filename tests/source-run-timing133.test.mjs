import test from "node:test";
import assert from "node:assert/strict";
import {sourceRunTiming} from "../scripts/source-run-timing.mjs";
test("timing counts cache reuse, actual attempts, queue wait and overlapping service without retaining source URLs",()=>{
  let t=0;const m=sourceRunTiming(()=>t), a=m.queue("operator.example"),b=m.queue("booking.example");
  m.cacheHit();t=12;const end1=a.start();m.attempt("operator.example");
  t=17;const end2=b.start();m.attempt("booking.example");m.attempt("booking.example");
  t=27;end1(true);t=31;end2(false);end2(false);
  m.phase("import");t=40;m.phase("offers");
  const s=m.summary();
  assert.deepEqual({...s,topHostsBySummedServiceMs:[]},{elapsedMs:40,cacheHits:1,queued:2,started:2,finished:2,maxActive:2,phases:{import:31,offers:9},topHostsBySummedServiceMs:[]});
  assert.deepEqual(s.topHostsBySummedServiceMs,[{host:"operator.example",jobs:1,failed:0,attempts:1,queueMs:12,serviceMs:15,maxQueueMs:12,maxServiceMs:15},{host:"booking.example",jobs:1,failed:1,attempts:2,queueMs:17,serviceMs:14,maxQueueMs:17,maxServiceMs:14}]);
  const invalid=m.queue("https://example.test/x?credential=redacted");invalid.start()(true);
  assert(!JSON.stringify(m.summary()).includes("credential"));
});
