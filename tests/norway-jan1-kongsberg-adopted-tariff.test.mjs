import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {kongsbergTariffUrl,framsiktTariffEvidence,readFramsiktTariff} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket,retirePublishedKongsbergPriceNote} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-kongsberg-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.url===kongsbergTariffUrl);
const at="2027-01-01T03:40:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const decision="17ea47e85292941a24150a3086de8f2f6185fc6ee79c102ebf7351f4596accdb",submission="2c4c904ebd131bfc2fffa5a763b650eec743d913a479c49105647df281d86391";
const plan=kongsbergTariffUrl.split("#")[0],tableName="feemangementcitylevel-7950-24126";
const municipal='<main><h1>Budsjettprosess 2027</h1><p>Budsjettet skal til sluttbehandling i kommunestyret 9. desember.</p><a href="'+plan+'">Se budsjettforslaget i Framsikt her</a></main>';
const title={documentTitle1:"Handlings- og økonomiplan 2027-2030",documentTitle2:"Kommunedirektørens forslag"};
const section=(id,label,data="")=>'<section id="'+id+'" tooltiptext="'+label+'"><div role="heading">'+label+'</div>'+data+'</section>';
const chapter=section("t-29","Kultur og velferd")+section("t-31","Bibliotek")+section("t-34","Kulturskole")+
  section("t-37","Svømmehall",'<div type="table" dataid="/summary/feesmanagemant/'+tableName+'"></div>');
const rows=[["Billett, barn og pensjonister, også morgenbading","","65","70","8%",""],["Billett, morgenbading voksne","","65","70","8%",""],
["Billett, voksne","","130","140","8%",""],["Dusj utenom svømmehallens åpningstider","","65","70","8%",""],
["Familiebillett for 2 voksne og inntil 3 barn","","260","270","4%",""],["Halvårskort svømmehall, barn, pensjonister, morgenbading","","1350","1350","0%",""]];
const cols=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i %","Merknad"];
const table={caption:"Gebyrliste",tableName,type:"table",column:cols.map((title,i)=>({title,field:"column"+i})),
 data:rows.map(r=>Object.fromEntries(r.map((v,i)=>["column"+i,'<span class="content2 left">'+v+'</span>'])))};
test("Kongsberg proposal does not become an adopted tariff without the exact independent final decision and case submission",()=>{
  assert.ok(framsiktTariffEvidence(kongsbergTariffUrl,municipal,title,chapter,table,decision,submission).length);
  assert.throws(()=>framsiktTariffEvidence(kongsbergTariffUrl,municipal,title,chapter,table,decision,"draft"));
  assert.throws(()=>framsiktTariffEvidence(kongsbergTariffUrl,municipal,title,chapter,table,"draft",submission));
  assert.throws(()=>framsiktTariffEvidence(kongsbergTariffUrl,municipal,title,chapter.replace("Kultur og velferd","Other facility"),table,decision,submission));
});
test("Kongsberg adopted prices are exact, scoped, additive and date bounded",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  assert.equal(nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule)).readDocument,readFramsiktTariff);
  s.visit.notes.push(rule.retiredPriceNote);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
  assert.ok(s.visit.notes.includes(rule.remainingNote));
  s.visit.notes.push(rule.retiredPriceNote);
  assert.ok(retirePublishedKongsbergPriceNote({market:"no",facilities:[f]},at));
  assert.ok(!s.visit.notes.includes(rule.retiredPriceNote));
  s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Kongsberg admission was unknown; retire only obsolete price warning",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.ok(!s.admission?.length);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.ok(s.visit.notes.includes(rule.remainingNote));
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live final Kongsberg case, attached submission and adopted tariff table agree",async()=>{
  const bytes=await readFramsiktTariff(kongsbergTariffUrl);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(bytes.toString().includes(proof));
  const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  applyNordicReviewedArticle(page,s,bytes,at);assert.equal(s.admission[0].url,rule.url);
});
