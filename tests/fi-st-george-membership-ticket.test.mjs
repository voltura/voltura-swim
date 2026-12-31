import assert from "node:assert/strict";
import {test} from "node:test";
import {stGeorgeMembershipTicket as item,stGeorgeMembershipProof} from "../scripts/fi-st-george-membership-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:00:00Z";
function venue(){
  const initial=[{url:"https://www.stgeorgehelsinki.com/journal/moonlight-swim",checkedAt:"2026-12-30T08:02:30.758Z",title:"Separate event",prices:["Event price"],terms:[]},
    {url:item.website,checkedAt:"2026-12-12T22:57:00.000Z",title:"Sisäänpääsy",prices:[],terms:["Kylpylä on hoitovieraiden ja jäsenten käytössä; sisältyy huonehintaan Cozy-huoneluokkaa lukuun ottamatta. Ikäraja 16 vuotta.","Erillistä päivälipun hintaa ei ole julkaistu; hoitojen hinnat sisältävät kylpylän käytön."]}];
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,admission:initial};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("St. George member prices never overwrite an independent event offer",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,"<title>Different gym</title><main>€580</main>",at));
  assert.equal(s.admission.length,2);
  assert.match(item.offers[0].scope,/ei yleinen päivälippu/u);
  s.reservationOnly=false;assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});
test("St. George live membership tariff augments only exact general access row and retains unrelated event evidence",{
  skip:process.env.VOLTURA_LIVE_FI_ST_GEORGE_MEMBER_PRICE!=="1",
},async()=>{
  const html=await fetchNordicSource(item.url,{retries:0});assert.equal(stGeorgeMembershipProof(html),true);
  const f=venue(), s=f.sections[0], now=new Date().toISOString(), [p]=finnishTicketPages("fi",f,now,true),before=structuredClone(s.admission);
  assert.equal(applyFinnishTicketPage(p,s,html,now),true);
  assert.deepEqual(s.admission.slice(0,2),before);
  assert.deepEqual(s.admission[2].prices,["3 kuukautta 580 €","6 kuukautta 1 105 €","12 kuukautta 1 840 €"]);
  assert.equal(stGeorgeMembershipProof(html.replaceAll("€580","€590")),false);
  const next=new Date(Date.parse(now)+3600000).toISOString();
  assert.equal(applyFinnishTicketPage(p,s,html,next),true);
  assert.deepEqual(s.admission.slice(0,2),before);
  s.admission[2].prices=["Independent"];assert.equal(applyFinnishTicketPage(p,s,html,new Date(Date.parse(next)+3600000).toISOString()),false);
});
