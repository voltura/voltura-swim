import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets, finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const items=["fi-santasportin-kylpyla","fi-kylpylahotelli-kunnonpaikka"].map(id=>finnishTicketTables.find(i=>i.section===id));
const at="2026-12-31T12:00:00Z";
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:i.offers.map(r=>({...structuredClone(r),url:i.previousUrl??i.url,checkedAt:"2026-12-12T00:00:00Z"}))}]}))};
}
test("Santasport pass and Kunnonpaikka combination rates preserve independently edited tariffs",()=>{
  const c=sample(),edited=sample();
  edited.facilities.forEach(f=>f.sections[0].admission[0].prices.push("Independent edit"));
  assert.equal(applyReviewedFinnishTickets(edited,at),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  for(let i=0;i<items.length;i++){
    const f=c.facilities[i],s=f.sections[0],row=s.admission[0];
    assert.equal(row.url,items[i].url);
    assert.equal(row.checkedAt,items[i].checkedAt);
    assert.match(row.prices.join(" "),i===0?/Vuosikortti: aikuiset 400 €/:/kuntosali: kertalippu 22 €, 10 kertaa 185 €/);
    const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===items[i]);
    assert.throws(()=>applyFinnishTicketPage(page,s,"<main>Changed terms</main>",at));
    assert.equal(s.admission[0].checkedAt,items[i].checkedAt);
  }
});
