import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { danishPoolReviews } from "../scripts/danish-pool-reviews.mjs";
import { applyNordicPoolReview, recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";

const at = "2026-12-31T07:00:00Z";
const id = "dk-herfoelge-svoemmehal";
const seed = JSON.parse(read(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const owner = seed.facilities.find(f=>f.id===id);
const rule = danishPoolReviews.find(r=>r.sectionId===id && r.url==="https://www.ksk.dk/page/svoemmehaller");

test("Herfølge's named pool temperatures preserve independent measurements and lane provenance",()=>{
  const f=structuredClone(owner), s=f.sections[0], prior=structuredClone(s);
  assert.ok(rule);
  assert.equal(applyNordicPoolReview("dk",f,s,{facility:owner,section:owner.sections[0]},at),true);
  assert.deepEqual(s.pools,[
    {...prior.pools[0],temperature:[27.5,27.5],temperatureSource:{url:rule.url,checkedAt:rule.checkedAt}},
    {name:"Børnebassin",kind:"leisure",temperature:[28.9,28.9],temperatureSource:{url:rule.url,checkedAt:rule.checkedAt}},
  ]);
  assert.deepEqual(s.sources.poolMeasurements,prior.sources.poolMeasurements);
  assert.deepEqual(s.pools[0].lanesSource,prior.pools[0].lanesSource);
  const old=structuredClone(s);
  assert.equal(applyNordicPoolReview("dk",f,s,{facility:owner,section:owner.sections[0]},at),false);
  assert.deepEqual(s,old);
});

test("Herfølge exact website, operator and article digest reject a changed destination or evidence",()=>{
  const f=structuredClone(owner), s=f.sections[0];
  const pages=()=>nordicReviewedArticles("dk",f,at,true);
  const p=pages().find(p=>p.rules.includes(rule));
  assert.ok(p);
  s.address="Different street 1";
  assert.ok(!pages().some(p=>p.rules.includes(rule)));
  s.address=owner.sections[0].address;
  const html='<title>Køge Svømmeklub</title><main><p>'+rule.pools[1].proof+'</p></main>';
  const page={...p,rules:[{...rule,digest:nordicPageFingerprint(html,rule.url).digest}]};
  const prior=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("28,9","29,9"),at));
  assert.deepEqual(s,prior);
  // A new thermal source cannot replace an independent existing temperature.
  s.pools[0].temperature=[28,28];
  s.pools[0].temperatureSource={url:"https://example.org/independent",checkedAt:at};
  applyNordicReviewedArticle(page,s,html,at);
  assert.deepEqual(s.pools[0].temperature,[28,28]);
  assert.equal(s.pools[0].temperatureSource.url,"https://example.org/independent");
  assert.deepEqual(s.pools[1].temperature,[28.9,28.9]);
  assert.equal(recordNordicPoolReview(s,rule,{url:"https://example.org/other",checkedAt:at}),false);
});
