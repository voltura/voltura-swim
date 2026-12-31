import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorPools} from "../scripts/iceland-operator-reviews.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

const rule=icelandOperatorPools.find(r=>r.sectionId==="is-sundlaugin-hrafnagili"&&r.url==="https://laug.is/laug/sundlaugin-hrafnagili");
const at="2026-12-31T19:16:00Z",source={url:rule.url,checkedAt:rule.checkedAt};
const site=()=>structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));
const laneSource={url:"https://triathlon.is/keppni/128",checkedAt:"2026-12-31T11:16:59.440Z"};

test("Hrafnagil confirms only approximate main-pool water temperature, leaving lanes and wading pool intact",async()=>{
 const f=site(),[s]=f.sections;
 Object.assign(s.pools[0],{lanes:4,lanesSource:laneSource});
 const prior=structuredClone(s.pools),article=nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(rule));
 assert.ok(article);
 assert.throws(()=>applyNordicReviewedArticle(article,s,"<title>Different edition</title><main>30°</main>",at));
 assert.deepEqual(s.pools,prior);
 assert.equal(recordNordicPoolReview(s,rule,source),true);
 assert.deepEqual(s.pools,[{...prior[0],temperatureApproximate:30,temperatureSource:source},...prior.slice(1)]);
 for(const mutate of [s=>{s.pools[0].length=16.7;},s=>{s.pools[0].temperature=[29,31];},s=>{s.pools[0].temperatureSource={url:"https://example.org/",checkedAt:at};}]){
  const copy=site().sections[0];mutate(copy);const before=structuredClone(copy);
  assert.equal(recordNordicPoolReview(copy,rule,source),false);
  assert.deepEqual(copy,before);
 }
 const snapshot={...seed,facilities:[site()]};
 const refreshed=await refreshNordicCatalogue(snapshot,{now:new Date(at),reviewedSeed:snapshot,canStartSource:()=>false,report:()=>{}});
 const [next]=refreshed.facilities[0].sections;
 assert.equal(next.pools[0].temperatureApproximate,30);assert.deepEqual(next.pools[0].temperatureSource,source);
 const health=await collectionHealth(refreshed,new Date(at));
 assert.ok(!health.queue.some(q=>q.section===rule.sectionId&&q.field==="temperature"));
});

test("current Hrafnagil directory still contains exactly the reviewed named main-basin proof",{skip:process.env.IS_HRAFNAGIL_LIVE!=="1"},async()=>{
 const f=site(),[s]=f.sections,p=nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(rule));
 const r=await fetch(rule.url,{signal:AbortSignal.timeout(10000)});
 assert.equal(r.status,200);assert.equal(r.url,rule.url);
 const html=await r.text(),article=reviewedArticleFingerprint(html,rule.url);
 assert.equal(article.digest,rule.digest);assert.ok(article.text.includes(rule.pools[0].proof));
 applyNordicReviewedArticle(p,s,html,at);assert.equal(s.pools[0].temperatureApproximate,30);
});
