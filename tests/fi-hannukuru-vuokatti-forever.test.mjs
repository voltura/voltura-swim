import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets, finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const ids=["fi-forever-toolo-uima-allas","fi-hannukuru-sauna-enontekio","fi-vuokatin-uimahalli"];
const items=ids.map(id=>finnishTicketTables.find(i=>i.section===id));
const at="2026-12-31T12:00:00.000Z";
const stale="2026-12-12T00:00:00.000Z";
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:i.offers.map(r=>({...structuredClone(r),url:i.previousUrl??i.url,checkedAt:stale}))}]}))};
}
test("exact reviewed membership, wilderness sauna and child tariff replace only owned entries",()=>{
  const c=sample(), altered=sample();
  altered.facilities.forEach(f=>f.sections[0].admission[0].prices.push("unreviewed"));
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.equal(applyReviewedFinnishTickets(altered,at),false);
  const entries=c.facilities.map(f=>f.sections[0].admission[0]);
  assert.match(entries[0].terms.join(" "),/Uima-altaan käyttöoikeutta ei eritellä/);
  assert.match(entries[1].terms.join(" "),/klo 12 yhteisvuorolla/);
  assert.match(entries[2].prices.join(" "),/Alle 7-vuotiaat maksutta vanhemman mukana/);
  for(let i=0;i<items.length;i++){
    assert.equal(entries[i].url,items[i].url);
    assert.equal(entries[i].checkedAt,items[i].checkedAt);
    const f=c.facilities[i],p=finnishTicketPages("fi",f,at,true).find(p=>p.item===items[i]);
    assert.throws(()=>applyFinnishTicketPage(p,f.sections[0],"<main>Changed terms</main>",at));
    assert.equal(f.sections[0].admission[0].checkedAt,items[i].checkedAt);
  }
});
