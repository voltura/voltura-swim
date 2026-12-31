import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,surnadalTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews} from "../scripts/nordic-reviewed-tickets.mjs";

const id="no-surnadal-svommehall",rule=nordicTicketReviews.get(id).find(r=>r.url===surnadalTariffUrl);
const old=nordicTicketReviews.get(id).find(r=>r.url!==surnadalTariffUrl);
const time=rule.from,before=new Date(Date.parse(time)-1).toISOString();
const f=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=(venue,at,r)=>nordicReviewedArticles("no",venue,at,true).find(p=>p.rules.includes(r));

test("Surnadal switches exact prior rates only after local New Year",()=>{
  const venue=f(),s=venue.sections[0];s.admission=[structuredClone(rule.previous)];
  assert.equal(plan(venue,before,rule),undefined);
  assert.ok(plan(venue,before,old));
  assert.equal(plan(venue,time,old),undefined);
  assert.ok(plan(venue,time,rule)?.readDocument);
  assert.equal(plan(venue,rule.until,rule),undefined);
  const wrong=f();wrong.sections[0].address="Other pool";assert.equal(plan(wrong,time,rule),undefined);
  const sample=Buffer.from("exact selected official table");
  const p={...plan(venue,time,rule),rules:[{...rule,digest:createHash("sha256").update(sample).digest("hex")}]};
  const prior=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("changed"),time),/Operator article changed/u);
  assert.deepEqual(s,prior);
  applyNordicReviewedArticle(p,s,sample,time);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:time}]);
  for(const field of ["hours","pools","booking","visit","amenities","exceptions"])assert.deepEqual(s[field],prior[field]);
});
test("Framsikt reader rejects unpinned links, malformed rows and altered adoption",()=>{
  const base="https://pub.framsikt.net/2027/surnadal/bm-2027-okha2730ks";
  const municipal='<main><h1>Økonomi- og handlingsplan 2027 - 2030</h1><p>Økonomi- og handlingsplan 2027 - 2030 vart vedtatt i kommunestyremøte 17.12.2026 sak 71/26.</p><a href="'+base+'#/">Plan</a></main>';
  const title={documentTitle1:"Økonomi - og handlingsplan 2027-2030",documentTitle2:"Vedteke i kommunestyremøte 17.12.2026 sak 71/26"};
  const chapter='<section id="t-137" tooltiptext="Leigesatsar for gymsalar, symjehall og idrett"><div role="heading">Leigesatsar for gymsalar, symjehall og idrett</div><div type="table" dataid="/summary/feesmanagemant/feemangementcitylevel-8568-25805"></div></section>';
  const row=Object.fromEntries(["Barn","40","45","5","13%","Gratis"].map((x,i)=>["column"+i,"<span class='content2 left'>"+x+"</span>"]));
  const table={caption:"Gebyrliste",tableName:"feemangementcitylevel-8568-25805",type:"table",
    column:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"].map((x,i)=>({title:x,field:"column"+i})),data:[row]};
  const original=framsiktTariffEvidence(surnadalTariffUrl,municipal,title,chapter,table);
  assert.ok(original.length);
  assert.throws(()=>framsiktTariffEvidence(surnadalTariffUrl,municipal.replace("vart vedtatt","framlegg"),title,chapter,table),/tariff changed/u);
  assert.throws(()=>framsiktTariffEvidence(surnadalTariffUrl,municipal,title,chapter.replace("25805","25806"),table),/tariff changed/u);
  assert.throws(()=>framsiktTariffEvidence(surnadalTariffUrl,municipal,title,chapter,{...table,data:[{...row,column2:"<span class='content2 left' hidden>45</span>"}]}),/tariff changed/u);
  assert.throws(()=>framsiktTariffEvidence(surnadalTariffUrl,municipal,title,chapter,{...table,column:table.column.toReversed()}),/tariff changed/u);
  const changed=framsiktTariffEvidence(surnadalTariffUrl,municipal,title,chapter,{...table,data:[{...row,column2:"<span class='content2 left'>46</span>"}]});
  assert.notDeepEqual(changed,original);
});
test("Live municipal adopted plan verifies public table and exact 2027 scope",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const b=await readFramsiktTariff(surnadalTariffUrl);
  assert.equal(createHash("sha256").update(b).digest("hex"),rule.digest);
  for(const proof of rule.proofs)assert.ok(b.toString().includes(proof));
  const venue=f(),s=venue.sections[0];s.admission=[structuredClone(rule.previous)];
  applyNordicReviewedArticle(plan(venue,time,rule),s,b,time);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:time}]);
});
