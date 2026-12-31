import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {sonSpaPriceReview,svettSjoPriceReview} from "../scripts/norwegian-son-spa-prices.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
const seed=JSON.parse(read(new URL("../public/pilots/no/catalog.v1.json",import.meta.url)));
const at="2026-12-31T16:06:00Z";
const select=r=>structuredClone(seed.facilities.find(f=>f.id===r.sectionId));
const source=(f,r,t)=>nordicReviewedArticles("no",f,t,true).find(p=>p.url===r.url);
test("Son Spa and Svett & Sjø require the exact destination and live evidence",()=>{
  for(const r of [sonSpaPriceReview,svettSjoPriceReview]){
    const f=select(r),s=f.sections[0],p=source(f,r,at);
    assert.ok(p);
    assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("unsupported"),at));
    assert.deepEqual(s,select(r).sections[0]);
    s.address="Wrong sauna";
    assert.equal(source(f,r,at),undefined);
  }
  assert.ok(sonSpaPriceReview.offer.terms.some(x=>x.includes("ulike klokketider")));
  assert.ok(svettSjoPriceReview.offer.terms.some(x=>x.includes("Kontroller totalpris")));
});
test("Son Spa both official prices and Svett & Sjø exact published FAQ agree with review",{
  skip:process.env.SON_SVETT_PRICE_LIVE!=="1",
},async()=>{
  const now=new Date().toISOString();
  for(const r of [sonSpaPriceReview,svettSjoPriceReview]){
    const f=select(r),s=f.sections[0],p=source(f,r,now);
    const response=await fetchSourceResponse(r.url,{signal:AbortSignal.timeout(12000)});
    assert.equal(response.status,200);assert.equal(response.url,r.url);
    const data=await readSourceResponse(response,"html");
    assert.equal(reviewedArticleFingerprint(data,r.url).digest,r.digest);
    if(r===sonSpaPriceReview){
      const norwegian="https://sonspa.no/spa-oslo/dagspa";
      const other=await fetchSourceResponse(norwegian,{signal:AbortSignal.timeout(12000)});
      assert.equal(other.status,200);assert.equal(other.url,norwegian);
      const proof=reviewedArticleFingerprint(await readSourceResponse(other,"html"),norwegian);
      assert.equal(proof.digest,"08deac2ea304bad8e2300bad66fd00801348b430907c4023b65129152b10fbe0");
      for(const price of [595,695,795,995,1690,1990])assert.ok(proof.text.includes("Fra "+price+",- per person"));
      assert.ok(p.rules.every(rule=>rule.digest===r.digest),"shared article must renew visitor facts and prices together");
    }
    applyNordicReviewedArticle(p,s,data,now);
    assert.deepEqual(s.admission,[{url:r.url,checkedAt:now,...r.offer}]);
    for(const key of r===sonSpaPriceReview?["hours","pools","booking","location"]:["hours","pools","booking","location","amenities","visit"]) assert.deepEqual(s[key],select(r).sections[0][key]);
  }
});
