import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-vesturbaejarlaug",now="2026-12-31T12:22:55Z";
const facility=d=>d.facilities.find(f=>f.id===id);
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.geometryPrior&&r.sectionId===id));
const refresh=(d,time=now)=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(time),canStartSource:()=>false,report:()=>{}});
function measured(s,original){
 const p=pageFor(facility(seed)),source=s.sources.poolMeasurements;assert.equal(source.url,p.url);
 assert.deepEqual(s.pools[0],{...original.pools[0],width:12.5,depth:[.9,3.8]});
 assert.deepEqual(s.pools.slice(1),original.pools.slice(1));assert.deepEqual(s.hours,original.hours);
}
test("Vesturbæjarlaug only transfers exact original municipal geometry to its linked detailed source",async()=>{
 const prior=await refresh(seed,"2026-12-31T12:22:00Z"),f=facility(prior),original=f.sections[0],p=pageFor(f);
 const next=await refresh(seed),s=facility(next).sections[0];measured(s,original);measured(facility(await refresh(next)).sections[0],original);
 const r=p.rules.find(r=>r.geometryPrior),source={url:p.url,checkedAt:now};
 for(const change of [s=>{s.sources.poolMeasurements.url="https://example.org/independent";},s=>{s.sources.poolMeasurements.checkedAt="2026-12-31T12:22:54Z";},s=>{s.pools[0].width=10;},s=>{s.pools[0].length=26;},s=>{s.id="is-other";}]){
  const a=structuredClone(original);change(a);const before=structuredClone(a);assert.equal(recordNordicPoolReview(a,r,source),false);assert.deepEqual(a,before);
 }
 const other=structuredClone(r);other.digest="x";const a=structuredClone(original);assert.equal(recordNordicPoolReview(a,other,source),false);assert.deepEqual(a,original);
 const wrong=structuredClone(f);wrong.sections[0].address="Wrong site";assert.equal(pageFor(wrong),undefined);
});
test("Both directly linked and technical municipal pages corroborate the exact identity and physical measurements",{skip:process.env.IS_VESTURBAER_DEPTH_LIVE!=="1"},async()=>{
 const old="https://reykjavik.is/vesturbaejarlaug",main=await fetchNordicSource(old);
 assert.equal(reviewedArticleFingerprint(main,old).digest,"089752079e7614e5eb34db7c7882e2c3fa06db6544a45c2f91265af208b85c2b");
 assert.match(main,/href=["'](?:https:\/\/reykjavik.is)?\/vesturbaejarlaug\/um-vesturbaejarlaug["']/);
 const f=facility(seed),p=pageFor(f),s=structuredClone(f.sections[0]),html=await fetchNordicSource(p.url);
 applyNordicReviewedArticle(p,s,html,now);const prior=structuredClone(facility(await refresh(seed,"2026-12-31T12:22:00Z")).sections[0]);
 // The same page already owns these temperatures, so its separate existing
 // live temperature rule may refresh them; geometry itself must not.
 for (const pool of prior.pools) if(pool.temperatureSource?.url===p.url)pool.temperatureSource.checkedAt=now;
 measured(s,prior);
});
