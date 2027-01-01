import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,rakkestadTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket,retirePublishedRakkestadPriceNote} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-rakkestad-folkebad",rule=nordicTicketReviews.get(id).find(r=>r.url===rakkestadTariffUrl);
const at="2027-01-01T02:45:00Z";
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=rakkestadTariffUrl.split("#")[0];
const minutes="/download/18.580f3e481a23a662a9b232b/1796997167197/Samlet%20saksfremstilling%20(endelig)%20-%20Budsjett%202027%20og%20%C3%98konomiplan%202027%20-%202030.PDF";
const resolutionHash="6207c7116b9046a7b00120d323a944d3d111a2a45d71eb6bf3d2947ef3670d89";
const tableName="feemangementcitylevel-5636-16062",label="Badet";
const columns=["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"];
const municipal=(link=minutes)=>`<main><h1>Budsjett 2027 og økonomiplan 2027 - 20230 vedtatt</h1><p>Rakkestad kommunestyre vedtok Budsjett 2027 og Økonomiplan 2027 – 2030, torsdag 10. desember 2026.</p><a href="${plan}#/">Budsjett</a><a href="${link}">Samlet saksfremstilling</a></main>`;
const chapter=`<section id="t-34" tooltiptext="${label}"><div role="heading">${label}</div><div type="table" dataid="/summary/feesmanagemant/${tableName}"></div></section>`;
const title={documentTitle1:"Budsjett 2027 og Økonomiplan 2027-2030",documentTitle2:"Kommunedirektørens forslag"};
const tariff=()=>({caption:"Gebyrliste",tableName,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),data:[
  ["Barn","40","45","5","13%",""],["Barn under 1 år","0","0","0","0%",""],
  ["Familiebillett","180","200","20","11%","2 voksne og 2 barn"],["Honnør","40","45","5","13%",""],
  ["Klippekort barn/honnør ( 12 klipp)","450","450","0","0%",""],["Klippekort barn/honnør ( 24 klipp)","850","850","0","0%",""],
  ["Klippekort voksen ( 12 klipp)","850","850","0","0%",""],["Klippekort voksen ( 6 klipp)","500","500","0","0%",""],
  ["Ledsagerbilett","0","0","0","0%","Ledsager og bruker må ankomme sammen"],["Skoleelev t.o.m videregående skole","40","40","0","0%",""],["Voksen","90","90","0","0%",""],
].map(row=>Object.fromEntries(row.map((v,i)=>["column"+i,`<span class="content2 ${i>=1&&i<=4?"right":"left"}">${v}</span>`])))});
const evidence=(doc=municipal(),data=tariff(),hash=resolutionHash)=>framsiktTariffEvidence(rule.url,doc,title,chapter,data,hash);
test("The linked proposal is not an adopted price without the exact independent council decision",()=>{
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  assert.throws(()=>evidence(municipal(),tariff(),"different minutes"));
  assert.throws(()=>evidence(municipal("/draft.pdf")));
  assert.throws(()=>evidence(municipal().replace("vedtok","foreslo")));
  const wrong=tariff();wrong.column[2].title="Sats 2028";assert.throws(()=>evidence(municipal(),wrong));
  const price=tariff();price.data[10].column2='<span class="content2 right">100</span>';
  assert.notEqual(createHash("sha256").update(evidence(municipal(),price)).digest("hex"),rule.digest);
});
test("Rakkestad's adopted prices fill an empty ordinary offer and retire only its exact old-price warning",()=>{
  const f=seed(),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
  delete s.admission;s.visit={notes:[rule.retiredPriceNote,"Other guidance"],links:[]};s.sources.visit={url:rule.website,checkedAt:"2026-12-31T10:37:52.501Z"};
  const before=structuredClone(s);
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T02:28:29.896Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page.readDocument);
  applyNordicReviewedArticle(page,s,evidence(),at);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
  assert.deepEqual(s.visit.notes,[rule.remainingNote,"Other guidance"]);
  before.admission=s.admission;before.visit.notes=s.visit.notes;assert.deepEqual(s,before);
  s.visit.notes.push(rule.retiredPriceNote);
  assert.ok(retirePublishedRakkestadPriceNote({market:"no",facilities:[f]},at));
  assert.deepEqual(s.visit.notes,[rule.remainingNote,"Other guidance"]);
  s.visit.notes.push(rule.retiredPriceNote);
  const old=structuredClone(s.admission);s.admission=[{...old[0],url:rule.website}];
  assert.ok(!retirePublishedRakkestadPriceNote({market:"no",facilities:[f]},at));
  assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.ok(s.visit.notes.includes(rule.retiredPriceNote));
  s.admission=old;assert.ok(!retirePublishedRakkestadPriceNote({market:"no",facilities:[f]},"2027-01-02T02:45:01Z"));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Rakkestad is missing admission; approved source fills price with exact note correction",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.ok(!s.admission?.length);assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.ok(!s.visit.notes.includes(rule.retiredPriceNote));assert.ok(s.visit.notes.includes(rule.remainingNote));
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live adopted municipal notice, final council decision and fee table match all scoped proof",async()=>{
  const observed=await readFramsiktTariff(rule.url);
  assert.equal(createHash("sha256").update(observed).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(observed.toString().includes(proof));
});
