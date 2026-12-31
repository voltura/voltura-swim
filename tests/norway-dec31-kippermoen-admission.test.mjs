import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {kippermoenAdmissionUrl,readKippermoenAdmission} from "../scripts/norwegian-kippermoen-admission.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews} from "../scripts/nordic-reviewed-tickets.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";

const id="no-kippermoen-idrettssenter",rule=nordicTicketReviews.get(id).find(r=>r.url===kippermoenAdmissionUrl),at="2026-12-31T18:12:30Z";
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=(f,when=at)=>nordicReviewedArticles("no",f,when,true).find(p=>p.rules.includes(rule));
test("Kippermoen public admission is scoped to exact pool, separate fragment and menu evidence",()=>{
  const f=venue(),s=f.sections[0],before=structuredClone(s),p=plan(f);
  assert.ok(p.readDocument&&p.shareParent);
  assert.notEqual(p.url,"https://kippermoen.no/");
  assert.equal(plan(f,rule.until),undefined);
  const wrong=venue();wrong.sections[0].address="Other pool";assert.equal(plan(wrong),undefined);
  const syntheticBody=Buffer.from("exact menu proof"),synthetic={...p,rules:[{...rule,digest:createHash("sha256").update(syntheticBody).digest("hex")}]};
  applyNordicReviewedArticle(synthetic,s,syntheticBody,at);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
  for(const field of ["hours","pools","booking","visit","amenities","exceptions"])assert.deepEqual(s[field],before[field]);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,Buffer.from("changed"),at),/Operator article changed/u);
});
test("Kippermoen live owner menu prices are verified using one shared raw parent, not a duplicate document cache",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const owner="https://kippermoen.no/",parent=await fetchNordicSource(owner,{retries:0});let actual=[];
  const fetchImpl=(url,options)=>{actual.push(String(url));return fetch(url,options);};
  const b=await readKippermoenAdmission(kippermoenAdmissionUrl,fetchImpl,async(url)=>{assert.equal(url,owner);return parent;});
  assert.equal(actual.length,2);
  assert.ok(!actual.includes(owner));
  assert.equal(createHash("sha256").update(b).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(b.toString().includes(proof));
  const f=venue(),s=f.sections[0];applyNordicReviewedArticle(plan(f),s,b,at);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
  await assert.rejects(readKippermoenAdmission(kippermoenAdmissionUrl,fetchImpl,async()=>parent.replace("Kippermoen Idrettssanlegg","Another venue")),/menu changed/u);
});
