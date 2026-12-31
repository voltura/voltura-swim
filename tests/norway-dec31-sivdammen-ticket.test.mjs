import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";

const id="no-sivdammen-helsebasseng",rule=nordicTicketReviews.get(id)[0];
const before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
const html='<title>Sivdammen helsebasseng</title><article class="artikkel"><h1>Sivdammen helsebasseng</h1><p>Bassenget er 12,5 meter.</p><div class="faqWrapper js-faq"><div class="faq" data-id="faqsporsmal-352"><div class="divFaqSporsmal">Kjøp billett</div><div class="divFaqSvar" aria-hidden="true" id="faq_3012030a-d80c-4117-83a9-ba30794d7374_svar_1">Betal med kort i døra eller kjøp billett på førehand via nettsal:<p>Prisar 70</p></div></div><div class="faq"><div class="divFaqSporsmal">Ordensreglar</div><div class="divFaqSvar" aria-hidden="true">Unrelated and hidden</div></div></div></article>';

test("Sivdammen exposes only the exact legitimate ticket accordion and fails closed on identity/visibility changes",()=>{
  const article=reviewedArticleFingerprint(html,rule.url);
  assert.match(article.text,/Prisar 70/u);
  assert.doesNotMatch(article.text,/Unrelated and hidden/u);
  assert.notEqual(reviewedArticleFingerprint(html.replace("70","75"),rule.url).digest,article.digest);
  for(const changed of [
    html.replace("faqsporsmal-352","faqsporsmal-351"),
    html.replace('class="divFaqSporsmal">Kjøp','class="divFaqSporsmal" hidden>Kjøp'),
    html.replace("Kjøp billett","Ordensreglar"),
    html.replace("svar_1","svar_2"),
  ]) assert.throws(()=>reviewedArticleFingerprint(changed,rule.url),/Sivdammen ticket panel/u);
});

test("The new tariff cannot become active before local midnight and uses the same article as basin evidence",()=>{
  const facility=structuredClone(catalogue.facilities.find(f=>f.id===id)),section=facility.sections[0];
  assert.ok(!nordicReviewedArticles("no",facility,before,true).some(p=>p.rules.includes(rule)));
  const page=nordicReviewedArticles("no",facility,after,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  assert.equal(rule.digest,nordicPoolReviews.get(id)[0].digest);
  const proof=reviewedArticleFingerprint(html,rule.url).digest;
  const synthetic={...page,rules:[{...rule,digest:proof}]};
  const prior=structuredClone(section);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,section,html,before),/Operator article changed/u);
  assert.deepEqual(section,prior);
  applyNordicReviewedArticle(synthetic,section,html,after);
  assert.deepEqual(section.admission,[{...rule.offer,url:rule.url,checkedAt:after}]);
  for(const key of ["hours","exceptions","pools","booking","amenities"]) assert.deepEqual(section[key],prior[key]);
  const wrong=structuredClone(facility);wrong.operator="Another operator";
  assert.ok(!nordicReviewedArticles("no",wrong,after,true).some(p=>p.rules.includes(rule)));
});
