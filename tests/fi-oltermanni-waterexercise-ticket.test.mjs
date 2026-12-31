import assert from "node:assert/strict";
import {test} from "node:test";
import {oltermanniExerciseTicket as item,oltermanniPriceProof,oltermanniLocationProof} from "../scripts/fi-oltermanni-waterexercise-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T15:52:00Z";
function venue(){
  const initial=item.supplementalAdmission.offers.map(x=>({...structuredClone(x),url:item.website,checkedAt:"2026-12-12T22:57:00.000Z"}));
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,admission:initial};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Oltermanni only supplements the exact known private pool state with an explicitly guided offer",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
  assert.equal(s.admission.length,1);s.reservationOnly=false;
  assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});
test("Oltermanni live price and service pages mutually establish exact aquatic-course offer and location",{
  skip:process.env.VOLTURA_LIVE_FI_OLTERMANNI_PRICE!=="1",
},async()=>{
  const f=venue(), s=f.sections[0], now=new Date().toISOString(), [p]=finnishTicketPages("fi",f,now,true),html=await fetchNordicSource(item.url,{retries:0});
  let locationHtml;
  const before=structuredClone(s.admission[0]);
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:async u=>{locationHtml=await fetchNordicSource(u,{retries:0});return locationHtml;}});
  assert.equal(applyFinnishTicketPage(p,s,proof,now),true);
  assert.deepEqual(s.admission[0],before);
  assert.deepEqual(s.admission[1].prices,["45 min 16 €","Tiistain vesijumppa (45 min + 15 min uima-aika) 17,50 €"]);
  assert.equal(oltermanniPriceProof(html.replaceAll("17,50","18,50")),false);
  assert.equal(oltermanniLocationProof(locationHtml.replaceAll("Oltermannintie 8","Oltermannintie 9")),false);
  s.admission[1].prices=["Independent"];assert.equal(applyFinnishTicketPage(p,s,proof,now),false);
});
