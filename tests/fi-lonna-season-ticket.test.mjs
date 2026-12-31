import assert from "node:assert/strict";
import {test} from "node:test";
import {lonnaSeasonTicket as item,lonnaShopProof,lonnaSeasonProof} from "../scripts/fi-lonna-season-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:05:00Z";
function venue(){
  const initial=item.offers.map(row=>({...structuredClone(row),url:item.url,checkedAt:"2026-12-12T04:02:00.000Z"}));
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,admission:initial};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Lonna retains a separate gift-card purchase offer without implying winter sauna use",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,{},at));assert.equal(s.admission.length,1);
  assert.match(item.updated[1].scope,/ei avoin saunavuoro talvella/u);
});
test("Lonna official summer tariff, current gift card and public winter closure all agree",{
  skip:process.env.VOLTURA_LIVE_FI_LONNA_PRICE!=="1",
},async()=>{
  const now=new Date().toISOString(), f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,now,true);
  let shopHtml, infoHtml;
  const html=await fetchNordicSource(item.url,{retries:0});
  const proof=await item.read({url:item.url,html,checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage:async u=>{
    const h=await fetchNordicSource(u,{retries:0});if(u.includes("/shop"))shopHtml=h;else infoHtml=h;return h;
  }});
  assert.equal(applyFinnishTicketPage(p,s,proof,now),true);
  assert.deepEqual(s.admission[1].prices,["Saunan lahjakortti 23 €/vieras"]);
  assert.equal(lonnaShopProof(shopHtml.replaceAll("23€","24€")),false);
  assert.equal(lonnaSeasonProof(infoHtml.replaceAll("toukokuussa 2027","kesäkuussa 2027")),false);
  s.admission[1].prices=["Independent"];assert.equal(applyFinnishTicketPage(p,s,proof,now),false);
});
