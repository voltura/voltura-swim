import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketRuleOfferSchemaFailures, applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at = "2026-12-31T17:46:16.000Z";
const ids = ["fi-padasjoen-uimahalli-jokihelmi","fi-wintterin-uimahalli"];
const oldDates = ["2026-12-31T17:15:36.459Z","2026-12-31T04:45:22.519Z"];
const reviewed = ids.map(id=>finnishTicketTables.find(item=>item.section===id));
function withPreviousOffers(){
  const c=structuredClone(seed);
  for (const [i,item] of reviewed.entries()) {
    const f=c.facilities.find(f=>f.id===item.section);
    f.operator=item.operator;
    const s=f.sections.find(s=>s.id===item.section);
    Object.assign(s,{website:item.website,address:item.address,environment:item.environment,
      admission:item.offers.map(row=>({...structuredClone(row),url:item.url,checkedAt:oldDates[i]}))});
  }
  return c;
}
test("every reviewed Finnish ticket definition supplies mandatory prices and terms lists",()=>{
  assert.deepEqual(finnishTicketRuleOfferSchemaFailures(),[]);
});
test("static Padasjoki and Wintteri renewals leave the full FI catalogue valid with the actual prior offers",async()=>{
  const prior=withPreviousOffers();
  validateMarketCatalogue("fi",prior);
  const updated=await refreshNordicCatalogue(prior,{reviewedSeed:structuredClone(seed),now:new Date(at),
    canStartSource:()=>false,fetchImpl:()=>assert.fail("Unexpected network request"),report:()=>{}});
  validateMarketCatalogue("fi",updated);
  assert.equal(updated.facilities.length,prior.facilities.length);
  for(const item of reviewed){
    const s=updated.facilities.find(f=>f.id===item.section).sections.find(s=>s.id===item.section);
    assert.deepEqual(s.admission,item.updated.map(row=>({...row,url:item.url,checkedAt:item.checkedAt})));
  }
});
test("an invalid static proposal keeps the exact prior row and reports the failed venue",()=>{
  const c=withPreviousOffers();
  c.facilities=c.facilities.filter(f=>f.id===ids[0]);
  delete c.cardThumbnails;
  const before=structuredClone(c.facilities[0].sections[0].admission);
  const item=reviewed[0], row=item.updated[1], terms=row.terms, reports=[];
  try {
    delete row.terms;
    assert.deepEqual(finnishTicketRuleOfferSchemaFailures(),[{section:ids[0],field:"updated"}]);
    assert.equal(applyReviewedFinnishTickets(c,at,text=>reports.push(text)),false);
    assert.deepEqual(c.facilities[0].sections[0].admission,before);
    assert.equal(reports.length,1);
    assert.ok(reports[0].includes(ids[0])&&reports[0].includes("invalid admission shape"));
  }finally{row.terms=terms;}
  validateMarketCatalogue("fi",c);
});
