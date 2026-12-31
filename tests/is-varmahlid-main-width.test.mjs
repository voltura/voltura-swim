import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaugin-varmahlid",now="2026-12-31T12:59:00Z",find=d=>d.facilities.find(f=>f.id===id),f=find(seed),s=f.sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.geometryPrior));
const p=pageFor(f),r=p.rules.find(r=>r.geometryPrior),source={url:p.url,checkedAt:r.checkedAt};
function verify(t){
 assert.deepEqual(t.pools[0],{...s.pools[0],width:12.5});assert.deepEqual(t.pools[1],s.pools[1]);
 assert.equal(t.sources.poolMeasurements.url,p.url);assert.deepEqual(t.hours,s.hours);
}
test("Only the unambiguous main width is added under the exact prior source; child orientation stays unresolved",async()=>{
 const t=structuredClone(s);assert.ok(recordNordicPoolReview(t,r,source));verify(t);
 for(const change of [t=>{t.sources.poolMeasurements.url="https://example.org/independent";},t=>{t.sources.poolMeasurements.checkedAt=now;},t=>{t.pools[1].length=8;},t=>{t.pools[0].width=11;}]){
  const other=structuredClone(s);change(other);const old=structuredClone(other);assert.equal(recordNordicPoolReview(other,r,source),false);assert.deepEqual(other,old);
 }
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed),b=await run(a);verify(find(a).sections[0]);verify(find(b).sections[0]);
});
test("Owned directory and exact named tourism source agree on the main 25 by 12.5 m section",{skip:process.env.IS_VARMAHLID_WIDTH_LIVE!=="1"},async()=>{
 const t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verify(t);
 const u="https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/varmahlid",a=reviewedArticleFingerprint(await fetchNordicSource(u),u);
 assert.ok(a.text.includes("One section is 12.5 x 25m and the other 12.5 x 8m children's pool."));
});
