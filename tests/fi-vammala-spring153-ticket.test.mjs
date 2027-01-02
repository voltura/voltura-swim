import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {vammalaSpring153Ticket as item} from "../scripts/fi-vammala-spring153-ticket.mjs";
import {applyReviewedFinnishTickets, finnishTicketPages,applyFinnishTicketPage} from "../scripts/fi-ticket-pages.mjs";
const now="2027-01-02T13:00:00Z";
function destination(){
  const facility=structuredClone(catalogue.facilities.find(f=>f.id===item.section));const section=facility.sections[0];
  const independent={title:"Rantasaunojen yleisövuorot",prices:[],terms:["Muiden järjestäjien vuorot"],url:item.website,checkedAt:"2026-12-12T09:40:00.000Z"};
  section.admission=[{...item.offers[0],url:item.url,checkedAt:"2027-01-01T12:16:44.038Z"},independent];
  return {facility,section,independent,catalogue:{market:"fi",facilities:[facility]}};
}
test("Vammala spring pass applies only to the independently reviewed Tuesday tariff",()=>{
  const {facility,section,independent,catalogue}=destination(),prior=structuredClone(section);
  assert.equal(applyReviewedFinnishTickets(catalogue,"2027-01-02T10:41:30.084Z"),false);
  assert.equal(applyReviewedFinnishTickets(catalogue,now),true);
  assert.deepEqual(section.admission,[{...item.updated[0],url:item.url,checkedAt:item.checkedAt},independent]);
  assert.deepEqual({...section,admission:prior.admission},prior);
  assert.equal(applyReviewedFinnishTickets(catalogue,now),false);
  assert.ok(finnishTicketPages("fi",facility,now,true).some(p=>p.item===item));
  assert.ok(!finnishTicketPages("fi",facility,"2027-04-30T12:00:00Z",true).some(p=>p.item===item));
});
test("Vammala rejects changed, unowned and misdirected tariff evidence",()=>{
  const {facility,section,catalogue}=destination();
  const page=finnishTicketPages("fi",facility,now,true).find(p=>p.item===item);
  assert.throws(()=>applyFinnishTicketPage(page,section,"<html><title>Changed</title><main>30 €</main></html>",now));
  section.admission[0].prices=["3 €"];assert.equal(applyReviewedFinnishTickets(catalogue,now),false);
  section.address="other";assert.ok(!finnishTicketPages("fi",facility,now,true).some(p=>p.item===item));
});
