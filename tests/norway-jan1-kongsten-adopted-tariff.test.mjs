import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {kongstenAdultTariffUrl,framsiktTariffEvidence,readFramsiktTariff} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-kongstenbadet",rule=nordicTicketReviews.get(id).find(r=>r.url===kongstenAdultTariffUrl);
const at="2027-01-01T03:42:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const decision="3c704d9b356e28f4dd1494ee21f867c93dddbdc9d4aa9a6d6dffd8ebc7382d53";
const plan=kongstenAdultTariffUrl.split("#")[0],tableName="feemangementcitylevel-5561-15958";
const municipal='<main><h1>Budsjett 2027 og økonomiplan 2027-2030</h1><p>Bystyret vedtar budsjett 2027 og økonomiplan 2027-2030 i sitt møte 10. desember.</p><a href="'+plan+'#/">Her kan du lese kommunedirektørens forslag</a></main>';
const title={documentTitle1:"Budsjett 2027 og økonomiplan 2027-2030",documentTitle2:"Fredrikstad kommune"};
const chapter='<section id="t-337" tooltiptext="Offentlig bad"><div role="heading">Offentlig bad</div></section><section id="t-341" tooltiptext="Kongstenbadet svømmehall og friluftsbadet"><div role="heading">Kongstenbadet svømmehall og friluftsbadet</div><div type="table" dataid="/summary/feesmanagemant/'+tableName+'"></div></section>';
const cols=["Gebyr","Enhet","Sats 2026","Sats 2027","Merknad"];
const table={caption:"Gebyrliste",tableName,type:"table",column:cols.map((title,i)=>({title,field:"column"+i})),
 data:[["01. Enkeltbillett, voksen","","115","120",""],["02. Enkeltbillett friluftsbadet, voksen","","125","130",""]]
 .map(r=>Object.fromEntries(r.map((v,i)=>["column"+i,'<span class="content2 left">'+v+'</span>'])))};
test("Kongstenbadet's final decision and correct named indoor row are required",()=>{
  assert.ok(framsiktTariffEvidence(kongstenAdultTariffUrl,municipal,title,chapter,table,decision).length);
  assert.throws(()=>framsiktTariffEvidence(kongstenAdultTariffUrl,municipal,title,chapter,table,"draft"));
  assert.throws(()=>framsiktTariffEvidence(kongstenAdultTariffUrl,municipal,title,chapter.replaceAll("Offentlig bad","Other venue"),table,decision));
});
test("Replace only the exact old 2026 tariff with the verified ordinary adult indoor rate",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  s.admission=[structuredClone(rule.previous)];
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission[0].prices,["Voksen 120 kr"]);
  s.admission=[{...rule.previous,prices:["uavhengig pris"]}];
  assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Kongstenbadet previous admission is explicitly 2026",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.deepEqual(s.admission,[rule.previous]);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live final Fredrikstad decision and exact indoor adult tariff row agree",async()=>{
  const bytes=await readFramsiktTariff(kongstenAdultTariffUrl);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(bytes.toString().includes(proof));
  const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  s.admission=[structuredClone(rule.previous)];
  applyNordicReviewedArticle(page,s,bytes,at);assert.equal(s.admission[0].url,rule.url);
});
