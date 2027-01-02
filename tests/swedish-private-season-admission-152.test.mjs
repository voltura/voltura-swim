import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
import {privateSeasonRules152,privateSeasonReceipts152,isPrivateSeasonRule152,parsePrivateSeasonArticle152} from "../scripts/swedish-private-season-admission-152.mjs";
const today="2027-01-02", stamp="2027-01-02T12:30:00Z";
const exact=id=>{
 const r=privateSeasonReceipts152[id],rule=privateSeasonRules152[id];
 return {canonical:r.canonical??rule.url,title:r.title,digest:r.digest,text:r.proofs.join(" ")};
};
for(const [id,rule] of Object.entries(privateSeasonRules152)){
 test(id+" published seasonal admission uses precise normalized proof and scope",()=>{
  if(id==="first-camp-orsa-utomhusbad"||id==="first-camp-sommarvik-utomhusbad"){
   assert.equal(rules[id].length,2);assert.equal(rules[id][0].calendarYear,true);assert.deepEqual(rules[id][1],rule);
  }else assert.deepEqual(rules[id],[rule]);
  assert.ok(isPrivateSeasonRule152(id==="gustavsvik-sommarbadet"?"gustavsvik":id,id,rule));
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
  const s={id,admission:[existing]},facility={id:id==="gustavsvik-sommarbadet"?"gustavsvik":id,name:id,sections:[s]},previous=new Map([[id,structuredClone(s)]]);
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
test("Separate named admission products retain only the standing scoped public or membership rates",()=>{
 const balinge=parsePrivateSeasonArticle152(exact("balingebadet"),privateSeasonRules152["balingebadet"],today);
 assert.deepEqual(balinge.prices,["Dagsentré vuxen från 16 år: 40 kr","Dagsentré pensionär: 30 kr","Dagsentré barn/ungdom 6–15 år: 30 kr"]);
 assert.ok(balinge.terms[1].includes("barn under 6 år anges inte"));
 const gustav=parsePrivateSeasonArticle152(exact("gustavsvik-sommarbadet"),privateSeasonRules152["gustavsvik-sommarbadet"],today);
 assert.equal(gustav.prices.length,1);assert.ok(gustav.prices[0].includes("gymkort eller Lost City-årskort"));
 assert.ok(gustav.terms[1].includes("Inte bekräftade för 2027"));
 const melonen=parsePrivateSeasonArticle152(exact("melonenbadet"),privateSeasonRules152["melonenbadet"],today);
 const terra=parsePrivateSeasonArticle152(exact("terra-novabadet"),privateSeasonRules152["terra-novabadet"],today);
 assert.deepEqual(melonen,terra);assert.equal(melonen.prices.length,1);
 assert.ok(melonen.prices[0].includes("Gotlandshem"));
 assert.ok(melonen.terms[2].includes("grupper 2026 omfattas inte"));
 assert.equal(isPrivateSeasonRule152("gustavsvik","gustavsvik",privateSeasonRules152["gustavsvik-sommarbadet"]),false);
});
