import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketReviews} from "../scripts/fi-reviewed-tickets.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {admissionVisible} from "../src/model.ts";
const item=finnishTicketReviews.find(r=>r.section==="fi-kulttuurisauna-helsinki"),at=item.currentProof.checkedAt;
function fixture(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:false,hours:[{validTo:"2027-01-12",notes:["Existing programme"]},{validFrom:"2027-01-13",notes:["Future programme"]}],
    admission:item.updated.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-31T12:16:10.212Z"}))};
  const f={id:item.section,name:item.name,municipalityCode:item.code,sections:[s]};
  return {s,f,c:{market:"fi",facilities:[f]}};
}
test("January public sauna tariff retains exact price and scope, and does not touch programme",()=>{
  const {s,c}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(at)-1).toISOString();
  const old=structuredClone(s.admission);
  assert.equal(admissionVisible(old[0],new Date("2027-01-01T12:18:00Z")),false);
  assert.equal(applyReviewedFinnishTickets(c,before),false);
  assert.deepEqual(s.admission,old);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
  assert.deepEqual(s.hours,hours);
  assert.equal(s.reservationOnly,false);
  assert.equal(admissionVisible(s.admission[0],new Date("2027-01-01T12:18:00Z")),true);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("historical reservation-only proof cannot renew current public or other private listing",()=>{
  const {s,f}=fixture(),old={...f,sections:[{...s,reservationOnly:true}]};
  assert.equal(finnishTicketPages("fi",old,"2026-12-31T12:00:00Z",true).filter(p=>p.item===item).length,1);
  assert.equal(finnishTicketPages("fi",old,at,true).filter(p=>p.item===item).length,0);
  assert.equal(finnishTicketPages("fi",f,at,true).filter(p=>p.item===item).length,1);
  assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).filter(p=>p.item===item).length,0);
});
