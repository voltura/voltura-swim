import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {tysvertunetAccessUrl,tysvertunetTicketUrl,tysvertunetFacilitiesUrl,tysvertunetAccessProjection,readTysvertunetAccess} from "../scripts/norwegian-tysvertunet-access.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-tysvaertunet-badeanlegg",rule=nordicVisitorReviews.get(id).find(r=>r.url===tysvertunetAccessUrl),pass=nordicTicketReviews.get(id).find(r=>r.url===tysvertunetTicketUrl);
const at="2027-01-01T08:50:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const html=(url,title,heading,proof)=>`<html><head><title>${title}</title><link rel="canonical" href="${url}"></head><body><main><h1>${heading}</h1><p>${proof.join(" ")}</p></main></body></html>`;
const docs=[
  html(tysvertunetAccessUrl,"Tysværtunet Badeanlegg - Fjord Norway","Tysværtunet Badeanlegg",[rule.amenities.accessible,"I Tysværtunet badeanlegg er det to basseng","Adresse: Aksdalsvegen 157 5570 AKSDAL","Nettside: www.tysvertunet.kulturhus.no"]),
  html(tysvertunetTicketUrl,"Tysværtunet kulturhus | Info om billettkjøp","Informasjon om billettkjøp",["Billetter til bading kjøpes på nett - i appen eBillett eller på vår nettside: www.tysvertunet.kulturhus.no/bad","Det er tilgang for rullestoler i alle våre lokaler, men begrenset med plasser for dette i kinosalene."]),
  html(tysvertunetFacilitiesUrl,"Tysværtunet kulturhus | Om våre tilbud","Tysværtunet badeanlegg",["25 meter basseng - 30 grader Barnebasseng med strandsone - 34 grader","Garderober er delt i dame, herre og familiegarderobe.","Dette er en badetid som er åpen for alle aldre."]),
];
test("Tysværtunet accessible changing room requires exact venue and current operator public bathing",()=>{
  const data=tysvertunetAccessProjection(rule.url,docs);assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
  for(let i=0;i<docs.length;i++){const bad=[...docs];bad[i]=bad[i].replace("<p>","<p hidden>");assert.throws(()=>tysvertunetAccessProjection(rule.url,bad));}
  assert.throws(()=>tysvertunetAccessProjection("https://example.invalid",docs));
  const f=seed(),s=f.sections[0],before=structuredClone(s);
  const pages=nordicReviewedArticles("no",f,at,true),page=pages.find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,readTysvertunetAccess);
  applyNordicReviewedArticle(page,s,data,at);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/bassengheis, rampe ned i vannet.*ikke bekreftet/u);
  before.amenities.accessible=structuredClone(s.amenities.accessible);assert.deepEqual(s,before);
  s.reservationOnly=false;assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
});
test("Ordinary two-pool proof uses a separate owner article without shadowing the exact accessibility projection",()=>{
  const f=seed(),s=f.sections[0],at="2027-01-02T02:00:00Z";
  const ordinary=nordicVisitorReviews.get(id).find(r=>r.norwegianOrdinaryPoolValidTo&&r.sectionId===id);
  assert.equal(ordinary.url,tysvertunetFacilitiesUrl);
  assert.equal(ordinary.digest,"50d2da2e5189b1b98ac0aadfdba1a7a09cdf7584b287e249ed28e646386a5e00");
  assert.notEqual(ordinary.url,rule.url);assert.notEqual(ordinary.digest,rule.digest);
  const pages=nordicReviewedArticles("no",f,at,true),accessPage=pages.find(p=>p.rules.includes(rule)),poolPage=pages.find(p=>p.rules.includes(ordinary));
  assert.equal(accessPage.readDocument,readTysvertunetAccess);
  assert.ok(!accessPage.rules.includes(ordinary));
  assert.ok(poolPage&&!poolPage.readDocument&&!poolPage.rules.includes(rule));
  assert.deepEqual(s.amenities.hotTub,{available:null});
  const data=tysvertunetAccessProjection(rule.url,docs);assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
  applyNordicReviewedArticle(accessPage,s,data,at);
  assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.amenities.hotTub,{available:null});
});
test("Tysværtunet only publishes current counter-purchased period passes and never ordinary entry",()=>{
  const f=seed(),s=f.sections[0],before=structuredClone(s);s.admission=[];before.admission=[];
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},pass,at));
  assert.ok(recordNordicTicket(s,pass,{url:pass.url,checkedAt:pass.checkedAt}));
  assert.deepEqual(s.admission[0].prices,["13 klipp – voksen 1 200 kr, barn/honnør 800 kr","Årskort – voksen 3 700 kr, barn/honnør 2 500 kr"]);
  assert.match(s.admission[0].terms[0],/Ordinær enkeltbillett.*avklares/);
  before.admission=structuredClone(s.admission);assert.deepEqual(s,before);
  assert.ok(!recordNordicTicket(s,pass,{url:pass.url,checkedAt:pass.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Tysværtunet missing accessibility and passes resolved without unrelated changes",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
  assert.ok(s.amenities.accessible?.available==null&&!s.admission?.length);
  for(const entry of [rule,pass])assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},entry,at));
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.ok(recordNordicTicket(s,pass,{url:pass.url,checkedAt:pass.checkedAt}));
  before.admission=structuredClone(s.admission);before.amenities.accessible=structuredClone(s.amenities.accessible);assert.deepEqual(s,before);
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact region and operator articles plus current published pass tariff",async()=>{
  assert.equal(createHash("sha256").update(await readTysvertunetAccess(rule.url)).digest("hex"),rule.digest);
  const r=await fetch(pass.url,{signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);assert.equal(r.url,pass.url);
  const a=reviewedArticleFingerprint(await r.text(),pass.url);assert.equal(a.digest,pass.digest);for(const p of pass.proofs)assert.ok(a.text.includes(p));
});
