import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
const apia=finnishTicketTables.find(i=>i.section==="fi-apian-sauna-valkeakoski");
const villa=finnishTicketTables.find(i=>i.section==="fi-villa-vihta-ikaalinen"&&i.supplementalAdmission);
const publicVilla=finnishTicketTables.find(i=>i.section===villa.section&&!i.supplementalAdmission);
function sample(item,rows,url=item.url){
  return {market:"fi",facilities:[{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,
    sections:[{id:item.section,name:item.name,website:item.website,environment:item.environment,...(item.address&&{address:item.address}),
      admission:rows.map(r=>({...structuredClone(r),url,checkedAt:"2026-12-12T00:00:00Z"}))}]}]};
}
test("Apia current cards and explicitly dated 2027 payment condition retain exact original ownership",()=>{
  const c=sample(apia,apia.offers),bad=sample(apia,apia.offers);
  bad.facilities[0].sections[0].admission[0].prices.push("Independent edit");
  assert.equal(applyReviewedFinnishTickets(bad,"2026-12-31T13:00:00Z"),false);
  assert.equal(applyReviewedFinnishTickets(c,"2026-12-31T13:00:00Z"),true);
  const row=c.facilities[0].sections[0].admission[0];
  assert.match(row.prices.join(" "),/kev[aä]tkausikortti 80 €/);
  assert.match(row.terms.join(" "),/1.1.2027 alkaen Sportiassa/);
  assert.equal(row.checkedAt,apia.checkedAt);
});
test("Villa private 2027 tariff is future gated and preserves public price before and after its own renewal",()=>{
  const c=sample(villa,publicVilla.offers,publicVilla.url),f=c.facilities[0],s=f.sections[0],old=structuredClone(s.admission[0]);
  assert.ok(!finnishTicketPages("fi",f,"2026-12-31T12:00:00Z",true).some(p=>p.item===villa));
  assert.equal(applyReviewedFinnishTickets(c,"2027-01-02T12:00:00Z"),false);
  const page=finnishTicketPages("fi",f,"2027-01-02T12:00:00Z",true).find(p=>p.item===villa);
  assert.throws(()=>applyFinnishTicketPage(page,s,"<main>changed</main>","2027-01-02T12:00:00Z"));
  // Simulated successful evidence after its live date; real article checked separately.
  const reviewed={...page,item:{...page.item,verify:()=>true}};
  assert.equal(applyFinnishTicketPage(reviewed,s,"","2027-01-02T12:00:00Z"),true);
  assert.deepEqual(s.admission[0],old);
  const publicPage=finnishTicketPages("fi",f,"2027-01-04T12:00:00Z",true).find(p=>p.item===publicVilla);
  const pub={...publicPage,item:{...publicPage.item,verify:()=>true}};
  assert.equal(applyFinnishTicketPage(pub,s,"","2027-01-04T12:00:00Z"),true);
  assert.equal(s.admission[1].url,villa.url);
  assert.equal(s.admission[1].checkedAt,"2027-01-02T12:00:00Z");
});
