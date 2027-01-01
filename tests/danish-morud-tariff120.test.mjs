import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {morudTariffUrl,morudTariffDigest,morudTariffEvidence,readMorudTariff} from "../scripts/danish-morud-tariff120.mjs";
import {danishTicketReviews} from "../scripts/danish-ticket-reviews.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const rows=[
 ["Beskrivelse","Pris"],
 ["Børn under 1 år","Gratis"],
 ["Enkeltbillet tilskuer","25 kr."],
 ["Motionssvømning (uden billet eller sæsonkort). Mandag og Torsdag. Kl. 18.30 - 19.00.","25 kr."],
 ["Enkeltbillet børn u/ 14 år","45 kr."],
 ["Enkeltbillet voksne","45 kr."],
 ["Sæsonkort børn u/ 14 år","450 kr."],
 ["Sæsonkort voksne","550 kr."],
 ["Familiesæsonkort 2 voksne og 1 barn u/ 14 år fra samme husstand (ekstra barn under 14 år koster 225)","1.300 kr."],
];
const input=()=>({title:"Priser | Morud Friluftsbad",heading:"Priser",headingCount:1,identity:true,tableCount:1,rows:rows.map(c=>({visible:true,cells:[...c]}))});
test("Morud current visible tariff pins every public row and exact destination",()=>{
 assert.equal(createHash("sha256").update(morudTariffEvidence(morudTariffUrl,input())).digest("hex"),morudTariffDigest);
 for(const change of [x=>x.title="Other",x=>x.identity=false,x=>x.tableCount=2,x=>x.headingCount=2,x=>x.rows[5].visible=false,x=>x.rows[5].cells[1]="46 kr.",x=>x.rows.push(x.rows[0]),x=>x.rows[2].cells[0]="Billet"]){
  const before=input();change(before);assert.throws(()=>morudTariffEvidence(morudTariffUrl,before),/Changed exact visible/);
 }
 assert.throws(()=>morudTariffEvidence(morudTariffUrl+"/",input()),/Changed exact visible/);
});
test("Morud public tariff never treats spectator or fitness swim as ordinary adult admission",async()=>{
 const catalog=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
 const section=catalog.facilities.find(f=>f.id==="dk-morud-friluftsbad").sections[0],rule=danishTicketReviews.find(r=>r.morudPublicTariff===true),source={url:rule.url,checkedAt:rule.checkedAt};
 assert.equal(recordNordicTicket(section,rule,source),true);
 assert.match(section.admission[0].prices[0],/Voksen 45 kr.; barn under 14 år 45 kr.; barn under 1 år gratis/);
 assert.match(section.admission[0].prices[1],/ikke badebillet/);
 assert.match(section.admission[0].prices[2],/særskilt tilbud/);
 assert.match(section.admission[0].terms[0],/ikke særskilt bekræftet/);
 assert.equal(recordNordicTicket(section,rule,{...source,checkedAt:rule.until},true),false);
 const other=structuredClone(section);other.id="dk-other";assert.equal(recordNordicTicket(other,rule,source),false);
 const independent=structuredClone(section);independent.admission=[{title:"Other",prices:["50 DKK"],url:"https://example.invalid",checkedAt:rule.checkedAt}];assert.equal(recordNordicTicket(independent,rule,source),false);
 await assert.rejects(readMorudTariff(morudTariffUrl+"/"),/Changed exact visible/);
 await assert.rejects(readMorudTariff(morudTariffUrl,()=>{}),/Changed exact visible/);
});
