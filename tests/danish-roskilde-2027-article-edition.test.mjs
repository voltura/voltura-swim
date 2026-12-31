import test from "node:test";
import assert from "node:assert/strict";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { matchesReviewedArticleDigest } from "../scripts/norwegian-roros-article-editions.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
const ids=["dk-roskildebadet","dk-maglegaardsbadet"];
const url="https://www.roskildebadene.dk/da-dk/priser/";
const original="6ffdc44f0e9598f7dde762b455d5adb42acc8f0d861bc4022dec313dc4988b17";
const current="0692e3f8114a48d1abb239fa63f11cd21f688900027ac354c070cefe4204e852";
const observed="2026-12-31T23:23:01.741Z",cut="2026-12-31T23:00:00Z",end="2027-12-31T23:00:00Z";
test("Roskilde shared January tariff edition is exact, scoped and observation/date gated",()=>{
  for(const id of ids){
    const rules=nordicTicketReviews.get(id), prior=rules.find(r=>r.until===cut), next=rules.find(r=>r.from===cut);
    assert.ok(prior&&next);
    assert.equal(matchesReviewedArticleDigest(prior,current,observed),false);
    assert.equal(matchesReviewedArticleDigest(next,current,new Date(Date.parse(observed)-1).toISOString()),false);
    assert.equal(matchesReviewedArticleDigest(next,current,observed),true);
    assert.equal(matchesReviewedArticleDigest(next,original,observed),true);
    assert.equal(matchesReviewedArticleDigest(next,current,end),false);
    assert.equal(matchesReviewedArticleDigest(next,"0".repeat(64),observed),false);
    for(const delta of [{url:url+"other"},{sectionId:"dk-fladsaa-svoemmehal"},{digest:"0".repeat(64)},
      {from:undefined},{until:undefined},{offer:{...next.offer,scope:prior.offer.scope}}])
      assert.equal(matchesReviewedArticleDigest({...next,...delta},current,observed),false);
  }
});
test("The two reviewed owners keep their distinct offers and all independent section fields",()=>{
  for(const id of ids){
    const f=structuredClone(seed.facilities.find(f=>f.id===id));
    const s=f.sections.find(s=>s.id===id);
    s.admission=[];
    const b=structuredClone(s), route=nordicReviewedArticles("dk",f,observed,true).find(p=>p.url===url);
    assert.equal(route.rules.length,1);
    const [rule]=route.rules;
    assert.equal(rule.from,cut);
    assert.equal(matchesReviewedArticleDigest(rule,current,observed),true);
    assert.equal(recordNordicTicket(s,rule,{url,checkedAt:observed},true),true);
    assert.deepEqual(s.admission,[{...rule.offer,url,checkedAt:observed}]);
    assert.deepEqual({...s,admission:b.admission},b);
    if(id===ids[0]) assert.match(s.admission[0].prices[0],/67 kr\. hverdag \/ 85 kr\./u);
    else assert.match(s.admission[0].scope,/ingen enkeltbillet/u);
    const independent=structuredClone(s);
    independent.admission[0].prices.push("Independent offer");
    assert.equal(recordNordicTicket(independent,rule,{url,checkedAt:observed},true),false);
    assert.equal(recordNordicTicket(b,rule,{url,checkedAt:new Date(Date.parse(cut)-1).toISOString()},true),false);
  }
});
