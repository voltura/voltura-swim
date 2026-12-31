import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
test("Tuusula 2027 group pool bookings are distinct from ordinary admission and date gated",()=>{
 const id="fi-tuusulan-uimahalli",item=finnishTicketTables.find(x=>x.section===id&&x.from==="2027-01-01");
 const s={id,name:item.name,address:item.address,website:item.website,environment:item.environment,
 admission:item.supplementalAdmission.offers.map(x=>({...structuredClone(x),url:item.supplementalAdmission.url,checkedAt:"2026-12-31T07:46:57.067Z"}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 const before=structuredClone(s.admission[0]);
 const pages=at=>finnishTicketPages("fi",f,at,true).filter(p=>p.item===item);
 assert.equal(pages("2026-12-31T21:59:59Z").length,0);
 const at="2026-12-31T22:00:00Z",[p]=pages(at);assert.ok(p);
 assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
 assert.equal(s.admission.length,2);assert.deepEqual(s.admission[0],before);
 assert.ok(s.admission[1].prices.includes("Uimarata 4,70 / 10,80 / 17,90 €/h (maksuluokat 1/2/3)"));
 assert.ok(s.admission[1].terms.some(x=>x.includes("yksityistilaisuudet")));
 assert.equal(pages("2027-01-01T22:00:00Z").length,1);
 s.admission[1].terms=["independently corrected"];
 const [renew]=pages("2027-01-02T22:00:00Z");
 assert.equal(applyFinnishTicketPage({...renew,item:{...item,verify:()=>true}},s,"","2027-01-02T22:00:00Z"),false);
 assert.deepEqual(s.admission[1].terms,["independently corrected"]);
});
