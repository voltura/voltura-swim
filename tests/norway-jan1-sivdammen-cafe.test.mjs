import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-sivdammen-helsebasseng",at="2027-01-01T11:21:00Z",rule=norwegianVisitorReviews.find(r=>r.sectionId===id && r.amenities?.cafe);
const source={url:rule.url,checkedAt:rule.checkedAt};
function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(route);
 assert.ok(recordNordicVisitorFacts(s,rule,source));
 before.amenities.cafe={available:true,source,guidance:rule.amenityGuidance.cafe};assert.deepEqual(s,before);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<main>Café</main>",at));
 validateMarketCatalogue("no",c,true);
}
test("Sivdammen same-building public café does not change independent swim hours, price or access",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Sivdammen café closure preserves each independent field",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact city source identifies publicly accessible same-building café",async()=>{
 const response=await fetch(rule.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
 const p=reviewedArticleFingerprint(await response.text(),rule.url);assert.equal(p.digest,rule.digest);
 for(const proof of [rule.amenities.cafe,"Sivdamsenteret på Bryne. Inngang via hovudinngangen og til høgre."])assert.ok(p.text.includes(proof));
});
test("Only the unique publicly controlled cafeteria panel is opened, not hidden unrelated services",()=>{
 const visible='<article class="artikkel"><h1>Time frivilligsenter kafé og aktivitet</h1><div class="faqWrapper js-faq"><div class="faq" data-id="faqsporsmal-399"><div class="divFaqSporsmal">Kafe og middagsservering</div><div class="divFaqSvar" aria-hidden="true" id="faq_ca2858a7-12e5-4c8c-a77a-44ae3bd1e682_svar_1">'+rule.amenities.cafe+'</div></div><div class="faq" data-id="other"><div class="divFaqSporsmal">Other activity</div><div class="divFaqSvar" aria-hidden="true">Hidden unrelated service</div></div></div></article>';
 const fp=raw=>reviewedArticleFingerprint('<html><head><title>Time frivilligsenter kafé og aktivitet</title></head><body><main>'+raw+'</main></body></html>',rule.url);
 assert.ok(fp(visible).text.includes(rule.amenities.cafe));assert.ok(!fp(visible).text.includes("Hidden unrelated service"));
 for(const changed of [visible.replace("faqsporsmal-399","different"),visible.replace('class="divFaqSporsmal"','class="divFaqSporsmal" hidden'),visible.replace("Kafeen er open for alle.","Restricted visitors only."),visible.replace("Kafe og middagsservering","Other title")])assert.throws(()=>fp(changed));
});

const forsand=norwegianVisitorReviews.find(r=>r.sectionId==="no-forsand-svommehall" && r.url.includes("frivilligsentral"));
function verifyForsand(c){
 const f=c.facilities.find(f=>f.id===forsand.sectionId),s=f.sections[0],before=structuredClone(s),source={url:forsand.url,checkedAt:forsand.checkedAt};
 const route=nordicReviewedArticles("no",f,"2027-01-01T11:25:00Z",true).find(p=>p.rules.includes(forsand));assert.ok(route);
 assert.ok(recordNordicVisitorFacts(s,forsand,source));
 before.visit.links.push({title:forsand.visitLinkTitle,url:source.url});
 before.visit.notes.push(forsand.supplementalVisit.note);
 assert.deepEqual(s,before);
 assert.equal(s.amenities.cafe?.available??null,null);
 assert.equal(recordNordicVisitorFacts(s,forsand,source),false);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<main>Other café</main>","2027-01-01T11:25:00Z"));
 validateMarketCatalogue("no",c,true);
}
test("Forsand café temporary closure is a scoped note, not a filter and not an admission change",()=>verifyForsand(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Forsand note preserves conditional resident benefit and original notes",()=>verifyForsand(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact public café service restriction remains explicit",async()=>{
 const response=await fetch(forsand.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
 const p=reviewedArticleFingerprint(await response.text(),forsand.url);assert.equal(p.digest,forsand.digest);
 for(const proof of [forsand.visitProof,"Helligdager går ut"])assert.ok(p.text.includes(proof));
});
