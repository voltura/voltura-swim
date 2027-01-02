import test from "node:test";
import assert from "node:assert/strict";
import {createFinnishPageReader,fetchFinnishPage} from "../scripts/fi-browser-source.mjs";
const urls=["https://www.turku.fi/impivaaran-uimahalli","https://www.turku.fi/kupittaan-maauimala","https://www.turku.fi/petreliuksen-uimahalli","https://www.turku.fi/samppalinnan-maauimala"];
const opts={fetchImpl:globalThis.fetch};
test("Turku direct timeouts prefer same exact browser only after two successful fallbacks",async()=>{
  const directCalls=[],browserCalls=[];
  const direct=async url=>{directCalls.push(url);throw new DOMException("Timed out","TimeoutError");};
  const read=async url=>{browserCalls.push(url);return "exact "+url;};
  const page=(url,o,hooks)=>fetchFinnishPage(url,o,{...hooks,direct});
  const run=createFinnishPageReader({page,read});
  for(const url of urls)assert.equal(await run(url,opts),"exact "+url);
  assert.deepEqual(directCalls,urls.slice(0,2));assert.deepEqual(browserCalls,urls);
  assert.deepEqual(run.stats(),{successfulOrdinaryFallbacks:2,preferredReads:2,preferredFailures:0});
  const next=createFinnishPageReader({page,read});await next(urls[0],opts);assert.equal(directCalls.length,3);
  const unapproved="https://www.turku.fi/unreviewed";
  await assert.rejects(run(unapproved,opts),/Timed out/);assert.ok(directCalls.includes(unapproved));assert.ok(!browserCalls.includes(unapproved));
});
test("Browser failure restores direct transport, HTTP denial is not a timeout, test fetch stays direct",async()=>{
  let failed=false,mode="timeout",directs=0,browsers=0;
  const direct=async()=>{directs++;if(mode==="ok")return "direct";if(mode==="denied")throw Object.assign(Error("Denied"),{status:403});throw new DOMException("Timeout","TimeoutError");};
  const read=async()=>{browsers++;if(failed)throw Error("Browser failed");return "rendered";};
  const page=(url,o,hooks)=>fetchFinnishPage(url,o,{...hooks,direct});
  let run=createFinnishPageReader({page,read});
  await run(urls[0],opts);await run(urls[1],opts);failed=true;mode="ok";
  assert.equal(await run(urls[2],opts),"direct");assert.equal(directs,3);
  failed=false;mode="denied";await assert.rejects(run(urls[3],opts),/Denied/);assert.equal(browsers,3);
  run=createFinnishPageReader({page,read});mode="timeout";await assert.rejects(run(urls[0],{fetchImpl:async()=>{}}),/Timeout/);
  assert.equal(browsers,3);
});

 test("Repeated timeout on one exact page is not two independent host observations",async()=>{
  let directCount=0;const direct=async()=>{directCount++;throw new DOMException("Timeout","TimeoutError");};
  const read=async()=>"<html>verified</html>";
  const page=(url,o,hooks)=>fetchFinnishPage(url,o,{...hooks,direct});
  const run=createFinnishPageReader({page,read});
  await run(urls[0],opts);await run(urls[0],opts);await run(urls[1],opts);
  assert.equal(directCount,3);await run(urls[2],opts);assert.equal(directCount,3);
  assert.equal(run.stats().preferredReads,1);
});
