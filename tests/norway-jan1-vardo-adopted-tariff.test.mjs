import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,vardoTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-vardo-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.url===vardoTariffUrl);
const at="2027-01-01T02:45:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=vardoTariffUrl.split("#")[0],t="feemangementcitylevel-5019-14208";
const decision="6f5df3af8b4c8c0a0ec291437788f3c81810759064f68988b2825436db3ec5f5";
const proposal="36201d48cb77ec57d3316a3d68d200993279813ed0e65f806de033c2dc2e8da4";
const municipal=`<main><h1>Budsjett</h1><h1>2027</h1><h1>og økonomiplan 2027-2030</h1><p>Vardø formannskap har lagt ut budsjettforslaget til offentlig ettersyn</p><a href="${plan}#/">Budsjett</a></main>`;
const title={documentTitle1:"Budsjett og økonomiplan 2027-2030",documentTitle2:"Vardø kommune"};
const chapter=`<section id="t-82" tooltiptext="Svømmebassenget"><h2 role="heading">Svømmebassenget</h2><div type="table" dataid="/summary/feesmanagemant/${t}"></div></section>`;
const columns=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"];
const data=[
  ["Enkeltbillett 3-16 år","31","32","1"],["Enkeltbillett Honnør","62","65","3"],["Enkeltbillett Student","62","65","3"],["Enkeltbillett Voksen 17+","124","130","5"],
  ["Klippekort - 10 besøk 3-16 år","264","275","12"],["Klippekort - 10 besøk Honnør","557","582","25"],["Klippekort - 10 besøk Student","557","582","25"],["Klippekort - 10 besøk Voksen 17+","1 117","1 166","49"],
  ["Morgensvømming 3-16 år","31","32","1"],["Morgensvømming Honnør","52","54","2"],["Morgensvømming Student","52","54","2"],["Morgensvømming Voksen 17+","103","108","5"],
  ["Årskort 3-16 år","737","770","32"],["Årskort Honnør","1 849","1 930","81"],["Årskort Student","1 849","1 930","81"],["Årskort Voksen 17+","3 966","4 141","175"],
];
const tariff=()=>({caption:"Gebyrliste",tableName:t,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),
 data:data.map(([name,old,value,change])=>Object.fromEntries([name,"",old,value,change,"4%","",""].map((v,i)=>["column"+i,`<span class="content2 ${i>=2&&i<=5?"right":"left"}">${v}</span>`])))});
const evidence=(doc=municipal,d=decision,p=proposal,fees=tariff())=>framsiktTariffEvidence(rule.url,doc,title,chapter,fees,d,p);
test("The Vardø municipal proposal needs both final adopted resolution and its matching exact case annex",()=>{
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  assert.throws(()=>evidence(municipal,"unknown decision"));
  assert.throws(()=>evidence(municipal,decision,"unrelated proposal"));
  assert.throws(()=>evidence(municipal.replace("<h1>2027</h1>","<h1>2028</h1>")));
  const wrong=tariff();wrong.column[3].title="Sats 2026";assert.throws(()=>evidence(municipal,decision,proposal,wrong));
  const price=tariff();price.data[3].column3='<span class="content2 right">140</span>';
  assert.notEqual(createHash("sha256").update(evidence(municipal,decision,proposal,price)).digest("hex"),rule.digest);
});
test("Vardø ordinary admission remains scoped, current and non-overwriting",()=>{
  const f=seed(),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T02:34:02.460Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  const before=structuredClone(s);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
  before.admission=s.admission;assert.deepEqual(s,before);
  s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Vardø is missing its ordinary admission, now filled from the approved fee table",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.ok(!s.admission?.length);assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live Vardø resolution, matching case annex and exact current table agree",async()=>{
  const observed=await readFramsiktTariff(rule.url);
  assert.equal(createHash("sha256").update(observed).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(observed.toString().includes(proof));
});
