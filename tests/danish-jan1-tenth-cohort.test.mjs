import assert from "node:assert/strict";
import test from "node:test";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

const at = "2027-01-01T04:18:00Z";
const cases = [
  ["dk-gigantium-svoemmehal", "pensionist 49 kr."],
  ["dk-haraldslund-vand-og-kulturhus", "voksen 56 kr."],
  ["dk-greve-svoemmehal", null],
  ["dk-saeby-svoemmebad", null],
];

test("four new-year admission sources rechecked after rollover import only at current time and identity", () => {
  for (const [id, phrase] of cases) {
    const rule = nordicTicketReviews.get(id).findLast(r => Date.parse(r.checkedAt) > Date.parse("2027-01-01T04:00:00Z"));
    assert.ok(rule, id);
    const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly] = rule.destination;
    const section = {id,name:sectionName,address,environment,reservationOnly,website:rule.website};
    const facility = { id,name,operator,municipalityCode,sections:[section] };
    const source = {url:rule.url,checkedAt:rule.checkedAt};
    assert.equal(recordNordicTicket(section,rule,{...source,checkedAt:"2026-12-31T22:59:59Z"}), false);
    assert.equal(recordNordicTicket(section,rule,source), true);
    assert.equal(section.admission[0].checkedAt,rule.checkedAt);
    if (phrase) assert.ok(section.admission[0].prices.some(p => p.includes(phrase)), id);
    const independent = {...section,admission:[{url:"https://example.org/",checkedAt:at,title:"Independent",prices:["100 kr."],terms:[]}]};
    assert.equal(recordNordicTicket(independent,rule,source,true),false);
    const page = nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url);
    assert.ok(page?.rules.includes(rule),id);
    assert.throws(()=>applyNordicReviewedArticle(page,section,page.readDocument?Buffer.from("changed"):"<main>Changed</main>",at));
    assert.ok(!nordicReviewedArticles("dk",{...facility,name:"Different operator"},at,true).find(p=>p.rules.includes(rule)));
    if (rule.until) assert.equal(recordNordicTicket({id},rule,{url:rule.url,checkedAt:rule.until},true),false);
  }
});
