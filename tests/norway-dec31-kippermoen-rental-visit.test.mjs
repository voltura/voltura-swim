import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const id="no-kippermoen-idrettssenter",url="https://kippermoen.no/artikler/alle-kan-leie-treningsrom-p%C3%A5-kippermoen",at="2026-12-31T18:08:00Z";
const rule=nordicVisitorReviews.get(id).find(r=>r.url===url&&r.visitProof!==undefined&&!r.norwegianScoped118);
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=f=>nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
const html="<title>Treningsrom</title><article><h1>Kippermoen</h1><p>"+rule.visitProof+"</p></article>";
test("Historical private rental evidence is visitor guidance before the separately reviewed gym scope",()=>{
  const f=venue(),s=f.sections[0],before=structuredClone(s),p=plan(f);
  assert.deepEqual(p.keys,["visitor"]);
  assert.ok(!rule.amenities);
  const synthetic={...p,rules:[{...rule,digest:reviewedArticleFingerprint(html,url).digest}]};
  applyNordicReviewedArticle(synthetic,s,html,at);
  assert.deepEqual(s.visit.notes,[rule.note]);assert.ok(s.visit.links.some(l=>l.url===url));
  assert.deepEqual(s.amenities,before.amenities);
  for(const key of ["hours","pools","booking","admission","exceptions"])assert.deepEqual(s[key],before[key]);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("ikke ordinært","ordinært"),at),/Operator article changed/u);
  const wrong=venue();wrong.sections[0].address="Other pool";assert.equal(plan(wrong),undefined);
});
test("Live Kippermoen operator confirms private strength-room rental and no ordinary fitness centre",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const live=await fetchNordicSource(url,{retries:0});let p=reviewedArticleFingerprint(live,url);
  assert.equal(p.digest,rule.digest);assert.ok(p.text.includes(rule.visitProof));
  const f=venue(),s=f.sections[0];applyNordicReviewedArticle(plan(f),s,live,at);
  assert.deepEqual(s.visit.notes,[rule.note]);assert.equal(s.amenities.gym?.available??null,null);
});
