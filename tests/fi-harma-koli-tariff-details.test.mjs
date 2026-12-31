import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const items=["fi-harman-kylpyla","fi-koli-relax-spa"].map(id=>finnishTicketTables.find(i=>i.section===id));
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:i.seedOffers.map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-30T09:30:00Z"}))}]}))};
}
test("Härmä primary discounts are separate from Paanu; Koli expired promotion stays removed",()=>{
  const c=sample(),bad=sample();
  bad.facilities.forEach(f=>f.sections[0].admission[0].prices.push("Edited"));
  assert.equal(applyReviewedFinnishTickets(bad,"2026-12-31T12:01:00Z"),false);
  assert.equal(applyReviewedFinnishTickets(c,"2026-12-31T12:01:00Z"),true);
  const h=c.facilities[0].sections[0].admission,k=c.facilities[1].sections[0].admission;
  assert.match(h[0].prices.join(" "),/Kauhava-kortilla aikuinen 12 €/);
  assert.match(h[1].title,/buffetruokailu/);
  assert.ok(!JSON.stringify(h).includes("Paanu"));
  assert.match(k[0].prices.join(" "),/Pyyhevuokra 5 €/);
  assert.ok(!k[0].prices.some(p=>p.includes("Opiskelija")));
  for(let i=0;i<items.length;i++) assert.equal(c.facilities[i].sections[0].admission[0].checkedAt,items[i].checkedAt);
});
