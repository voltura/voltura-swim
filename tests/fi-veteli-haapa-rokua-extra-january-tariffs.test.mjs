import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
test("Three January tariffs expose distinct aqua, private and buffet products only at their reviewed dates",()=>{
 for(const id of ["fi-vetelin-uimahalli","fi-haapajarven-uimahalli","fi-rokuan-kylpyla"]){
  const item=finnishTicketTables.find(x=>x.section===id&&x.from==="2027-01-01");
  const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:item.offers.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-30T00:00:00Z"}))};
  const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
  assert.equal(finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).some(x=>x.item===item),false);
  const p=finnishTicketPages("fi",f,"2027-01-01T10:00:00Z",true).find(x=>x.item===item),proof={...p,item:{...item,verify:()=>true}};
  assert.equal(applyFinnishTicketPage(proof,s,"","2027-01-01T10:00:00Z"),true);
  if(id==="fi-vetelin-uimahalli"){assert.ok(s.admission.find(x=>x.title==="Vesijumppa").terms[0].includes("13-vuotiaasta"));assert.ok(s.admission.find(x=>x.title==="Ryhmän allas- ja uimahallivaraus").prices.some(x=>x.includes("70 €/h")));}
  if(id==="fi-haapajarven-uimahalli")assert.ok(s.admission.find(x=>x.title==="Uimatarvikkeet").prices.includes("Uimavaippa 1,50 €/kpl"));
  if(id==="fi-rokuan-kylpyla")assert.ok(s.admission.find(x=>x.title==="Kylpyläpäivä ja noutopöytäateria").terms[0].includes("Ei voimassa juhlapyhinä"));
 }
});
