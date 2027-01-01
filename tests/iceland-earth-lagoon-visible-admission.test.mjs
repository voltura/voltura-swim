import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {icelandTicketReviews} from "../scripts/iceland-ticket-reviews.mjs";
import {applyNordicTicketReview} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {earthLagoonEnglishUrl,earthLagoonNativeUrl,earthLagoonVisiblePriceFingerprint} from "../scripts/iceland-earth-lagoon-visible-prices.mjs";
const id="is-myvatn-nature-baths",[old,rule]=icelandTicketReviews.filter(r=>r.sectionId===id);
const seed=JSON.parse(read(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8")).facilities.find(f=>f.id===id);
const at=rule.checkedAt,before=new Date(Date.parse(at)-1).toISOString();
function fixture(){const f=structuredClone(seed),s=f.sections.find(s=>s.id===id);s.admission=[structuredClone(rule.previous)];return {f,s};}
const prepare=(f,t)=>nordicReviewedArticles("is",f,t,true).find(p=>p.url===rule.url);
const html=(mobile='data-hidden-on-mobile=""',price="7.900",locale="en")=>`<html><head><title>Earth Lagoon</title><link rel="canonical" href="${locale==="en"?earthLagoonEnglishUrl:earthLagoonNativeUrl}"></head><body><main class="dmContent"><div data-auto="flex-section" data-hidden-on-desktop="true" data-hidden-on-tablet="true"><div data-auto="flex-element-widget-wrapper" ${mobile}><span>${locale==="en"?"From 7.400 ISK for adults":"Frá 7.400 kr. fyrir fullorðna"}</span></div></div><div><h4>Essential</h4><p>From ${price} ISK</p><h4>Signature</h4><p>From 9.900 ISK</p></div></main></body></html>`;
test("Earth Lagoon exact current note correction preserves all published packages and child terms",()=>{
 const {f,s}=fixture(),entry={facility:seed,section:seed.sections.find(s=>s.id===id)};
 assert.deepEqual(prepare(f,before).rules,[old]);assert.deepEqual(prepare(f,at).rules,[rule]);
 assert.equal(applyNordicTicketReview("is",f,s,entry,before),false);
 assert.equal(applyNordicTicketReview("is",f,s,entry,at),true);
 assert.deepEqual(s.admission[0].prices,rule.previous.prices);
 assert.equal(s.admission[0].title,rule.previous.title);assert.equal(s.admission[0].scope,rule.previous.scope);
 assert.doesNotMatch(s.admission[0].terms.join(" "),/7\.400/);
 const alternate=fixture();alternate.s.admission[0].terms.push("Different evidence");const previous=structuredClone(alternate.s.admission);
 assert.equal(applyNordicTicketReview("is",alternate.f,alternate.s,entry,at),false);assert.deepEqual(alternate.s.admission,previous);
});
test("Earth Lagoon legacy responsive copy is excluded only when hidden across all devices",()=>{
 const a=earthLagoonVisiblePriceFingerprint(html(),earthLagoonEnglishUrl);assert.doesNotMatch(a.text,/7\.400/);assert.match(a.text,/7\.900/);
 const b=earthLagoonVisiblePriceFingerprint(html('data-hidden-on-mobile="true"',"7.900","is"),earthLagoonNativeUrl);assert.doesNotMatch(b.text,/7\.400/);
 assert.throws(()=>earthLagoonVisiblePriceFingerprint(html(""),earthLagoonEnglishUrl),/not hidden/);
 assert.throws(()=>earthLagoonVisiblePriceFingerprint(html().replace("data-hidden-on-tablet=\"true\"",""),earthLagoonEnglishUrl),/not hidden/);
 assert.notEqual(earthLagoonVisiblePriceFingerprint(html('data-hidden-on-mobile="true"',"8.900"),earthLagoonEnglishUrl).digest,a.digest);
 assert.throws(()=>earthLagoonVisiblePriceFingerprint(html(),"https://example.net/"),/Wrong Earth/);
});
test("Earth Lagoon collector rejects changed or resurfaced legacy price and retired rule",()=>{
 const {f,s}=fixture(),p=prepare(f,at),digest=earthLagoonVisiblePriceFingerprint(html(),rule.url).digest;
 const proof={...p,rules:[{...rule,digest}]};
 assert.throws(()=>applyNordicReviewedArticle(proof,s,html(),before),/changed/);
 assert.throws(()=>applyNordicReviewedArticle(proof,s,html(""),at),/not hidden/);
 assert.throws(()=>applyNordicReviewedArticle(proof,s,html('data-hidden-on-mobile="true"',"8.900"),at),/changed/);
 applyNordicReviewedArticle(proof,s,html(),at);assert.deepEqual(s.admission[0].prices,rule.previous.prices);
});
