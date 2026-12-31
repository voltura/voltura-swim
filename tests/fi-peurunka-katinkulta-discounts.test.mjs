import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets, finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const old=finnishTicketTables.find(i=>i.section==="fi-peurungan-kylpyla"&&!i.from);
const next=finnishTicketTables.find(i=>i.section==="fi-peurungan-kylpyla"&&i.from);
const kat=finnishTicketTables.find(i=>i.section==="fi-katinkullan-kylpyla");
function sample(i,rows){
  return {market:"fi",facilities:[{id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:rows.map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-30T09:30:00Z"}))}]}]};
}
test("Peurunka new year loyalty prices require a live check after effective date",()=>{
  const c=sample(old,old.updated),f=c.facilities[0],s=f.sections[0];
  assert.equal(finnishTicketPages("fi",f,"2026-12-30T12:00:00Z",true).find(p=>p.item===next),undefined);
  assert.equal(finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).length,0);
  assert.equal(finnishTicketPages("fi",f,"2027-01-01T00:00:00Z",true).find(p=>p.item===next).item,next);
  assert.equal(applyReviewedFinnishTickets(c,"2027-01-01T00:00:00Z"),false);
  assert.deepEqual(s.admission.map(a=>a.title),[old.updated[0].title]);
  assert.match(next.updated[1].prices.join(" "),/40 € \/ 55 €/);
});
test("Katinkulta exact old tariff or its known updated seed can receive new passes",()=>{
  const c=sample(kat,kat.seedOffers),bad=sample(kat,kat.seedOffers);
  bad.facilities[0].sections[0].admission[0].prices.push("Edited");
  assert.equal(applyReviewedFinnishTickets(bad,"2026-12-31T12:00:00Z"),false);
  assert.equal(applyReviewedFinnishTickets(c,"2026-12-31T12:00:00Z"),true);
  const f=c.facilities[0],s=f.sections[0];
  assert.match(s.admission[0].prices.join(" "),/190 €, lapsi 135 €/);
  const p=finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).find(p=>p.item===kat);
  assert.throws(()=>applyFinnishTicketPage(p,s,"<main>Changed</main>","2026-12-31T12:00:00Z"));
  assert.equal(s.admission[0].checkedAt,kat.checkedAt);
});
