import test from "node:test";
import assert from "node:assert/strict";
import {lauteetCurrentTicket as item,lauteetHome,lauteetGuide} from "../scripts/fi-lauteet-current-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
const now="2027-01-01T00:21:00Z";
const proof={checkedAt:now,homeProof:"ed419dec222a00d921b82132b5a1515b54e9b5e0460a4c716cef0f9e68a37834",guideProof:"217f9f55340806849b4be4c446b2e5c78db53079277d03fe5d9b476332e9dd38"};
function destination(){
  const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,reservationOnly:true,
    admission:item.offers.map(v=>({...structuredClone(v),url:item.previousUrl,checkedAt:"2026-12-30T23:45:41.947Z"}))};
  return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Lauteet confirms public rates but explicitly exposes the conflicting private quote",()=>{
  const {section,facility}=destination(),old=structuredClone(section.admission);
  const page=finnishTicketPages("fi",facility,now,true).find(p=>p.item===item);assert.ok(page);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},now),false);
  for(const field of Object.keys(proof)){
    assert.throws(()=>applyFinnishTicketPage(page,section,{...proof,[field]:"changed"},now));
    assert.deepEqual(section.admission,old);
  }
  assert.equal(applyFinnishTicketPage(page,section,proof,now),true);
  assert.ok(section.admission[0].prices.includes("Lapset 6–15 v. 7,50 €"));
  assert.equal(section.admission[0].prices.some(p=>p.includes("248")||p.includes("252")),false);
  assert.ok(section.admission[0].terms.some(t=>t.includes("252 €")&&t.includes("248 €")&&t.includes("varmista")));
  const edited=destination();edited.section.admission[0].prices.push("Independent edition");
  assert.equal(applyFinnishTicketPage(page,edited.section,proof,now),false);
  assert.equal(applyFinnishTicketPage(page,section,proof,now),false);
  const later="2027-01-01T10:21:00Z";
  assert.equal(applyFinnishTicketPage(page,section,{...proof,checkedAt:later},later),true);
  section.reservationOnly=false;
  assert.ok(!finnishTicketPages("fi",facility,now,true).some(p=>p.item===item));
});
test("Lauteet partial or changed pages cannot publish guessed prices",async()=>{
 const counterfeit="<main>Kertalippu 12,50€ / aikuinen tai 7,5€ / 6-15-vuotias</main>";
 assert.throws(()=>lauteetHome(counterfeit));assert.throws(()=>lauteetGuide(counterfeit));
 let calls=0;
 await assert.rejects(item.read({url:item.url,html:counterfeit,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:async()=>{calls++;return counterfeit;}}));
 assert.equal(calls,0);
});
