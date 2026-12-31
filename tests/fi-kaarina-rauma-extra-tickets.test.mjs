import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets, finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const items=["fi-kaarinan-uimahalli","fi-rauman-uimahalli"].map(id=>finnishTicketTables.find(i=>i.section===id));
const at="2026-12-31T12:00:00Z";
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:i.offers.map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-12T00:00:00Z"}))}]}))};
}
test("new course and private sauna tickets retain ordinary swim tariff and exact ownership",()=>{
  const c=sample(),updated=sample();
  updated.facilities.forEach(f=>f.sections[0].admission[0].prices.push("Independent edit"));
  assert.equal(applyReviewedFinnishTickets(updated,at),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  for(let i=0;i<items.length;i++){
    const f=c.facilities[i],s=f.sections[0];
    assert.deepEqual(s.admission[0].prices,items[i].offers[0].prices);
    assert.equal(s.admission[1].checkedAt,items[i].checkedAt);
    assert.match(s.admission[1].prices.join(" "),i===0?/83 € \+ yhden aikuisen/:/41,50 € \+ kaikkien/);
    const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===items[i]);
    assert.throws(()=>applyFinnishTicketPage(page,s,"<main>Changed prices</main>",at));
    assert.equal(s.admission[0].checkedAt,items[i].checkedAt);
  }
  assert.match(c.facilities[0].sections[0].admission[2].prices[0],/35 €\/h \+ uintimaksut/);
});
