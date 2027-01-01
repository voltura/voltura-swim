import test from "node:test";
import assert from "node:assert/strict";
import { finnishMunicipalSpringTickets as items } from "../scripts/fi-three-municipal-spring-tickets.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const at="2027-01-01T00:15:00Z", prior="2026-12-12T03:30:00Z";
function destination(item){
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:item.offers.map(v=>({...structuredClone(v),url:item.url,checkedAt:prior}))};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("new municipal tariff routes bind the named operators, full article and exact existing offers",()=>{
  assert.equal(items.length,2);
  for(const item of items){
    const {section,facility}=destination(item),old=structuredClone(section.admission);
    assert.ok(!finnishTicketPages("fi",facility,prior,true).some(p=>p.item===item));
    const page=finnishTicketPages("fi",facility,at,true).find(p=>p.item===item);assert.ok(page);
    assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
    assert.throws(()=>applyFinnishTicketPage(page,section,"<main>"+item.evidence.join(" ")+"</main>",at));
    assert.deepEqual(section.admission,old);
    facility.municipalityCode="wrong";assert.ok(!finnishTicketPages("fi",facility,at,true).some(p=>p.item===item));
    facility.municipalityCode=item.code;section.address="wrong";assert.ok(!finnishTicketPages("fi",facility,at,true).some(p=>p.item===item));
  }
  assert.ok(items[0].updated.some(r=>r.scope?.includes("ei uintilippu")&&r.prices[0]==="2 €"));
  assert.ok(items[1].updated.some(r=>r.title==="Pelkkä sauna"&&r.prices[0]==="2 € / kerta"));
  assert.ok(items[1].updated.some(r=>r.title==="Erityisuimakortti"&&r.prices[0]==="55 € / vuosi"));
  assert.ok(items[1].updated.some(r=>r.scope?.includes("Yksityis- ja ryhmävaraus")&&r.prices.includes("Yksityiset 67 €")));
});
