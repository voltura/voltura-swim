import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
const id="fi-solvallan-rantasaunat",[ordinary,rental]=finnishTicketTables.filter(i=>i.section===id);
const entry=finnishVisitorReviews.find(r=>r.section===id).entries[0],at="2027-01-01T18:08:00Z";
function fixture(){
  const s={id,name:ordinary.name,website:ordinary.website,address:ordinary.address,environment:ordinary.environment,
    reservationOnly:true,sources:{},amenities:{},hours:[{notes:["Independent programme"]}],
    visit:{notes:["Independent visit guidance"],links:[{title:"Independent link",url:"https://example.test/other"}]},
    admission:ordinary.offers.map(r=>({...structuredClone(r),url:ordinary.url,checkedAt:"2026-12-31T10:46:05.058Z"}))};
  const f={id,name:ordinary.owner,operator:ordinary.operator,municipalityCode:ordinary.code,sections:[s]};
  return{s,f,c:{market:"fi",facilities:[f]}};
}
test("current booking identity restores exact ordinary individual rate and separately adds rental",()=>{
  const{s,f,c}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(ordinary.currentProof.checkedAt)-1).toISOString();
  assert.deepEqual(finnishTicketPages("fi",f,before,true).map(p=>p.item),[]);
  assert.deepEqual(finnishTicketPages("fi",f,at,true).map(p=>p.item),[ordinary,rental]);
  assert.equal(applyReviewedFinnishTickets(c,at),true);
  assert.deepEqual(s.admission,[...ordinary.offers.map(r=>({...r,url:ordinary.url,checkedAt:ordinary.currentProof.checkedAt})),...rental.offers.map(r=>({...r,url:rental.url,checkedAt:rental.checkedAt}))]);
  assert.match(s.admission[1].scope,/Yksityinen ryhmävaraus/);
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(s.hours,hours);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
  assert.equal(finnishTicketPages("fi",f,"2027-02-05T00:00:00Z",true).some(p=>p.item===ordinary),false);
});
test("no receipt migration for changed old offer, unrelated destination or walk-in identity",()=>{
  const{s,f,c}=fixture();
  s.admission[0].prices.push("Different offer");
  assert.equal(applyReviewedFinnishTickets(c,at),false);
  s.admission[0].prices.pop();
  s.reservationOnly=false;
  assert.equal(finnishTicketPages("fi",f,at,true).length,0);
  assert.equal(applyReviewedFinnishTickets(c,at),false);
  s.reservationOnly=true;
  s.address="Different address";
  assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("specific LUX event is dated guidance, not ordinary hours or admission",()=>{
  const{s,c}=fixture(),base=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts(c,new Date(Date.parse(entry.checkedAt)-1).toISOString()),false);
  assert.equal(applyFinnishVisitorFacts(c,at),true);
  assert.deepEqual(s.visit.notes,[...base.visit.notes,entry.scopedNote]);
  assert.match(entry.scopedNote,/5\.2\.2027.*6\.2\.2027.*14 €\/hlö/);
  assert.deepEqual(s.admission,base.admission);
  assert.deepEqual(s.hours,base.hours);
  assert.deepEqual(s.amenities,base.amenities);
  assert.equal(applyFinnishVisitorFacts(c,at),false);
});
