import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const id="no-kulturbadet-sandnessjoen",url="https://www.kulturbadet.no/kiosk",at="2026-12-31T18:08:00Z";
const rule=nordicVisitorReviews.get(id).find(r=>r.url===url);
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=f=>nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
const html='<head><link rel="canonical" href="'+url+'"></head><main><h1>Kiosk</h1><p>Kulturbadet kiosk ligger i 2. etasje. Vi selger badetøy og badebilletter! Kiosken følger åpningstidene til basseng og kino.</p><p>'+rule.amenities.cafe+'</p></main>';
test("Kulturbadet kiosk titleless source remains strictly scoped to named pool and current fingerprint",()=>{
  const f=venue(),s=f.sections[0],before=structuredClone(s),p=plan(f);
  assert.ok(p);
  assert.ok(reviewedArticleFingerprint(html,url).digest);
  for(const changed of [html.replace(url,"https://other.invalid/kiosk"),html.replace("Kulturbadet","Annet sted"),html.replace("badebilletter","kinobilletter")]){
    assert.throws(()=>reviewedArticleFingerprint(changed,url),/identity changed/u);
  }
  const wrong=venue();wrong.sections[0].address="Other pool";assert.equal(plan(wrong),undefined);
  const synthetic={...p,rules:[{...rule,digest:reviewedArticleFingerprint(html,url).digest}]};
  applyNordicReviewedArticle(synthetic,s,html,at);
  assert.deepEqual(s.amenities.cafe,{available:true,source:{url,checkedAt:at},guidance:rule.amenityGuidance.cafe});
  for(const key of ["hours","pools","booking","admission","exceptions","visit"])assert.deepEqual(s[key],before[key]);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("enkle matretter","bare snacks"),at),/Operator article changed/u);
});
test("Live municipal Kulturbadet kiosk serves food and coffee during pool hours",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const live=await fetchNordicSource(url,{retries:0}),p=reviewedArticleFingerprint(live,url);
  assert.equal(p.digest,rule.digest);assert.ok(p.text.includes(rule.amenities.cafe));
  const f=venue(),s=f.sections[0];applyNordicReviewedArticle(plan(f),s,live,at);
  assert.equal(s.amenities.cafe.available,true);
});
