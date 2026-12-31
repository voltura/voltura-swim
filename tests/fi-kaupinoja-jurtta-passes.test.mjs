import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const items=[finnishTicketReviews.find(i=>i.section==="fi-kaupinojan-sauna-tampere"),finnishTicketTables.find(i=>i.section==="fi-saunatemppeli-tampere")];
const at="2026-12-31T13:00:00Z";
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,environment:i.environment,admission:(i.seedOffers??i.offers).map(r=>({...structuredClone(r),url:i.previousUrl,checkedAt:"2026-12-12T00:00:00Z"}))}]}))};
}
test("shared official tariff keeps Kaupinoja and Jurtta separate and migrates only exact old passes",()=>{
  const c=sample(),bad=sample();
  bad.facilities.forEach(f=>f.sections[0].admission[0].prices.push("Edited"));
  assert.equal(applyReviewedFinnishTickets(bad,at),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  const rows=c.facilities.map(f=>f.sections[0].admission[0]);
  assert.match(rows[0].prices.join(" "),/12 kerran kortti aikuisille 90 €/);
  assert.match(rows[1].prices.join(" "),/10 kerran kortti 85 €/);
  assert.ok(!rows[0].prices.some(p=>p.includes("Jurtta")));
  assert.ok(!rows[1].prices.some(p=>p.includes("400 €")));
  const p=c.facilities.map(f=>finnishTicketPages("fi",f,at,true)[0]);
  assert.equal(p[0].url,p[1].url);
  for(let i=0;i<items.length;i++){
    assert.equal(rows[i].checkedAt,items[i].checkedAt);
    assert.throws(()=>applyFinnishTicketPage(p[i],c.facilities[i].sections[0],"<main>Changed</main>",at));
    assert.equal(rows[i].checkedAt,items[i].checkedAt);
  }
});
