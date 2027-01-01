import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {icelandTicketReviews} from "../scripts/iceland-ticket-reviews.mjs";
import {applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {vokPricesUrl,vokVisiblePriceFingerprint,vokVisibleProjection} from "../scripts/iceland-vok-visible-prices.mjs";
const id="is-vok-baths", [old,rule]=icelandTicketReviews.filter(r=>r.sectionId===id);
const seed=JSON.parse(read(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8")).facilities.find(f=>f.id===id);
const at=rule.checkedAt,before=new Date(Date.parse(at)-1).toISOString();
function fixture(){const f=structuredClone(seed),s=f.sections.find(s=>s.id===id);s.admission=[structuredClone(rule.previous)];return {f,s};}
const prepare=(f,t)=>nordicReviewedArticles("is",f,t,true).find(p=>p.url===rule.url);
const allHidden='data-hidden-on-desktop="true" data-hidden-on-mobile="true" data-hidden-on-tablet="true"';
const html=(hidden=allHidden,price="8,990")=>`<html><head><title>Vök rates</title><link rel="canonical" href="${vokPricesUrl}"></head><body><main class="dmContent"><div data-auto="flex-section" ${hidden}><p>Adults (16+) ISK 7,690</p><p>January 1st: 16:00 – 22:00</p></div><div data-auto="flex-section"><p>Our experiences</p><p>Infants (0-5 years old): Free Children (6-15 years old): ISK 3,990 ISK ${price} Book Now The essential Vök Baths experience</p><h4>Slaka - Relax</h4></div></main></body></html>`;
test("Vök visible current admission supersedes the exact obsolete edition, not other products",()=>{
 const {f,s}=fixture(),entry={facility:seed,section:seed.sections.find(s=>s.id===id)};
 assert.deepEqual(prepare(f,before).rules,[old]);assert.deepEqual(prepare(f,at).rules,[rule]);
 assert.equal(applyNordicTicketReview("is",f,s,entry,before),false);
 assert.equal(applyNordicTicketReview("is",f,s,entry,at),true);
 assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
 assert.doesNotMatch(s.admission[0].prices.join(" "),/7\.690|3\.590|5\.290/);
 const alternate=fixture();alternate.s.admission.push({title:"Other package",prices:["100 ISK"],terms:[],url:"https://example.org/offer",checkedAt:before});let previous=structuredClone(alternate.s.admission);
 assert.equal(applyNordicTicketReview("is",alternate.f,alternate.s,entry,at),false);assert.deepEqual(alternate.s.admission,previous);
});
test("Vök Duda projection removes only explicitly all-device hidden template sections",()=>{
 const checked=vokVisiblePriceFingerprint(html(),vokPricesUrl);assert.doesNotMatch(checked.text,/7,690|16:00/);assert.match(checked.text,/8,990/);
 assert.throws(()=>vokVisibleProjection(html(),"https://example.org/"),/Wrong Vök/);
 assert.throws(()=>vokVisiblePriceFingerprint(html('data-hidden-on-desktop="true"'),vokPricesUrl),/identity|Ambiguous/);
 assert.throws(()=>vokVisiblePriceFingerprint(html(allHidden).replace("Our experiences","Adults (16+) ISK 7,690"),vokPricesUrl),/previous price visible/);
 assert.notEqual(vokVisiblePriceFingerprint(html(allHidden,"9,990"),vokPricesUrl).digest,checked.digest);
});
test("Vök collector cannot renew from old or changed visible pricing",()=>{
 const {f,s}=fixture(),p=prepare(f,at),digest=vokVisiblePriceFingerprint(html(),rule.url).digest;
 const proof={...p,rules:[{...rule,digest}]};
 assert.throws(()=>applyNordicReviewedArticle(proof,s,html(),before),/changed/);
 assert.throws(()=>applyNordicReviewedArticle(proof,s,html(allHidden,"9,990"),at),/changed/);
 applyNordicReviewedArticle(proof,s,html(),at);assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
});
