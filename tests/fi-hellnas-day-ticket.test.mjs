import assert from "node:assert/strict";
import {test} from "node:test";
import {hellnasDayTicket as item,hellnasBookingProof,hellnasQuoteProof} from "../scripts/fi-hellnas-day-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T15:49:00Z";
function venue(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Hellnäs day sauna requires live proof and exact destination",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);
  assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.equal(hellnasQuoteProof({},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));
  assert.equal(s.admission,undefined);
  s.address="Elsewhere";assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});
test("Hellnäs current same-day product quote is linked from operator, not another marina service",{
  skip:process.env.VOLTURA_LIVE_FI_HELLNAS_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(), f=venue(), [p]=finnishTicketPages("fi",f,now,true),html=await fetchNordicSource(item.url,{retries:0});
  let bookingHtml;
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,
    fetchImpl:fetch,readPage:async u=>{bookingHtml=await fetchNordicSource(u,{retries:0});return bookingHtml;}});
  assert.equal(hellnasQuoteProof(proof,now),true);
  assert.equal(hellnasBookingProof(bookingHtml.replaceAll("Hamnvägen 15","Hamnvägen 16")),false);
  assert.equal(applyFinnishTicketPage(p,f.sections[0],proof,now),true);
  assert.deepEqual(f.sections[0].admission[0].prices,["1 henkilö 5 €","Perheen päiväpaketti (2 aikuista, 2 lasta) 12 €"]);
  const bad=structuredClone(proof);bad.quotes[1].price=13;assert.equal(hellnasQuoteProof(bad,now),false);
  const wrong=structuredClone(proof);wrong.list.data.find(x=>x.defaultPrice===5).name.fi="Väärä kohde";assert.equal(hellnasQuoteProof(wrong,now),false);
  f.sections[0].admission[0].prices=["Independent"];assert.equal(applyFinnishTicketPage(p,f.sections[0],proof,now),false);
});
