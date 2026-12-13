import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({resolve(s,c,n){try{return n(s,c);}catch(e){if(s.startsWith(".")&&!/\.[a-z]+$/iu.test(s))return n(s+".ts",c);throw e;}}});
const {cloudSpaSourceReader,collectCloudPoolFacts,parseCloudPoolFacts}=await import("../scripts/cloud-spa-pool-facts.mjs");
const url="https://www.hotellostersund.se/spa";
const doc=`<link rel="canonical" href="${url}"><h1>Cloud Spa</h1>
<p>14 m utomhuspool · 38°C</p><p>Varmkälla utomhus · 40°C</p><p>Inomhus 22°C</p>`;
const initial={id:"hotell-ostersund-cloud-spa",pools:[{name:"Uppvärmd takpool",kind:"leisure",length:14}]};
const stamp="2026-12-13T04:00:00Z";
const safe=async(_url,fn)=>{try{return await fn();}catch{return undefined;}};

test("Cloud Spa distinguishes the roof pool and hot spring with one scoped render",async()=>{
  let reads=0,renders=0;
  const reader=cloudSpaSourceReader(async()=>{reads++;return "<div id='root'></div>";},()=>{renders++;return doc;});
  const result=structuredClone(initial);
  await Promise.all([collectCloudPoolFacts(result,undefined,reader,safe,stamp),reader(url)]);
  assert.equal(reads,1);
  assert.equal(renders,1);
  assert.deepEqual(result.pools.map(p=>[p.name,p.temperature]),[["Uppvärmd takpool",[38,38]],["Varmkälla utomhus",[40,40]]]);
  assert(result.pools.every(p=>p.temperatureSource.url===url));
});

test("Cloud Spa retains each last-good fact on outage or ambiguous proof",async()=>{
  assert.throws(()=>parseCloudPoolFacts(doc.replace("Cloud Spa","Another Spa")),/Unrecognized/u);
  assert.throws(()=>parseCloudPoolFacts(doc+"<p>Varmkälla utomhus · 32°C</p>"),/Missing exact/u);
  const prior=structuredClone(initial);
  await collectCloudPoolFacts(prior,undefined,async()=>doc,safe,stamp);
  const result=structuredClone(initial);
  await collectCloudPoolFacts(result,prior,async()=>{throw Error("offline");},safe,"2026-12-13T05:00:00Z");
  assert.deepEqual(result,prior);
});
