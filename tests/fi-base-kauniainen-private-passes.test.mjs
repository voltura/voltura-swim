import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const items=["fi-base-eat-heat-kuusamo","fi-kauniaisten-uimahalli"].map(id=>finnishTicketTables.find(i=>i.section===id));
const at="2026-12-31T14:30:00Z";
function sample(){
  return {market:"fi",facilities:items.map(i=>({id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,reservationOnly:i.reservationOnly,
      admission:(i.seedOffers??i.offers).map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-12T00:00:00Z"}))}]}))};
}
test("BASE private hire and Kauniainen group rentals remain separate from regular public admission",()=>{
  const c=sample(),bad=sample(),wrong=sample();
  wrong.facilities[0].sections[0].reservationOnly=false;
  assert.ok(!finnishTicketPages("fi",wrong.facilities[0],at,true).some(p=>p.item===items[0]));
  bad.facilities.forEach(f=>f.sections[0].admission[0].prices.push("Independent edit"));
  assert.equal(applyReviewedFinnishTickets(bad,at),false);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  const b=c.facilities[0].sections[0].admission,k=c.facilities[1].sections[0].admission;
  assert.match(b[0].prices[0],/25 €/);
  assert.match(b[1].prices[0],/900 €/);
  assert.match(k[0].prices.join(" "),/25 kertaa 115 €\/55 €/);
  assert.match(k[1].terms.join(" "),/enemmistö on alaikäisiä/);
  for(let i=0;i<items.length;i++){
    const f=c.facilities[i],s=f.sections[0],p=finnishTicketPages("fi",f,at,true).find(p=>p.item===items[i]);
    assert.throws(()=>applyFinnishTicketPage(p,s,"<main>Changed tariff</main>",at));
    assert.equal(s.admission[0].checkedAt,items[i].checkedAt);
  }
});
