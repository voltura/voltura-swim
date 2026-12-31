import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {readFramsiktTariff,bomloTariffUrl,surnadalTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews} from "../scripts/nordic-reviewed-tickets.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";

const id="no-bomlo-symjehall",[old,rule]=nordicTicketReviews.get(id);
const from=rule.from,before=new Date(Date.parse(from)-1).toISOString();
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=(f,at,r)=>nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));

test("Bømlo named 2026 and approved 2027 tariff have independent activation and venue guards",()=>{
  const f=venue(),s=f.sections[0];
  assert.ok(plan(f,before,old));
  assert.equal(plan(f,before,rule),undefined);
  assert.equal(plan(f,from,old),undefined);
  const p=plan(f,from,rule);assert.ok(p?.readDocument);
  assert.notEqual(rule.url,surnadalTariffUrl);
  const wrong=venue();wrong.municipalityCode="1566";assert.equal(plan(wrong,from,rule),undefined);
  assert.equal(plan(f,rule.until,rule),undefined);
  const body=Buffer.from("exact table");
  const synthetic={...p,rules:[{...rule,digest:createHash("sha256").update(body).digest("hex")}]};
  for(const previous of [undefined,[structuredClone(rule.previous)]]){
    const target=structuredClone(s);if(previous)target.admission=previous;else delete target.admission;
    applyNordicReviewedArticle(synthetic,target,body,from);assert.deepEqual(target.admission,[{...rule.offer,url:rule.url,checkedAt:from}]);
    for(const field of ["hours","pools","booking","visit","amenities","exceptions"])assert.deepEqual(target[field],s[field]);
  }
});
test("Live municipal Bømlo day tickets corroborate 2026 named scope and 2027 adopted rates",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const oldHtml=await fetchNordicSource(old.url,{retries:0});let text=reviewedArticleFingerprint(oldHtml,old.url);
  assert.equal(text.digest,old.digest);
  for(const proof of old.proofs)assert.ok(text.text.includes(proof));
  const b=await readFramsiktTariff(bomloTariffUrl);assert.equal(createHash("sha256").update(b).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(b.toString().includes(proof));
  const f=venue(),s=f.sections[0];
  applyNordicReviewedArticle(plan(f,before,old),s,oldHtml,before);
  assert.deepEqual(s.admission,[{...old.offer,url:old.url,checkedAt:before}]);
  applyNordicReviewedArticle(plan(f,from,rule),s,b,from);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:from}]);
});
