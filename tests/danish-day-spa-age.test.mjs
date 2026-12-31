import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import { applyNordicVisitorReview, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { danishDestinationAmenities } from "../scripts/danish-destination-reviews.mjs";

const baseline="2026-12-31T10:00:00Z";
const ids=["dk-manon","dk-rox","dk-sauna-house-nordhavn","dk-strandpark-wellness","dk-sauna85-amager","dk-sauna85-nordvest"];
for(const id of ids) test(id+" excludes infant access for the reviewed public spa only",()=>{
  const seed=catalogue.facilities.find(f=>f.id===id);
  const f=structuredClone(seed),s=f.sections[0];
  const rule=danishDestinationAmenities.find(r=>r.sectionId===id && r.absent?.includes("babysim"));
  assert.ok(rule);
  const at=new Date(Math.max(Date.parse(baseline),Date.parse(rule.checkedAt))).toISOString();
  // Current public Rox section has verified day-pass booking, unlike the original seed.
  if(id==="dk-rox"){
    assert.equal(nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.absent?.includes("babysim"))),false);
    s.reservationOnly=true;
  }
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const prior=structuredClone(s);
  applyNordicVisitorReview("dk",f,s,{facility:seed,section:seed.sections[0]},at);
  assert.deepEqual(s.amenities.babysim,{available:false,source:{url:rule.url,checkedAt:rule.checkedAt}});
  for(const key of ["hours","exceptions","reservationOnly","nonPublicAccess","booking"])assert.deepEqual(s[key],prior[key]);
  const independent={available:true,source:{url:"https://example.test/other",checkedAt:at}};
  s.amenities.babysim=independent;
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true),false);
  assert.deepEqual(s.amenities.babysim,independent);
  const html="<title>Public spa</title><main><h1>Public spa</h1><p>Reviewed admission rule</p></main>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("<p>","<p hidden>"),at),/changed/u);
  f.name="Other property";
  assert.equal(nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(rule)),false);
});
