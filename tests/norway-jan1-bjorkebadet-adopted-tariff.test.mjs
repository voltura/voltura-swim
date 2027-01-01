import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,bjorkebadetTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-bjorkebadet",rule=nordicTicketReviews.get(id).find(r=>r.url===bjorkebadetTariffUrl);
const at="2027-01-01T02:45:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=bjorkebadetTariffUrl.split("#")[0],t="feemangementcitylevel-3846-11096";
const municipal=`<main><h1>Kommunestyrets vedtatte budsjett og økonomiplan for 2027</h1><p>Kommunestyret i Aurskog-Høland vedtok 9. desember årsbudsjettet for 2027 og økonomiplanen for 2027–2030.</p><a href="${plan}">Budsjett</a></main>`;
const title={documentTitle1:"Økonomiplan 2027-2030 Kommunestyrets vedtak",documentTitle2:""};
const chapter=`<section id="t-43" tooltiptext="Bjørkebadet "><h2 role="heading">Bjørkebadet </h2><div type="table" dataid="/summary/feesmanagemant/${t}"></div></section>`;
const columns=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"];
const data=[
  ["Enkeltbillett barn, ungdom","70","70","0","0%"],["Enkeltbillett familie (inntil fem personer)","380","390","10","3%"],
  ["Enkeltbillett student, honnør","90","95","5","6%"],["Enkeltbillett voksen","130","135","5","4%"],
  ["Klippekort honnør 25 klipp","1 700","1 800","100","6%"],["Klippekort barn og unge 12 klipp","800","830","30","4%"],
  ["Klippekort barn og unge 25 klipp","1 400","1 450","50","4%"],["Klippekort student, honnør og pasient 12 klipp","900","940","40","4%"],
  ["Klippekort svømmekurs 10 ganger med søskenmoderasjon","350","370","20","6%"],["Klippekort voksen, 12 klipp","1 400","1 450","50","4%"],
  ["Klippekort voksen, 25 klipp","2 800","2 900","100","4%"],["Leie av baner 25 basseng, pris pr.bane pr.time","370","390","20","5%"],
  ["Leie av varmtvannsbasseng, pr.time","2 600","2 700","100","4%"],["Månedskort barn, ungdom","230","240","10","4%"],
  ["Månedskort honnør, student","380","400","20","5%"],["Månedskort voksen","470","490","20","4%"],
  ["Sesongkort barn, ungdom","1 900","2 000","100","5%"],["Sesongkort familie ( inntil fem, personer )","9 300","9 500","200","2%"],
  ["Sesongkort student, honnør","2 100","2 200","100","5%"],["Sesongkort voksne","3 700","3 850","150","4%"],
  ["Vanngym kursavgift drop in - medlemmer","85","85","0","0%"],
];
const tariff=()=>({caption:"Betalingsregulativ",tableName:t,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),
 data:data.map(([name,old,value,change,percentage])=>Object.fromEntries([name,"",old,value,change,percentage,"",""].map((v,i)=>["column"+i,`<span class="content2 ${i>=2&&i<=5?"right":"left"}">${v}</span>`])))});
const evidence=(doc=municipal,d=title,fees=tariff())=>framsiktTariffEvidence(rule.url,doc,d,chapter,fees);
test("The Bjørkebadet tariff pins final municipal adoption, exact published plan, table identity and current year",()=>{
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  assert.throws(()=>evidence(municipal.replace("vedtok","foreslo")));
  assert.throws(()=>evidence(municipal,{...title,documentTitle1:"Kommunedirektørens forslag"}));
  const wrong=tariff();wrong.column[3].title="Sats 2026";assert.throws(()=>evidence(municipal,title,wrong));
  const caption=tariff();caption.caption="Gebyrliste";assert.throws(()=>evidence(municipal,title,caption));
  const price=tariff();price.data[3].column3='<span class="content2 right">150</span>';
  assert.notEqual(createHash("sha256").update(evidence(municipal,title,price)).digest("hex"),rule.digest);
});
test("Bjørkebadet ordinary single admission is scoped and non-overwriting",()=>{
  const f=seed(),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T02:41:36.650Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  const before=structuredClone(s);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
  before.admission=s.admission;assert.deepEqual(s,before);
  s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Bjørkebadet is missing its ordinary admission, now verified",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.ok(!s.admission?.length);assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live adopted Bjørkebadet plan and exact current table agree",async()=>{
  const observed=await readFramsiktTariff(rule.url);
  assert.equal(createHash("sha256").update(observed).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(observed.toString().includes(proof));
});
