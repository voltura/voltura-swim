import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-base-eat-heat-kuusamo");
const now="2026-12-31T14:30:00Z";
test("BASE public bookable sauna price follows exact reservation-only venue migration",()=>{
  const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:true,admission:item.offers.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-12T06:00:00Z"}))};
  const facility={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
  const catalogue={market:"fi",facilities:[facility]};
  assert.equal(finnishTicketPages("fi",facility,now,true).filter(p=>p.item===item).length,1);
  assert.equal(applyReviewedFinnishTickets(catalogue,now),true);
  assert.equal(section.admission[0].checkedAt,item.checkedAt);
  assert.match(section.admission[0].prices[0],/25 €/u);
  assert.match(section.admission[1].scope,/ei yleinen kertalippu/u);
  section.reservationOnly=false;
  assert.equal(finnishTicketPages("fi",facility,now,true).filter(p=>p.item===item).length,0);
  assert.equal(applyReviewedFinnishTickets(catalogue,now),false);
});
