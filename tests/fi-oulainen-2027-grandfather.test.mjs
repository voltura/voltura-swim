import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
test("Oulainen free seat covers and 2026 pass grandfathering require current exact PDF tariff",()=>{
 const id="fi-uimahalli-lahde",item=finnishTicketTables.find(x=>x.section===id&&x.supplementalAdmission);
 const doc=finnishTicketDocumentReviews.find(x=>x.section===id);
 assert.deepEqual(item.supplementalAdmission.offers,[doc.offer]);
 assert.equal(item.supplementalAdmission.url,doc.url);
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
 admission:[{...structuredClone(doc.offer),url:doc.url,checkedAt:"2026-12-31T22:00:00Z"}]};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 const before=structuredClone(s.admission[0]);
 const at="2027-01-01T10:00:00Z";
 const [p]=finnishTicketPages("fi",f,at,true).filter(p=>p.item===item);
 assert.ok(p);
 assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
 assert.deepEqual(s.admission[0],before);
 assert.equal(s.admission.length,2);
 assert.ok(s.admission[1].prices[0].includes("maksutta"));
 assert.ok(s.admission[1].terms[0].includes("Vuonna 2026 ostettujen korttien käyttöehdot eivät muutu"));
});
