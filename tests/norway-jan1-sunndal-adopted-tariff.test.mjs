import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,sunndalTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-sunndal-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.url===sunndalTariffUrl);
const at="2027-01-01T02:45:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=sunndalTariffUrl.split("#")[0],t="feemangementcitylevel-8478--1";
const decision="11a571af5eed6533813276d0474d78d1e81e05504d0c7e970c433ab6663617c6";
const proposal="f81b5897075dd952e6acb75ba7e1de3f985678961eaea2a54aebbb39091c3985";
const municipal=`<main><h1>Offentlig ettersyn - økonomi- og handlingsplan 2027- 2030</h1><p>Økonomi- og handlingsplan for perioden 2027-2030 behandles i Sunndal kommunestyre 10. desember 2026.</p><a href="${plan}#/">Budsjett</a></main>`;
const title={documentTitle1:"Økonomi- og handlingsplan 2027-2030",documentTitle2:"Sunndal kommune "};
const chapter=`<section id="t-16" tooltiptext="Svømmehall"><h2 role="heading">Svømmehall</h2><div type="table" dataid="/summary/feesmanagemant/${t}"></div></section>`;
const columns=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"];
const data=[
  ["Barn under 3 år","kr pr gang","0","0","0","0%",""],["Barn/ungdom 3-17 år","kr pr gang","60","65","5","8%",""],
  ["Barn/ungdom 3-17 år","Rabattblokk 10 ganger","480","520","40","8%","20% rabatt ved kjøp av rabattblokk"],
  ["Dusj/badstue","kr pr gang","85","90","5","6%",""],
  ["Halvårskort barn (3-18 år)","Halvårskort","900","930","30","3%",""],
  ["Halvårskort honnør og student","Halvårskort","1 275","1 315","40","3%","Må vise legitimasjon/studentbevis"],
  ["Halvårskort voksne (over 18 år)","Halvårskort","2 025","2 090","65","3%",""],
  ["Honør - eldre over 67 år, samt uføre","kr pr gang","85","90","5","6%","Må vise legitimasjon/bevis"],
  ["Medlemmer Sunndal Ungdomssenter","kr pr gang","45","50","5","11%","Må vise gyldig medlemskort"],
  ["Student","kr pr gang","85","90","5","6%","Må vise studentbevis"],["Tilskuer","kr pr gang","35","35","0","0%",""],
  ["Voksen","kr pr gang","135","140","5","4%",""],["Voksen","Rabattblokk 10 ganger","1 080","1 120","40","4%","20% rabatt ved kjøp av rabattblokk"],
  ["Årskort barn (3-18 år)","Årskort","1 800","1 860","60","3%",""],["Årskort honnør og student","Årskort","2 550","2 630","80","3%","Må vise legitimasjon/studentbevis"],
  ["Årskort voksne (over 18 år)","Årskort","4 050","4 175","125","3%",""],
];
const tariff=()=>({caption:"Gebyrliste",tableName:t,type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),
 data:data.map(row=>Object.fromEntries(row.map((v,i)=>["column"+i,`<span class="content2 ${i>=2&&i<=5?"right":"left"}">${v}</span>`])))});
const evidence=(doc=municipal,d=decision,p=proposal,fees=tariff())=>framsiktTariffEvidence(rule.url,doc,title,chapter,fees,d,p);
test("The Sunndal case links the tariff, and only the exact independently adopted decision validates it",()=>{
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  assert.throws(()=>evidence(municipal,"unknown decision"));
  assert.throws(()=>evidence(municipal,decision,"unrelated proposal"));
  assert.throws(()=>evidence(municipal.replace("2027- 2030","2028- 2031")));
  const wrong=tariff();wrong.column[3].title="Sats 2026";assert.throws(()=>evidence(municipal,decision,proposal,wrong));
  const price=tariff();price.data[11].column3='<span class="content2 right">150</span>';
  assert.notEqual(createHash("sha256").update(evidence(municipal,decision,proposal,price)).digest("hex"),rule.digest);
});
test("Sunndal ordinary admission is scoped and non-overwriting",()=>{
  const f=seed(),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T02:36:18.835Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
  const before=structuredClone(s);
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:rule.checkedAt}]);
  before.admission=s.admission;assert.deepEqual(s,before);
  s.admission[0].url=rule.website;assert.ok(!recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Sunndal is missing admission; approved annual tariff fills it",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.ok(!s.admission?.length);assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicTicket(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live Sunndal resolution, matching case annex and exact current table agree",async()=>{
  const observed=await readFramsiktTariff(rule.url);
  assert.equal(createHash("sha256").update(observed).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(observed.toString().includes(proof));
});
