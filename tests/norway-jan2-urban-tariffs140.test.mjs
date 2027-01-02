import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {nordicTicketReviews,applyNordicTicketReview,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {matchesReviewedArticleDigest} from "../scripts/norwegian-roros-article-editions.mjs";
import {jessheimCurrentTariff140 as jessheim,moldeCurrentTariff140 as molde} from "../scripts/norwegian-urban-tariffs140.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:30:00Z";
for(const rule of [jessheim,molde])test(rule.sectionId+" current price receipt replaces only exact source-owned prior",()=>{
 const owner=seed.facilities.find(f=>f.id===rule.sectionId),entry={facility:owner,section:owner.sections[0]};
 const f=structuredClone(owner),s=f.sections[0];s.admission=[structuredClone(rule.previous)];
 const before=structuredClone(s);
 assert.equal(applyNordicTicketReview("no",f,s,entry,at),true);
 assert.deepEqual(s.admission,[{url:rule.url,checkedAt:rule.checkedAt,...rule.offer}]);
 before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
 const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===rule.url);
 assert.ok(page.rules.includes(rule));assert.equal(page.rules.filter(r=>r.offer).length,1);
 for(const r of page.rules)assert.equal(matchesReviewedArticleDigest(r,rule.digest,at),true);
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),true);
 assert.equal(s.admission[0].checkedAt,at);
 s.admission[0].prices=["Independent correction"];const saved=structuredClone(s);
 assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),false);assert.deepEqual(s,saved);
 for(const old of nordicTicketReviews.get(rule.sectionId).filter(r=>r!==rule)){
  assert.equal(old.until,rule.checkedAt);
  assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:at},true),false);
 }
});
test("Jessheim explicitly separates morning day admission and non-bather tickets",()=>{
 assert.ok(jessheim.offer.prices.some(s=>s.includes("kl. 06–14")&&s.includes("135 kr")));
 assert.ok(jessheim.offer.prices.some(s=>s.includes("barn 0–2 år gratis alle dager")));
 assert.ok(jessheim.offer.prices.some(s=>s.includes("uten bassengadgang")));
 assert.ok(jessheim.offer.prices.some(s=>s.includes("Familie helg/helligdager")));
 assert.ok(jessheim.offer.terms.some(s=>s.includes("eldre fotnote")));
});
