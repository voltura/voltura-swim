import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
import {outdoorStandingRules153,outdoorStandingReceipts153,isOutdoorStandingRule153,inactiveLegacyOutdoor153,parseOutdoorStandingArticle153,kostaStandingScopeDigest160} from "../scripts/swedish-outdoor-standing-admission-153.mjs";
const today="2027-01-02",stamp="2027-01-02T12:30:00Z";
const exact=id=>{const r=outdoorStandingReceipts153[id],rule=outdoorStandingRules153[id];return {canonical:r.canonical??rule.url,title:r.title,digest:r.digest,text:r.proofs.join(" ")};};
for(const [id,rule] of Object.entries(outdoorStandingRules153)){
 test(id+" standing admission is exact source, scope and pre-season only",()=>{
  assert.deepEqual(rules[id].at(-1),rule);
  assert.ok(isOutdoorStandingRule153(id,id,rule));
  assert.equal(isOutdoorStandingRule153("other",id,rule),false);
  assert.equal(isOutdoorStandingRule153(id,"other",rule),false);
  const a=exact(id),offer=parseOutdoorStandingArticle153(a,rule,today);
  assert.equal(offer.prices.length,rule.requiredPriceRows);assert.equal(offer.terms.length,rule.requiredTermRows);
  assert.ok(offer.terms.join(" ").includes("2027"));assert.ok(offer.terms.join(" ").includes("Kontrollera"));
  assert.throws(()=>parseOutdoorStandingArticle153({...a,digest:"0".repeat(64)},rule,today),/Changed/);
  assert.throws(()=>parseOutdoorStandingArticle153({...a,canonical:"https://other.test/"},rule,today),/Changed/);
  assert.throws(()=>parseOutdoorStandingArticle153({...a,text:"Different source"},rule,today),/Changed/);
  assert.throws(()=>parseOutdoorStandingArticle153(a,rule,"2026-12-31"),/period/);
  assert.throws(()=>parseOutdoorStandingArticle153(a,rule,"2027-06-01"),/period/);
 });
 test(id+" expiry and wrong destination never read standing offer",async()=>{
  let reads=0;const read=async()=>{reads++;throw Error("unexpected");},safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
  for(const [fId,day] of [[id,"2027-06-01"],[id,"2026-12-31"],["wrong",today]]){
   const s={id};await refreshAdmission([{id:fId,name:fId,sections:[s]}],{[id]:[rule]},new Map(),read,safe,day+"T12:00:00Z",day);
   assert.equal(s.admission,undefined);
  }
  assert.equal(reads,0);
  const prior={id,admission:[{url:rule.url,title:rule.title,checkedAt:stamp,prices:["Old fee"],terms:[]}]},s={id};
  await refreshAdmission([{id,name:id,sections:[s]}],{[id]:[rule]},new Map([[id,prior]]),async()=>'<html><head><title>different</title></head><body>Wrong</body></html>',safe,stamp,today);
  assert.equal(s.admission,undefined);
 });
}
test("Old fixed 2026 tariff adapters are retained exactly and excluded only after expiry",()=>{
 const torse=rules.torsebrobadet[0],huarod=rules.huarodsbadet[0];
 assert.deepEqual(torse,{url:"https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/torsebrobadet.4930.html",title:"Dagsentré (2026)",selector:'table:has(tr:contains("Barn 0–17 år"))',rows:"tr",prices:true,priceRows:"^(?:Vuxen|Barn 0[–-]17 år)\\b",requiredPriceRows:2,validTo:"2026-12-31"});
 assert.equal(huarod.title,"Priser och badentré");assert.equal(huarod.validFrom,"2026-04-20");assert.equal(huarod.validTo,"2026-12-31");assert.equal(huarod.requiredPriceRows,3);
 for(const [id,r] of [["torsebrobadet",torse],["huarodsbadet",huarod]]){
  assert.equal(inactiveLegacyOutdoor153(id,id,r,"2026-12-31"),false);
  assert.equal(inactiveLegacyOutdoor153(id,id,r,today),true);
  assert.equal(inactiveLegacyOutdoor153("wrong",id,r,today),false);
 }
});
test("Böda accommodation and Hassela age waiver never imply free public admission",()=>{
 const boda=parseOutdoorStandingArticle153(exact("boda-sands-badland"),outdoorStandingRules153["boda-sands-badland"],today);
 assert.equal(boda.prices.length,1);assert.ok(boda.prices[0].includes("vecka 33–34"));assert.ok(boda.terms[0].includes("inte uttryckligen daterat 2027"));assert.ok(boda.terms[2].includes("separat biljett"));
 const hassela=parseOutdoorStandingArticle153(exact("hassela-aventyrsland"),outdoorStandingRules153["hassela-aventyrsland"],today);
 assert.equal(hassela.prices.length,2);assert.ok(!hassela.prices.some(p=>/620|450/.test(p)));assert.ok(hassela.terms[0].includes("ännu inte bekräftade"));
});
test("2027 Slite booking and standing lodging terms never claim free admission for day visitors",()=>{
 const slite=parseOutdoorStandingArticle153(exact("slite-strand-resort-pool"),outdoorStandingRules153["slite-strand-resort-pool"],today);
 assert.ok(slite.prices[0].includes("första timmen"));
 assert.ok(slite.terms[1].includes("betald fast solsäng"));
 assert.equal(rules["slite-strand-resort-pool"][0].url,"https://booking-legacy.caspeco.net/public/webBooking?system=se_sligot3&unitId=13&v=1");
 const molle=parseOutdoorStandingArticle153(exact("first-camp-molle-utebad"),outdoorStandingRules153["first-camp-molle-utebad"],today);
 assert.ok(molle.terms[1].includes("Under 2026"));
 assert.ok(molle.terms[1].includes("inte uttryckligen bekräftade"));
 assert.ok(molle.terms[2].includes("Inget aktuellt pris"));
 const overkalix=parseOutdoorStandingArticle153(exact("overkalix-camping-utebad"),outdoorStandingRules153["overkalix-camping-utebad"],today);
 assert.ok(overkalix.terms[1].includes("separata dagskort"));
 assert.ok(overkalix.terms[1].includes("belopp framgår inte"));
 const vastervik=parseOutdoorStandingArticle153(exact("vastervik-resort-upplevelsebad"),outdoorStandingRules153["vastervik-resort-upplevelsebad"],today);
 assert.ok(vastervik.prices[0].includes("längre än sju nätter"));
 assert.ok(vastervik.terms[1].includes("separat entré"));
 assert.ok(vastervik.terms[2].includes("Inget belopp"));
 assert.ok(!vastervik.prices.some(p=>/100|160|465|410/u.test(p)));
});

