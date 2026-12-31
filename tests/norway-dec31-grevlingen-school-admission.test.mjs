import test from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicReviewedArticles, applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews, recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
const id="no-grevlingen-svommehall", at="2026-12-31T15:21:00Z";
function fixture(){const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicTicketReviews.get(id)[0];return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))}}
test("Grevlingen free school offer is not an ordinary free ticket",()=>{
 const {f,s,rule,page}=fixture(),old=structuredClone(s);
 assert.ok(page.keys.includes("admission"));
 assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Other pool</title><main>Different public tariff</main>",at),/changed/);
 assert.deepEqual(s,old);
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),true);
 assert.match(s.admission[0].scope,/Kun elever i 1.–3. klasse i Vestby/);
 assert.match(s.admission[0].prices[0],/kvalifiserte elever/);
 assert.match(s.admission[0].terms[1],/Ordinære billettpriser .* ikke bekreftet/);
 for(const key of ["hours","pools","amenities","exceptions","visit","closure"])assert.deepEqual(s[key],old[key]);
 s.admission[0].prices=["Independent fare"];assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),false);
 const wrong=structuredClone(f);wrong.sections[0].address="Other";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
});
test("Grevlingen municipality currently publishes the precise school-grade offer",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {s,rule,page}=fixture(),r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);assert.equal(r.url,page.url);
 const html=await r.text(),article=reviewedArticleFingerprint(html,page.url);
 for(const proof of rule.proofs)assert.ok(article.text.includes(proof));
 applyNordicReviewedArticle(page,s,html,at);
 assert.deepEqual(s.admission,[{url:rule.url,checkedAt:at,...rule.offer}]);
});
