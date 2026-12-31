import assert from "node:assert/strict";
import {test} from "node:test";
import {violaCourseTicket as item,violaCourseProof,violaOperatorProof} from "../scripts/fi-viola-course-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:09:00Z";
function venue(){
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{
    id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,
  }]};
}
test("Viola course is never a general admission and expires before enrollment closes",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
  assert.equal(s.admission,undefined);
  assert.equal(finnishTicketPages("fi",f,"2027-01-08T12:00:00Z",true).some(p=>p.item===item),false);
  assert.match(item.updated[0].terms[1],/ei tavallinen yleisöuintilippu/u);
});
test("Viola course official operator and exact named booking price agree",{
  skip:process.env.VOLTURA_LIVE_FI_VIOLA_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(), f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,now,true);
  const html=await fetchNordicSource(item.url,{retries:0});let operator;
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:async u=>{
    operator=await fetchNordicSource(u,{retries:0});return operator;
  }});
  assert.equal(applyFinnishTicketPage(p,s,proof,now),true);
  assert.deepEqual(s.admission[0].prices,["15 opetuskertaa (45 min) 215 €"]);
  assert.equal(violaCourseProof(html.replaceAll("215 €","225 €")),false);
  assert.equal(violaOperatorProof(operator.replaceAll("Viola-Kodin","muu")),false);
  s.admission[0].prices=["Independent"];assert.equal(applyFinnishTicketPage(p,s,proof,now),false);
});
