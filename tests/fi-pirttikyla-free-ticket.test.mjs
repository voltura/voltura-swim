import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pirttikylaFreeTickets } from "../scripts/fi-pirttikyla-free-ticket.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { admissionVisible } from "../src/model.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T02:28:00Z";
const oldAt="2026-12-12T03:58:00.000Z";
function site(item,old=item.offers){
  const facility=structuredClone(seed.facilities.find(f=>f.id===item.section));facility.operator=item.operator;
  const section=facility.sections[0];
  section.admission=old.map(row=>({...structuredClone(row),url:item.previousUrl,checkedAt:oldAt}));
  return {facility,section,catalogue:{market:"fi",facilities:[facility]}};
}
test("Pirttikylä renews only the free general admission policy and does not carry forward previous season dates",()=>{
  for(const item of pirttikylaFreeTickets){
    for(const old of [item.offers,item.seedOffers]){
      const {facility,section,catalogue}=site(item,old), oldHours=structuredClone(section.hours), oldExceptions=structuredClone(section.exceptions);
      assert.deepEqual(finnishTicketPages("fi",facility,at,true).map(x=>x.item),[item]);
      assert.equal(applyReviewedFinnishTickets(catalogue,"2027-01-01T02:26:44.850Z"),false);
      assert.equal(applyReviewedFinnishTickets(catalogue,at),true);
      assert.deepEqual(section.admission,[{...item.updated[0],url:item.url,checkedAt:item.checkedAt}]);
      assert.deepEqual(section.hours,oldHours);assert.deepEqual(section.exceptions,oldExceptions);
      assert.ok(admissionVisible(section.admission[0],new Date(at)));
      assert.match(section.admission[0].scope,/ollessa avoinna/);
      assert.match(section.admission[0].terms.join(" "),/Tarkista kesän 2027 aukiolo/);
      assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
    }
    const changed=site(item);changed.section.admission[0].prices=["3 €"];
    assert.equal(applyReviewedFinnishTickets(changed.catalogue,at),false);
    const changedOwner=site(item);changedOwner.facility.operator="Other";
    assert.equal(applyReviewedFinnishTickets(changedOwner.catalogue,at),false);
  }
});
test("Pirttikylä refuses changed publisher evidence or newly paid entrance",()=>{
  const item=pirttikylaFreeTickets[0],{facility,section}=site(item);
  const page=finnishTicketPages("fi",facility,at,true)[0];
  const html='<html><head><title>Pirttikylän maauimala - Närpes stad / Närpiön kaupunki</title><link rel="canonical" href="'+item.url+'"></head><body><main>'+item.evidence.join(" ")+'</main></body></html>';
  assert.throws(()=>applyFinnishTicketPage(page,section,html,at),/conditions changed/);
  const fixture={...page,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
  assert.throws(()=>applyFinnishTicketPage(fixture,section,html.replace("maksutonta","maksullista"),at),/conditions changed/);
  assert.equal(applyFinnishTicketPage(fixture,section,html,at),true);
  assert.equal(applyFinnishTicketPage(fixture,section,html,"2027-01-01T03:28:00Z"),true);
  assert.equal(section.admission[0].checkedAt,"2027-01-01T03:28:00Z");
});
