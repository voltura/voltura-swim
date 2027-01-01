import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianPoolReviews } from "../scripts/norwegian-pool-reviews.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const nes="no-nes-svommehall",andebu="no-andebu-svommehall",at="2027-01-01T11:05:00Z";
const [old,lanes] = norwegianPoolReviews.filter(r=>r.sectionId===nes);
const width = norwegianPoolReviews.find(r=>r.sectionId===andebu);
const sortland="no-sortlandshallen-svommehall",[sortlandOld,sortlandLanes]=norwegianPoolReviews.filter(r=>r.sectionId===sortland);
const evidence=r=>({url:r.url,checkedAt:r.checkedAt});
function verify(c,clean=false){
  const n=c.facilities.find(f=>f.id===nes), ns=n.sections[0];
  const a=c.facilities.find(f=>f.id===andebu), as=a.sections[0];
  const x=c.facilities.find(f=>f.id===sortland),xs=x.sections[0];
  if(clean) {assert.ok(recordNordicPoolReview(ns,old,evidence(old)));assert.ok(recordNordicPoolReview(xs,sortlandOld,evidence(sortlandOld)));}
  const xp=structuredClone(xs),xr=nordicReviewedArticles("no",x,at,true).find(p=>p.rules.includes(sortlandLanes));assert.ok(xr);
  assert.ok(recordNordicPoolReview(xs,sortlandLanes,evidence(sortlandLanes)));
  xp.pools[0].lanes=6;xp.pools[0].lanesSource=evidence(sortlandLanes);assert.deepEqual(xs,xp);
  assert.throws(()=>applyNordicReviewedArticle(xr,xs,"<main>six lanes</main>",at));
  const np=structuredClone(ns),ap=structuredClone(as);
  const nr=nordicReviewedArticles("no",n,at,true).find(p=>p.rules.includes(lanes));
  const ar=nordicReviewedArticles("no",a,at,true).find(p=>p.rules.includes(width));
  assert.ok(nr);assert.ok(ar);
  assert.ok(recordNordicPoolReview(ns,lanes,evidence(lanes)));
  np.pools[0].lanes=6;np.pools[0].lanesSource=evidence(lanes);
  assert.deepEqual(ns,np);
  assert.ok(recordNordicPoolReview(as,width,evidence(width)));
  ap.pools=[{name:"Svømmebasseng",width:10}];ap.sources.poolMeasurements=evidence(width);
  assert.deepEqual(as,ap);
  assert.ok(recordNordicPoolReview(ns,lanes,{url:lanes.url,checkedAt:at},true));
  assert.ok(recordNordicPoolReview(as,width,{url:width.url,checkedAt:at},true));
  assert.equal(as.pools[0].length,undefined);assert.equal(as.pools[0].temperature,undefined);
  assert.throws(()=>applyNordicReviewedArticle(nr,ns,"<main>6 lanes</main>",at));
  assert.throws(()=>applyNordicReviewedArticle(ar,as,"<main>10 m</main>",at));
  validateMarketCatalogue("no",c,true);
}
test("Nes and Sortland add six lanes without restamping geometry; Andebu publishes only agreed width",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual catalogue replay preserves all independent geometry and visitor facts",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact operator/commissioned sources still match",async()=>{
 for(const r of [lanes,width,sortlandLanes]) {const response=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);const f=reviewedArticleFingerprint(await response.text(),r.url);assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.pools[0].proof));}
});

test("Sortland exact named visible overview ignores dynamic shell but rejects changed, hidden and duplicate proof",()=>{
 const html=(proof=sortlandLanes.pools[0].proof,shell="booking date changes")=>`<html><head><title>Sortlandshallen basseng - Gibbs.no - Bookingsystem</title></head><body><main id="main"><div>${shell}</div><div id="titlebar"><div class="listing-titlebar-title"><h1>Sortlandshallen basseng</h1></div></div><div id="listing-overview"><p>${proof}</p><div>Kapasitet 60</div></div></main></body></html>`;
 const fp=raw=>reviewedArticleFingerprint(raw,sortlandLanes.url).digest;
 assert.equal(fp(html()),sortlandLanes.digest);assert.equal(fp(html(undefined,"Different day")),sortlandLanes.digest);
 for(const body of [html("25 meters basseng med 5 baner + plaskebasseng"),html().replace("<p>","<p hidden>"),html().replace("6 baner","<s>6 baner</s>"),html().replace("Kapasitet 60","<p>Conflicting pool</p>"),html().replace("<h1>Sortlandshallen basseng","<h1>Other pool")])assert.throws(()=>fp(body));
});
