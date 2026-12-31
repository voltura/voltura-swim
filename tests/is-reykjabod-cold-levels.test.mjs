import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-reykjabod",now="2026-12-31T12:54:43Z",find=d=>d.facilities.find(f=>f.id===id),f=find(seed),s=f.sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.url==="https://reykjabod.is/hotsprings");
const p=pageFor(f),r=p.rules.find(r=>r.pools),source={url:p.url,checkedAt:r.checkedAt};
function verified(t){
 assert.equal(t.pools.length,s.pools.length);assert.deepEqual(t.pools[0],s.pools[0]);assert.deepEqual(t.sources.poolMeasurements,s.sources.poolMeasurements);
 assert.deepEqual(t.pools.map(x=>x.name),s.pools.map(x=>x.name));
 assert.deepEqual(t.pools[1].temperature,[8,12]);assert.deepEqual(t.pools[2].temperature,[4,7]);
 assert.ok(t.pools.slice(1).every(x=>x.temperatureSource.url===p.url));assert.deepEqual(t.hours,s.hours);
}
test("Two cold plunge levels gain precise operator ranges without altering the independent warm lagoon",async()=>{
 const t=structuredClone(s);assert.ok(recordNordicPoolReview(t,r,source));verified(t);
 const other=structuredClone(s);other.pools[1].temperature=[9,10];other.pools[1].temperatureSource={url:"https://example.org/independent",checkedAt:now};const prior=structuredClone(other.pools[1]);
 recordNordicPoolReview(other,r,source);assert.deepEqual(other.pools[1],prior);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed),b=await run(a);verified(find(a).sections[0]);verified(find(b).sections[0]);
});
test("Direct current operator text confirms both levels; FAQ corroborates separate temperature levels",{skip:process.env.IS_REYKJABOD_COLD_LIVE!=="1"},async()=>{
 const t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verified(t);
 const faq="https://reykjabod.is/faq",a=reviewedArticleFingerprint(await fetchNordicSource(faq),faq);
 assert.ok(a.text.includes("A cold plunge pool with two invigorating temperature levels for contrast bathing."));
});
