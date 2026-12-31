import assert from "node:assert/strict";
import {test} from "node:test";
import {koivusaariFreeTicket as item,koivusaariCityProof,koivusaariLipasProof} from "../scripts/fi-koivusaari-free-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T15:55:00Z";
function venue(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:structuredClone(item.initialAdmission)};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Koivusaari only accepts an exact municipality and affirmative registry freeUse, never mere missing price",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.equal(koivusaariLipasProof({}),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
  assert.deepEqual(s.admission,item.initialAdmission);
  s.address="Elsewhere";assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});
test("Koivusaari live public beach and official sports-place record justify a free summer access price",{
  skip:process.env.VOLTURA_LIVE_FI_KOIVUSAARI_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(), f=venue(), [p]=finnishTicketPages("fi",f,now,true),html=await fetchNordicSource(item.url,{retries:0});
  assert.equal(koivusaariCityProof(html),true);
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,fetchImpl:fetch});
  assert.equal(koivusaariLipasProof(proof.record),true);
  assert.equal(koivusaariLipasProof({...proof.record,freeUse:false}),false);
  assert.equal(koivusaariLipasProof({...proof.record,freeUse:undefined}),false);
  assert.equal(applyFinnishTicketPage(p,f.sections[0],proof,now),true);
  assert.deepEqual(f.sections[0].admission[0].prices,["Maksuton"]);
});
