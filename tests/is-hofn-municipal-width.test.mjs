import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaug-hafnar-i-hornafirdi",now="2026-12-31T12:49:52Z";
const facility=d=>d.facilities.find(f=>f.id===id),f=facility(seed),s=f.sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.geometryPrior));
const p=pageFor(f),rule=p.rules.find(r=>r.geometryPrior),source={url:p.url,checkedAt:rule.checkedAt};
function verify(t,prior=s){
 assert.equal(t.pools[0].width,8.5);assert.equal(t.pools[0].length,25);
 assert.deepEqual(t.pools.map(x=>({name:x.name,temperature:x.temperature,temperatureSource:x.temperatureSource})),prior.pools.map(x=>({name:x.name,temperature:x.temperature,temperatureSource:x.temperatureSource})));
 assert.deepEqual(t.pools[1],prior.pools[1]);assert.equal(t.sources.poolMeasurements.url,source.url);assert.deepEqual(t.hours,prior.hours);
}
test("Exact Höfn source transfer adds only missing municipal width, without migrating independent temperatures",async()=>{
 const t=structuredClone(s);assert.ok(recordNordicPoolReview(t,rule,source));verify(t);
 for(const change of [x=>{x.sources.poolMeasurements.checkedAt=now;},x=>{x.sources.poolMeasurements.url="https://example.org/independent";},x=>{x.pools[0].width=8;},x=>{x.pools[0].length=26;},x=>{x.pools[1].width=7;}]){
  const other=structuredClone(s);change(other);const prior=structuredClone(other);
  assert.equal(recordNordicPoolReview(other,rule,source),false);assert.deepEqual(other,prior);
 }
 const fake=structuredClone(rule);fake.digest="not-reviewed";const untouched=structuredClone(s);assert.equal(recordNordicPoolReview(untouched,fake,source),false);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed),b=await run(a);verify(facility(a).sections[0]);verify(facility(b).sections[0]);
});
test("Current municipal source establishes 25 by 8.5 m",{skip:process.env.IS_HOFN_WIDTH_LIVE!=="1"},async()=>{
 const t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verify(t);
});
