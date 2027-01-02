import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
import {privateSeasonRules152,privateSeasonReceipts152,isPrivateSeasonRule152,parsePrivateSeasonArticle152} from "../scripts/swedish-private-season-admission-152.mjs";
const today="2027-01-02", stamp="2027-01-02T12:30:00Z";
const exact=id=>{
 const r=privateSeasonReceipts152[id],rule=privateSeasonRules152[id];
 return {canonical:rule.url,title:r.title,digest:r.digest,text:r.proofs.join(" ")};
};
for(const [id,rule] of Object.entries(privateSeasonRules152)){
 test(id+" published seasonal admission uses precise normalized proof and scope",()=>{
  assert.deepEqual(rules[id],[rule]);
  assert.ok(isPrivateSeasonRule152(id,id,rule));
  assert.equal(isPrivateSeasonRule152("wrong",id,rule),false);
  assert.equal(isPrivateSeasonRule152(id,"wrong",rule),false);
  const a=exact(id),offer=parsePrivateSeasonArticle152(a,rule,today);
  assert.equal(offer.prices.length,rule.requiredPriceRows);
  assert.equal(offer.terms.length,rule.requiredTermRows);
  assert.ok(offer.terms[0].includes("Kontrollera årets priser")||offer.terms[0].includes("Kontrollera årets"));
  assert.throws(()=>parsePrivateSeasonArticle152({...a,digest:"0".repeat(64)},rule,today),/Changed/);
  assert.throws(()=>parsePrivateSeasonArticle152({...a,canonical:"https://example.test/"},rule,today),/Changed/);
  assert.throws(()=>parsePrivateSeasonArticle152({...a,text:"Any new admission"},rule,today),/Changed/);
  assert.throws(()=>parsePrivateSeasonArticle152(a,rule,"2027-06-01"),/period/);
  assert.throws(()=>parsePrivateSeasonArticle152(a,{...rule,heading:"Unrelated"},today),/period/);
  const mutated={...a,text:a.text.replace(privateSeasonReceipts152[id].proofs[0],"Different tariff")};
  assert.throws(()=>parsePrivateSeasonArticle152(mutated,rule,today),/Changed/);
 });
 test(id+" changed source fails closed; expiry does not fetch",async()=>{
  const existing={title:rule.title,url:rule.url,checkedAt:stamp,prices:["Old fee"],terms:[]};
  const s={id,admission:[existing]},facility={id,name:id,sections:[s]},previous=new Map([[id,structuredClone(s)]]);
  const failures=[];const safe=async(_,fn)=>{try{return await fn()}catch(e){failures.push(e.message);}};
  await refreshAdmission([facility],{[id]:[rule]},previous,async()=>'<html><head><title>different</title></head><body>Wrong</body></html>',safe,stamp,today);
  assert.equal(s.admission,undefined);assert.equal(failures.length,1);
  let reads=0;
  await refreshAdmission([facility],{[id]:[rule]},previous,async()=>{reads++;throw Error("unexpected");},safe,"2027-06-01T12:00:00Z","2027-06-01");
  assert.equal(reads,0);assert.equal(s.admission,undefined);
 });
}
test("Ursand partial current child waiver is not free public pool admission",()=>{
 const a=parsePrivateSeasonArticle152(exact("ursands-poolomrade"),privateSeasonRules152["ursands-poolomrade"],today);
 assert.deepEqual(a.prices,["Barn under 3 år: gratis i samband med betalande vuxen"]);
 assert.ok(a.terms[0].includes("Vuxen- och övriga entrépriser är inte publicerade"));
 assert.ok(a.terms[1].includes("Poolentré ingår inte"));
});
test("Standing lodging inclusion does not publish the old 2026 day tariff as current",()=>{
 for(const id of ["first-camp-orsa-utomhusbad","rostanga-friluftsbad"]){
  const a=parsePrivateSeasonArticle152(exact(id),privateSeasonRules152[id],today);
  assert.equal(a.prices.length,1);assert.ok(a.prices[0].includes("ingår"));
  assert.ok(a.terms[1].includes("2026"));assert.ok(a.terms[1].includes("inte bekräftade 2027"));
  assert.ok(!a.prices.some(p=>/\d+ kr/u.test(p)));
 }
 for(const id of ["dafto-resort-poolomrade","raa-vallar"]){
  const a=parsePrivateSeasonArticle152(exact(id),privateSeasonRules152[id],today);
  assert.equal(a.prices.length,1);assert.ok(a.prices[0].includes("ingår"));
  assert.ok(a.terms.some(t=>t.includes("dagsbesökare")));
 }
});
