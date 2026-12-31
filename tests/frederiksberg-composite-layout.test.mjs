import test from "node:test";
import assert from "node:assert/strict";
import {frederiksbergCompositeReviews,recordFrederiksbergLayout,verifyFrederiksbergLayoutParent} from "../scripts/danish-frederiksberg-layout.mjs";

test("Flintholm parent confirms exact named child links and disallows hidden or other-venue links",()=>{
  const r=frederiksbergCompositeReviews.find(x=>x.sectionId==="dk-flintholm-svoemmehal");
  const links=r.details.map(([url,label])=>'<a href="'+url+'">'+label+'</a>').join("");
  const html='<title>'+r.title+'</title><link rel="canonical" href="'+r.url+'"><main><h1>'+r.title+'</h1>'+links+'</main>';
  assert.equal(verifyFrederiksbergLayoutParent(r.url,html).sectionId,r.sectionId);
  assert.throws(()=>verifyFrederiksbergLayoutParent(r.url,html.replace(r.details[0][0],r.details[0][0].replace("flintholm","frederiksberg"))),/Missing named/u);
  assert.throws(()=>verifyFrederiksbergLayoutParent(r.url,html.replace('<a href=','<a hidden href=')),/Missing named/u);
});
for(const r of frederiksbergCompositeReviews)test(r.sectionId+" exact live composite preserves independent temperature/lane provenance and visitor source",()=>{
  const independent={url:"https://example.org/independently-verified",checkedAt:"2026-12-31T12:00:00Z"};
  const s={id:r.sectionId,sources:{poolMeasurements:structuredClone(r.priorSource),visit:structuredClone(r.visitorPrior)},
    pools:structuredClone(r.priorGeometry),visit:{notes:structuredClone(r.visitorNotes),links:[]}};
  s.pools[0].lanes=6;s.pools[0].lanesSource=structuredClone(independent);s.pools[0].temperature=[26,27];s.pools[0].temperatureSource=structuredClone(independent);
  const now={url:r.url,checkedAt:"2026-12-31T14:00:00Z"};
  for(const change of [x=>x.pools[0].depth=[1,3],x=>x.sources.poolMeasurements.url="https://example.org/other",x=>x.pools.push({name:"Other"})]){
    const bad=structuredClone(s);change(bad);const prior=structuredClone(bad);assert.equal(recordFrederiksbergLayout(bad,r,now,true),false);assert.deepEqual(bad,prior);
  }
  const original=structuredClone(s);assert.equal(recordFrederiksbergLayout(s,r,now,false),false);assert.deepEqual(s,original);
  assert.ok(recordFrederiksbergLayout(s,r,now,true));
  assert.equal(s.pools.length,r.pools.length);assert.deepEqual(s.pools[0].lanesSource,independent);
  assert.deepEqual(s.pools[0].temperatureSource,independent);assert.deepEqual(s.pools[0].temperature,[26,27]);
  assert.deepEqual(s.sources.visit,r.visitorPrior);assert.equal(s.visit.notes.length,r.visitorNotes.length+r.conditions.length);
  assert.equal(s.visit.links.length,r.conditions.length);
  const published=structuredClone(s);assert.ok(recordFrederiksbergLayout(s,r,now,true));assert.deepEqual(s,published);
});
