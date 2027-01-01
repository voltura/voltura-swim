import test from "node:test";
import assert from "node:assert/strict";
import {icelandTicketReviews} from "../scripts/iceland-ticket-reviews.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const rule=icelandTicketReviews.find(r=>r.sectionId==="is-nautholsvik");
const source={url:rule.url,checkedAt:rule.checkedAt};
const section=(prior=rule.previous)=>({id:rule.sectionId,website:rule.website,admission:[structuredClone(prior)],visit:{notes:["Unrelated visitor guidance"]}});
test("Nauthólsvík 1 January current city tariff corrects only the child price",()=>{
  for(const previous of [rule.previous,...rule.previousAlternatives]){
    const s=section(previous),old=structuredClone(s);
    assert.ok(recordNordicTicket(s,rule,source));
    assert.deepEqual(s.admission,[{...source,...rule.offer}]);
    assert.deepEqual(s.admission[0].prices,["Fullorðnir 2.100 kr.","Börn 10–17 ára 410 kr.","Börn 0–9 ára í fylgd forráðamanna fá frítt."]);
    assert.deepEqual(s.admission[0].terms,old.admission[0].terms);
    assert.deepEqual(s.visit,old.visit);
  }
  assert.ok(rule.proofs[0].includes("Börn 10–17 ára* 410 kr."));
});

test("Nauthólsvík does not replace independent or changed offers",()=>{
  for(const prior of [{...rule.previous,prices:["Independent"]},{...rule.previous,checkedAt:"2027-01-02T10:00:00Z"}]){
    const s=section(prior),old=structuredClone(s);
    assert.equal(recordNordicTicket(s,rule,source),false);
    assert.deepEqual(s,old);
  }
  const s=section();s.admission.push({...rule.previous,prices:["Independent"]});
  const old=structuredClone(s);assert.equal(recordNordicTicket(s,rule,source),false);assert.deepEqual(s,old);
});

test("Nauthólsvík a different article edition cannot recheck the corrected price",()=>{
  const html='<html><head><title>Ylströndin - Gjaldskrá | Reykjavik</title></head><body><main><h1>Ylströndin</h1><p>Börn 10–17 ára 400 kr.</p></main></body></html>';
  const s=section(),old=structuredClone(s);
  assert.notEqual(reviewedArticleFingerprint(html,rule.url).digest,rule.digest);
  assert.throws(()=>applyNordicReviewedArticle({sectionId:rule.sectionId,url:rule.url,rules:[rule]},s,html,source.checkedAt),/Operator article changed/);
  assert.deepEqual(s,old);
});
