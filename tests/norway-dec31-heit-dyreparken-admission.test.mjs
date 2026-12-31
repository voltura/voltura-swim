import test from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicReviewedArticles, applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews, recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
const at="2026-12-31T15:28:00Z";
const cases=["no-heit-sunde","no-badelandet-i-dyreparken"];
function fixture(id){const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicTicketReviews.get(id)[0];return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))}}
function verify(s,rule,before){assert.deepEqual(s.admission,[{url:rule.url,checkedAt:at,...rule.offer}]);for(const k of ["hours","pools","amenities","exceptions","visit","closure","reservationOnly"])assert.deepEqual(s[k],before[k]);}
for(const id of cases){
 test(id+" publishes only the exact scoped offer, not an ordinary price guess",()=>{
 const {f,s,rule,page}=fixture(id),before=structuredClone(s);
 assert.ok(page.keys.includes("admission"));
 assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Other pool</title><main>Different public tariff</main>",at),/changed/);
 assert.deepEqual(s,before);
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),true);
 verify(s,rule,before);
 if(id==="no-heit-sunde"){assert.deepEqual(s.admission[0].prices,["5 klipp 800 kr","10 klipp 1 600 kr"]);assert.match(s.admission[0].scope,/Kun fellestimer/);assert.match(s.admission[0].terms[0],/forhåndsbestilles/);}
 else{assert.equal(s.admission[0].prices[0],"Barn 0–2 år gratis");assert.match(s.admission[0].prices[1],/valgt dato/);}
 s.admission[0].prices=["Independent fare"];assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),false);
 const wrong=structuredClone(f);wrong.sections[0].address="Other";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
 });
 test(id+" exact current operator price evidence",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {s,rule,page}=fixture(id),before=structuredClone(s),r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);assert.equal(r.url,page.url);const html=await r.text(),article=reviewedArticleFingerprint(html,page.url);
 for(const proof of rule.proofs)assert.ok(article.text.includes(proof));
 applyNordicReviewedArticle(page,s,html,at);verify(s,rule,before);
 });
}
