import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const id="no-vannkanten-badeland",at="2026-12-31T17:23:00Z";
const urls=["https://vestkantenopplevelser.no/relax","https://www.visitbergen.com/ting-a-gjore/vestkanten-badeland-p823523"];
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
for(const url of urls){
  const rule=nordicVisitorReviews.get(id).find(r=>r.url===url);
  const fields=Object.keys(rule.amenities);
  test(url+" preserves the exact venue facts and rejects changed pages",()=>{
    const f=venue(),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
    assert.ok(page);
    const wrong=venue();wrong.sections[0].address="Other venue";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
    assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Different place</title><article>Unknown facilities</article>",at),/Operator article changed/u);
    assert.deepEqual(s,before);
  });
  test(url+" live current text retains the operator facts",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
    const f=venue(),s=f.sections[0],before=structuredClone(s);
    const html=await fetchNordicSource(url,{retries:0});
    const p=reviewedArticleFingerprint(html,url);
    assert.equal(p.digest,rule.digest);
    for(const field of fields)assert.ok(p.text.includes(rule.amenities[field]));
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
    applyNordicReviewedArticle(page,s,html,at);
    for(const field of fields)assert.deepEqual(s.amenities[field],{available:true,source:{url,checkedAt:at}});
    for(const field of ["hours","pools","admission","exceptions","visit","booking"])assert.deepEqual(s[field],before[field]);
  });
}
