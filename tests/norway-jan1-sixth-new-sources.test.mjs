import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {framsiktTariffEvidence,readFramsiktTariff,nesTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T02:25:00Z";
const ids=["no-ortun","no-sarpsborg-svommehall","no-finnsnes-folkebad","no-kjenn-folkebad","no-nordby-svommehall","no-voldabadet"];
const rules=norwegianVisitorReviews.filter(r=>ids.includes(r.sectionId)&&r.checkedAt>="2027-01-01T02:10:00Z"&&r.checkedAt<=at);
const tariff=nordicTicketReviews.get("no-nes-svommehall").find(r=>r.url===nesTariffUrl);
const get=(c,r)=>{const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId));return {facility,section:facility.sections.find(s=>s.id===r.sectionId)};};
const source=r=>({url:r.url,checkedAt:r.checkedAt});
test("Six independent Norwegian sources add seven scoped amenity facts without changing other fields",()=>{
  assert.equal(rules.length,6);assert.equal(rules.reduce((n,r)=>n+Object.keys(r.amenities).length,0),7);
  const laterFinite=norwegianVisitorReviews.filter(r=>ids.includes(r.sectionId)&&r.checkedAt>at&&r.norwegianCoolPoolValidTo);
  assert.deepEqual(laterFinite.map(r=>r.sectionId).sort(),["no-kjenn-folkebad","no-nordby-svommehall","no-sarpsborg-svommehall"]);
  for(const later of laterFinite){
    assert.deepEqual(later.absent,["hotTub"]);assert.equal(later.norwegianCoolPoolValidTo,"2027-06-30");
    assert.ok(later.checkedAt>at);
  }
  for(const rule of rules){
    const original=get(seed,rule),facility=structuredClone(original.facility),section=facility.sections.find(s=>s.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,original,rule,at),rule.sectionId);
    assert.ok(!isNordicReviewDestination("no",facility,section,original,rule,new Date(Date.parse(rule.checkedAt)-1).toISOString()));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,original,rule,at));
    assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.url===rule.url&&p.rules.includes(rule)));
    for(const key of Object.keys(rule.amenities))section.amenities[key]={available:null};
    const before=structuredClone(facility);
    assert.ok(recordNordicVisitorFacts(section,rule,source(rule)));
    for(const key of Object.keys(rule.amenities)){
      assert.deepEqual(section.amenities[key],{available:true,source:source(rule),guidance:rule.amenityGuidance[key]});
      before.sections.find(s=>s.id===section.id).amenities[key]=section.amenities[key];
    }
    assert.deepEqual(facility,before);
    assert.ok(!recordNordicVisitorFacts(section,rule,source(rule)));
    for(const key of Object.keys(rule.amenities)){
      const independent={available:true,source:{url:section.website,checkedAt:at}};
      section.amenities[key]=independent;
      assert.ok(!recordNordicVisitorFacts(section,rule,source(rule)));assert.deepEqual(section.amenities[key],independent);
    }
  }
});
const municipalUrl="https://www.nes.kommune.no/tjenester/okonomi-skatt-og-avgifter/handlingsplan-med-okonomiplan-og-budsjett/";
const parentPlan=nesTariffUrl.split("#")[0];
const columns=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"];
const tableName="feemangementcitylevel-4983-14090";
const municipal=label=>`<main><h1>Økonomiplan og budsjett</h1><h2>${label}</h2><a href="${parentPlan}#/">Økonomiplan 2027-2030 med budsjett 2027</a></main>`;
const chapter=label=>`<section id="t-83" tooltiptext="${label}"><div role="heading">${label}</div></section><section id="t-87" tooltiptext="Enkeltbillett"><div role="heading">Enkeltbillett</div><div type="table" dataid="/summary/feesmanagemant/${tableName}"></div></section>`;
const title={documentTitle1:"Økonomiplan 2027-2030 med budsjett 2027",documentTitle2:""};
const table=()=>({caption:"Gebyrliste",tableName,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),data:[
  ["Barn 3 - 17 år enkeltbillett","Pris per billett","87","90","3","3%","",""],
  ["Student / honnør enkeltbillett","Pris per billett","122","130","8","7%","",""],
  ["Voksen enkeltbillett","Pris per billett","158","165","7","4%","",""],
].map(row=>Object.fromEntries(row.map((v,i)=>["column"+i,`<span class="content2 ${i>=2&&i<=5?"right":"left"}">${v}</span>`])))});
const adopted="Vedtatt økonomiplan for 2027-2030 med budsjett for 2027 - verbalforslag";
const makeEvidence=(doc=municipal(adopted),section=chapter("Nes svømmehall"),data=table())=>framsiktTariffEvidence(nesTariffUrl,doc,title,section,data);
test("Nes approved ordinary tariff pins adoption, table ancestry and price columns, ignoring decorative trend markup",()=>{
  const b=makeEvidence();assert.ok(b.toString().includes(municipalUrl));assert.equal(createHash("sha256").update(b).digest("hex"),tariff.digest);
  assert.throws(()=>makeEvidence(municipal("Forslag til økonomiplan")));
  assert.throws(()=>makeEvidence(municipal(adopted),chapter("Nes kulturhus")));
  assert.throws(()=>makeEvidence(municipal(adopted),chapter("Nes svømmehall").replace("t-87","t-88")));
  const wrong=table();wrong.column[3].title="Sats 2028";assert.throws(()=>makeEvidence(municipal(adopted),chapter("Nes svømmehall"),wrong));
  const trend=table();trend.data[0].column6='<span class="content2 left"><i data-test="not retained"></i></span>';
  assert.ok(makeEvidence(municipal(adopted),chapter("Nes svømmehall"),trend).equals(b));
  const badTrend=table();badTrend.data[0].column6='<span class="content2 left">additional price</span>';
  assert.throws(()=>makeEvidence(municipal(adopted),chapter("Nes svømmehall"),badTrend));
  const altered=table();altered.data[2].column3='<span class="content2 right">199</span>';
  assert.notEqual(createHash("sha256").update(makeEvidence(municipal(adopted),chapter("Nes svømmehall"),altered)).digest("hex"),tariff.digest);
});
test("Nes tariff is current only after review, scoped to ordinary tickets and preserves independent prices",()=>{
  const original=get(seed,tariff),facility=structuredClone(original.facility),section=facility.sections.find(s=>s.id===tariff.sectionId);
  delete section.admission;
  assert.ok(isNordicReviewDestination("no",facility,section,original,tariff,at));
  assert.ok(!nordicReviewedArticles("no",facility,new Date(Date.parse(tariff.checkedAt)-1).toISOString(),true).some(p=>p.rules.includes(tariff)));
  assert.ok(!nordicReviewedArticles("no",facility,tariff.until,true).some(p=>p.rules.includes(tariff)));
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(tariff));assert.ok(page.readDocument);
  const old=structuredClone(section);
  applyNordicReviewedArticle(page,section,makeEvidence(),at);
  assert.deepEqual(section.admission,[{...tariff.offer,url:tariff.url,checkedAt:at}]);
  assert.deepEqual(section.admission[0].prices,["Voksen 165 kr","Barn 3–17 år 90 kr","Student/honnør 130 kr"]);
  old.admission=section.admission;assert.deepEqual(section,old);
  section.admission=[{...tariff.offer,url:section.website,checkedAt:at}];
  const independent=structuredClone(section.admission);
  assert.equal(recordNordicTicket(section,tariff,source(tariff)),false);
  assert.deepEqual(section.admission,independent);
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual source snapshot gains seven amenity fields and one admission without other changes",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const {facility,section}=get(c,rule);assert.ok(isNordicReviewDestination("no",facility,section,get(seed,rule),rule,at));
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key]?.available??null,null,`${rule.sectionId}:${key}`);
    assert.ok(recordNordicVisitorFacts(section,rule,source(rule)));
  }
  const {facility,section}=get(c,tariff);assert.ok(isNordicReviewDestination("no",facility,section,get(seed,tariff),tariff,at));
  assert.ok(!section.admission?.length);assert.ok(recordNordicTicket(section,tariff,source(tariff)));
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live independent operator facts and adopted municipal tariff reproduce reviewed evidence",async()=>{
  for(const rule of rules){
    const {facility}=get(seed,rule),copy=structuredClone(facility),section=copy.sections.find(s=>s.id===rule.sectionId),page=nordicReviewedArticles("no",copy,at,true).find(p=>p.rules.includes(rule));
    for(const key of Object.keys(rule.amenities))section.amenities[key]={available:null};
    const raw=await fetchNordicSource(rule.url,{retries:0});applyNordicReviewedArticle(page,section,raw,at);
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key].available,true);
  }
  const response=await readFramsiktTariff(nesTariffUrl);
  assert.equal(createHash("sha256").update(response).digest("hex"),tariff.digest);
  for(const proof of tariff.proofs)assert.ok(response.toString().includes(proof));
});
