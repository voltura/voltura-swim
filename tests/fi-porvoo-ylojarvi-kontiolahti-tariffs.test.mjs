import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";

const rule = id => finnishTicketTables.find(item=>item.section===id);
const fixture = (item,rows) => ({ id:item.section, name:item.owner, operator:item.operator, municipalityCode:item.code,
 sections:[{id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
 reservationOnly:item.reservationOnly,admission:rows.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-30T00:00:00Z"}))}]});
const applyProof = (item,f,at)=>applyFinnishTicketPage({url:item.url,sectionId:item.section,item:{...item,verify:()=>true}},f.sections[0],"",at);

test("Porvoo January prices preserve separate courses and private rental, not an early tariff",()=>{
 const item=rule("fi-porvoon-uimahalli"), f=fixture(item,item.offers);
 assert.equal(finnishTicketPages("fi",f,"2026-12-31T13:00:00Z",true).some(p=>p.item===item),false);
 assert.equal(applyProof(item,f,"2027-01-01T10:00:00Z"),true);
 assert.equal(f.sections[0].admission.length,4);
 assert.ok(f.sections[0].admission.find(x=>x.title==="Tilaussauna").prices.includes("43,60 € + uimahallin sisäänpääsymaksu/henkilö"));
 assert.ok(f.sections[0].admission.find(x=>x.title==="Uimakoulut").prices.includes("Aikuiset 61,90 €"));
});

test("Ylöjärvi approved January document includes period passes with a date gate",()=>{
 const item=finnishTicketDocumentReviews.find(x=>x.section==="fi-ylojarven-urheilutalon-uimahalli");
 const f=fixture(item,[item.offer]);
 assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T13:00:00Z",true).length,0);
 assert.equal(finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true).length,1);
 assert.ok(item.offer.prices.some(x=>x.includes("90 vrk 160 €")));
 assert.ok(item.offer.terms.some(x=>x.includes("arkisin klo 6–15")));
});

test("Kontiolahti retains walk-in fees and adds separate cold only and private rates with exact old ownership",()=>{
 const item=rule("fi-kontiolahden-avantouimarit"), f=fixture(item,item.seedOffers);
 assert.equal(applyProof(item,f,"2026-12-31T13:00:00Z"),true);
 assert.equal(f.sections[0].admission.length,3);
 assert.equal(f.sections[0].admission[1].scope,"Avannossa käynti saunavuorojen ulkopuolella");
 const changed=fixture(item,item.seedOffers);changed.sections[0].admission[0].prices=["8 €"];
 assert.equal(applyProof(item,changed,"2026-12-31T13:00:00Z"),false);
});
