import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { applyNordicReviewedArticle,nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const now="2026-12-31T10:00:00.000Z";
const targets=[
  ["is-sky-lagoon","https://visitreykjavik.is/reykjavik-hot-springs-geothermal-pools","babysim",false],
  ["is-sundlaug-eskifjardar","https://laug.is/laug/sundlaug-eskifjardar","relaxArea",true],
];
function reviewed(id,url,key){
  const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0];
  const page=nordicReviewedArticles("is",f,now,true).find(p=>p.url===url&&p.rules.some(r=>r.amenities?.[key]));
  assert.ok(page,id);
  const rule=page.rules.find(r=>r.amenities?.[key]);
  return {f,s,page,rule};
}

test("Iceland new exact age/relaxation facts cannot replace independent evidence or move to another pool",()=>{
  for(const [id,url,key,wanted] of targets){
    const {f,s,page,rule}=reviewed(id,url,key),source={url,checkedAt:now};
    const before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Changed edition</title><main>Changed terms</main>",now),/changed/u);
    assert.deepEqual(s,before);
    assert.equal(recordNordicVisitorFacts(s,rule,source,true),true);
    assert.equal(s.amenities[key].available,wanted);
    assert.equal(s.amenities[key].source.url,url);
    s.amenities[key]={available:!wanted,source:{url:"https://example.invalid/independent",checkedAt:now}};
    const independentlyCorrected=structuredClone(s);
    assert.equal(recordNordicVisitorFacts(s,rule,source,true),false);
    assert.deepEqual(s,independentlyCorrected);
    s.address="Wrong location";
    assert.equal(nordicReviewedArticles("is",f,now,true).some(p=>p.rules.includes(rule)),false);
  }
});
test("current official tourism and pool listing editions verify actual reviewed claims",{skip:process.env.IS_DAY_AMENITIES_LIVE!=="1"},async()=>{
  for(const [id,url,key,wanted] of targets){
    const {s,page,rule}=reviewed(id,url,key);
    const html=await fetchNordicSource(url,{retries:0});
    const actual=reviewedArticleFingerprint(html,url);
    assert.equal(actual.digest,rule.digest);
    assert.ok(actual.text.includes(rule.amenities[key]));
    applyNordicReviewedArticle(page,s,html,now);
    assert.equal(s.amenities[key].available,wanted);
  }
});