test("Parken, Lundegård and Saxnäs preserve exact scopes and no current historical amounts",()=>{
 const get=id=>parseOutdoorStandingArticle153(exact(id),outdoorStandingRules153[id],today);
 const p=get("parkenbadet");assert.ok(p.prices[0].includes("när badet är öppet"));assert.ok(p.terms[2].includes("mot intyg"));
 const l=get("lundegards-beachpool");assert.deepEqual(l.prices,["Barn under 2 år: kostnadsfritt tillsammans med en vuxen"]);assert.ok(l.terms[2].includes("inte bekräftade för 2027"));
 const s=get("sydpoolen-saxnas");assert.ok(s.prices[0].includes("Campingbokning 7 nätter"));assert.ok(s.terms[1].includes("inte generellt"));assert.ok(s.terms[2].includes("märkt 2026"));
});

test("Kosta Lodge bounded normalized offer digest ignores the separate Safari footer but not changes inside the offered stay",()=>{
 const a={headings:["Ställplatser","Kosta Safariparks ställplats"],text:"Ställplatser Ställ husbilen mitt i småländska glasriket! Verified pool rules. Kosta Safariparks ställplats Other property footer."};
 const digest=kostaStandingScopeDigest160(a);assert.equal(digest.length,64);
 assert.equal(kostaStandingScopeDigest160({...a,text:a.text.replace("Other property footer","Updated Safari unrelated info")}),digest);
 assert.notEqual(kostaStandingScopeDigest160({...a,text:a.text.replace("Verified pool rules","Pool inclusion changed")}),digest);
 assert.equal(kostaStandingScopeDigest160({...a,headings:["Ställplatser","Other destination"]}),undefined);
 assert.equal(kostaStandingScopeDigest160({...a,text:a.text+" Kosta Safariparks ställplats"}),undefined);
 assert.equal(kostaStandingScopeDigest160({...a,text:"Other offer "+a.text}),undefined);
 const rule=outdoorStandingRules153["kosta-lodge-poolomrade"];
 assert.throws(()=>parseOutdoorStandingArticle153({...exact("kosta-lodge-poolomrade"),...a,digest:"0".repeat(64)},rule,today),/Changed/);
});
