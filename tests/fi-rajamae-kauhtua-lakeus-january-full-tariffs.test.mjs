import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const ids=["fi-rajamaen-uimahalli","fi-kauhtuan-sauna-hameenkyro","fi-lakeuden-avantouimarit-seinajoki"];
test("January tariff upgrades preserve exact prior ownership, scoped memberships and disputed price restrictions",()=>{
 for(const id of ids){
  const item=finnishTicketTables.find(x=>x.section===id&&x.from==="2027-01-01");
  const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:item.reservationOnly,
    admission:item.offers.map(x=>({...structuredClone(x),url:item.previousUrl??item.url,checkedAt:"2026-12-30T00:00:00Z"}))};
  const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
  assert.equal(finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).some(x=>x.item===item),false);
  const p=finnishTicketPages("fi",f,"2027-01-01T10:00:00Z",true).find(x=>x.item===item);
  const proof={...p,item:{...item,verify:()=>true}};
  assert.equal(applyFinnishTicketPage(proof,s,"","2027-01-01T10:00:00Z"),true);
  if(id===ids[0]){assert.equal(s.admission.length,5);assert.ok(s.admission.some(x=>x.scope?.startsWith("Arkisin 19.45")));assert.ok(s.admission.some(x=>x.prices.some(p=>p.includes("Nurmijärvellä asuvat"))));}
  if(id===ids[1]){assert.equal(s.admission[1].prices[0],"200 €");assert.ok(s.admission[0].terms.some(x=>x.includes("Lasten uuden hinnaston maksua ei ole vahvistettu")));}
  if(id===ids[2])assert.ok(s.admission[1].prices.includes("3 kk 100 €, 6 kk 180 €, 12 kk 330 €"));
  s.admission[0].prices=["independent correction"];
  if(id===ids[1]){
    // The exact Jan2 final table retires this earlier announcement.
    // The historical proof still rejects independent edits before retirement
    // and cannot be reused after the newly observed successor.
    assert.equal(applyFinnishTicketPage(proof,s,"","2027-01-01T11:00:00Z"),false);
    assert.throws(()=>applyFinnishTicketPage(proof,s,"","2027-01-02T10:00:00Z"));
  }else assert.equal(applyFinnishTicketPage(proof,s,"","2027-01-02T10:00:00Z"),false);
 }
});
