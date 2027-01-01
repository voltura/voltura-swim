import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketReviews} from "../scripts/fi-reviewed-tickets.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {admissionVisible} from "../src/model.ts";
const item=finnishTicketReviews.find(r=>r.section==="fi-forum-sauna-turku"),at=item.currentProof.checkedAt;
function fixture(){
  const extra={title:"Independent product",prices:["Other 5 €"],terms:[],url:"https://example.test/",checkedAt:"2026-12-31T14:46:07.415Z"};
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
    reservationOnly:false,hours:[{notes:["Existing holiday programme"]}],
    admission:[...item.offers.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-31T14:46:07.415Z"})),extra]};
  const f={id:item.section,name:item.name,municipalityCode:item.code,sections:[s]};
  return {s,f,c:{market:"fi",facilities:[f]},extra};
}
test("current exact Forum Sauna review restores the standing public admission only after actual observation",()=>{
  const {s,c,extra}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(at)-1).toISOString();
  const old=structuredClone(s.admission);
  assert.equal(admissionVisible(old[0],new Date(at)),false);
  assert.equal(applyReviewedFinnishTickets(c,before),false);
  assert.deepEqual(s.admission,old);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.deepEqual(s.admission,[...item.offers.map(r=>({...r,url:item.url,checkedAt:at})),extra]);
  assert.deepEqual(s.hours,hours);
  assert.equal(s.reservationOnly,false);
  assert.equal(admissionVisible(s.admission[0],new Date(at)),true);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("current Forum Sauna proof does not match an unrelated or differently scoped facility",()=>{
  const {s,f}=fixture();
  assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:true}]},at,true).filter(p=>p.item===item).length,0);
  assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).filter(p=>p.item===item).length,0);
  assert.equal(finnishTicketPages("fi",f,at,true).filter(p=>p.item===item).length,1);
});
