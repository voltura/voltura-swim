import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hellaDrySaunaReviews as rules} from "../scripts/iceland-hella-dry-sauna.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const rule=rules[0],at="2027-01-01T10:48:00Z";
const fresh=()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/is/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id===rule.sectionId),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 return {cat,f,s,entry};
};
test("Hella's separate wood and infrared sauna fills only exact unanswered slots",()=>{
 for(const r of rules){
  const {cat,f,s,entry}=fresh();
  applyNordicVisitorReview("is",f,s,entry,"2027-01-01T10:47:00Z");
  s.amenities.sauna={available:null,source:structuredClone(r.unknownPrior.sauna)};
  const prior=structuredClone(s);
  applyNordicVisitorReview("is",f,s,entry,at);
  assert.equal(isCatalogue(cat),true);
  assert.equal(s.amenities.sauna.available,true);
  assert.deepEqual(s.amenities.sauna.source,{url:rule.url,checkedAt:rule.checkedAt});
  assert.match(s.amenities.sauna.guidance,/viðarsánu og innrauða sánu/u);
  assert.match(s.amenities.sauna.guidance,/ekki loforð um rekstur/u);
  assert.deepEqual(s.visit.notes,prior.visit.notes);
  assert.deepEqual(s.sources.visit,prior.sources.visit);
  assert.deepEqual(s.amenities.gym,prior.amenities.gym);
 }
});
test("Hella does not overwrite unknown different receipts or newer contrary evidence",()=>{
 for(const current of [{available:null,source:{url:"https://other.invalid",checkedAt:at}},{available:false,source:{url:"https://other.invalid",checkedAt:at}},{available:true,source:{url:"https://other.invalid",checkedAt:at}}]){
  const {f,s,entry}=fresh();s.amenities.sauna=structuredClone(current);
  applyNordicVisitorReview("is",f,s,entry,at);
  assert.deepEqual(s.amenities.sauna,current);
 }
 const {f,s,entry}=fresh();s.address="Other address";
 applyNordicVisitorReview("is",f,s,entry,at);
 assert.equal(s.amenities.sauna.available,null);
});
test("Hella steam-only or changed article cannot renew dry-sauna claim",()=>{
 const {f,s}=fresh(),p=nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url);
 assert.ok(p.keys.includes("sauna"));
 assert.throws(()=>applyNordicReviewedArticle(p,s,"<title>Sundlaugin á Hellu | Suðurlíf</title><main><p>Eimbað við sundlaugina.</p></main>",at),/Operator article changed/u);
 assert.equal(s.amenities.sauna.available,null);
});
