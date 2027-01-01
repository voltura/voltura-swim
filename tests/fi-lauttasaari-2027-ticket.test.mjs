import test from "node:test";
import assert from "node:assert/strict";
import {lauttasaari2027Ticket as item} from "../scripts/fi-lauttasaari-2027-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
test("LYK's current school tariff is separate from other halls and its spring season is bounded",()=>{
 const at="2027-01-01T00:22:00Z";
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:item.offers.map(v=>({...structuredClone(v),url:item.url,checkedAt:"2026-12-12T04:47:08Z"}))};
 const facility={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan("2026-12-31T23:59:00Z"),undefined);
 assert.ok(plan(at));assert.equal(plan("2027-06-05T00:00:00Z"),undefined);
 const before=structuredClone(section.admission);
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
 assert.throws(()=>applyFinnishTicketPage(plan(at),section,"<main>"+item.evidence.join(" ")+"</main>",at));
 assert.deepEqual(section.admission,before);
 assert.ok(item.updated[0].prices.includes("Lykin omat oppilaat ja opiskelijat 2 € / kerta"));
 assert.equal(item.updated[0].prices.some(p=>p.includes("5,95")||p.includes("3,25")),false);
 facility.name="Other";assert.equal(plan(at),undefined);
});
