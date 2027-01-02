import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {framsiktTariffEvidence,readFramsiktTariff,ulsteinbadetTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicTicketReviews} from "../scripts/nordic-reviewed-tickets.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-ulsteinbadet",r=nordicTicketReviews.get(id).find(x=>x.url===ulsteinbadetTariffUrl);
const at="2027-01-02T06:30:00Z",get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
const plan=(f,t=at)=>nordicReviewedArticles("no",f,t,true).find(p=>p.rules.includes(r));
const base="https://pub.framsikt.net/2027/ulstein/bm-2027-okonomiplan_2027_til_2030";
const municipal='<main><h1>No kan du seie di meining om budsjett og økonomiplan 2027-2030</h1><p>Ulstein kommunestyre godkjenner sektorane sine nye betalingssatsar for år 2027 slik det går fram av menypunkt "Gebyrliste".</p><a href="'+base+'#/">Plan</a></main>';
const title={documentTitle1:"Økonomiplan 2027-2030,  Årsbudsjett 2027",documentTitle2:"Ulstein kommune"};
const chapter='<section id="t-35" tooltiptext="Ulstein Arena"><div role="heading">Ulstein Arena</div><section id="t-37"><div type="table" dataid="/summary/feesmanagemant/feemangementcitylevel-8298-25095"></div></section></section>';
function row(name,price="130"){
 const c=[name,"Kr","125",price,"5","4%","",""];
 return Object.fromEntries(c.map((x,i)=>["column"+i,"<span class='content2 left'>"+x+"</span>"]));
}
const table={caption:"Gebyrliste",tableName:"feemangementcitylevel-8298-25095",type:"table",
 column:["Gebyr","Eining","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"].map((x,i)=>({title:x,field:"column"+i})),
 data:[row("Unrelated arena fee"),...Array.from({length:30},(_,i)=>row("Ulsteinbadet test product "+i))]};
test("Ulstein 2027 source path verifies only 30 visible exact venue rows and adoption observation",()=>{
 const b=framsiktTariffEvidence(ulsteinbadetTariffUrl,municipal,title,chapter,table),e=JSON.parse(b.toString());
 assert.equal(e[9].length,30);assert.match(e[10].case,/PS 112\/26/);assert.equal(e[10].checkedAt,"2027-01-02T03:13:54.085Z");
 assert.ok(!b.toString().includes("Unrelated arena fee"));
 assert.throws(()=>framsiktTariffEvidence(ulsteinbadetTariffUrl,municipal,title,chapter,{...table,data:table.data.slice(0,-1)}),/tariff changed/u);
 assert.throws(()=>framsiktTariffEvidence(ulsteinbadetTariffUrl,municipal,title,chapter.replace("t-37","t-99"),table),/tariff changed/u);
 assert.throws(()=>framsiktTariffEvidence(ulsteinbadetTariffUrl,municipal.replace("nye betalingssatsar","andre satsar"),title,chapter,table),/tariff changed/u);
 const hidden=structuredClone(table);hidden.data[1].column3="<span hidden class='content2 left'>130</span>";
 assert.throws(()=>framsiktTariffEvidence(ulsteinbadetTariffUrl,municipal,title,chapter,hidden),/tariff changed/u);
 const changed=structuredClone(table);changed.data[1]=row("Ulsteinbadet test product 0","131");
 assert.notDeepEqual(framsiktTariffEvidence(ulsteinbadetTariffUrl,municipal,title,chapter,changed),b);
});
test("Ulstein approved edition is finite and only populates exact verified ordinary admission",()=>{
 const f=get(),s=f.sections[0],prior=structuredClone(s);
 assert.equal(plan(f,"2027-01-02T03:17:23.266Z"),undefined);assert.equal(plan(f,r.until),undefined);
 const wrong=get();wrong.sections[0].address="Other";assert.equal(plan(wrong),undefined);
 assert.ok(plan(f)?.readDocument);
 const b=Buffer.from("synthetic normalized tariff");const page={...plan(f),rules:[{...r,digest:createHash("sha256").update(b).digest("hex")}]};
 assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed"),at),/Operator article changed/u);
 assert.deepEqual(s,prior);applyNordicReviewedArticle(page,s,b,at);
 assert.deepEqual(s.admission,[{...r.offer,url:r.url,checkedAt:at}]);
 assert.deepEqual({...s,admission:prior.admission},{...prior,admission:prior.admission});
 const c=structuredClone(seed);c.facilities=c.facilities.map(x=>x.id===id?f:x);validateMarketCatalogue("no",c,true);
});
test("Ulstein public static tariff reproduces the observed 2027 plan and exact approval", {skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const b=await readFramsiktTariff(ulsteinbadetTariffUrl);assert.equal(createHash("sha256").update(b).digest("hex"),r.digest);
 const e=JSON.parse(b.toString());assert.equal(e[9].length,30);assert.equal(e[9][0][3],"150");assert.equal(e[9].at(-1)[3],"4 200");
});
