import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const ids=["no-the-well","no-norefjell-velvaere-spa"],at="2027-01-01T16:17:00Z",seed=id=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const rules=ids.map(id=>nordicVisitorReviews.get(id).find(r=>r.amenities?.gym));
test("The Well hotel-guest gym and separate Norefjell spa scopes do not alter sibling or independent data",()=>{
 for(const [i,id] of ids.entries()){
  const f=seed(id),s=f.sections.find(s=>s.id===id),rule=rules[i],old=structuredClone(f);
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T16:04:17Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.gym.available,i===0);
  assert.match(s.amenities.gym.guidance,i===0?/hotellopphold.*ikke bekreftet tilgang/u:/separat tilbud.*ikke er en del av Velvære Spa/u);
  if(i===1){
    assert.equal(s.amenities.gym.validTo,"2027-06-30");
    const sibling=f.sections.find(s=>s.id==="no-norefjell-boseter-bad-trening");
    assert.equal(sibling.amenities.gym.available,true);
    assert.ok(!recordNordicVisitorFacts(sibling,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  }
  old.sections.find(s=>s.id===id).amenities.gym=structuredClone(s.amenities.gym);assert.deepEqual(f,old);
 }
});
test("Only exact reservation-only Norefjell spa identity can receive finite ordinary gym negative",()=>{
 const id=ids[1],f=seed(id),s=f.sections.find(s=>s.id===id),rule=rules[1];
 for(const invalid of [{...s,reservationOnly:false},{...s,address:"Other place"},{...s,name:"Bøseter Bad & Trening"}])
   assert.ok(!recordNordicVisitorFacts(structuredClone(invalid),rule,{url:rule.url,checkedAt:rule.checkedAt}));
 assert.ok(!recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.until}));
 assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual two previously unanswered gym scopes change only their exact fields",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
 for(const [i,id] of ids.entries()){
  const f=c.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),rule=rules[i],old=structuredClone(f);
  assert.equal(s.amenities.gym.available,null);assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  old.sections.find(s=>s.id===id).amenities.gym=structuredClone(s.amenities.gym);assert.deepEqual(f,old);
 }
 validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live hotel gym scope articles remain exact",async()=>{
 for(const rule of rules){const a=reviewedArticleFingerprint(await fetchNordicSource(rule.url),rule.url);assert.equal(a.digest,rule.digest);assert.ok(a.text.includes(rule.amenities.gym));}
});
