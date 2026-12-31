import assert from "node:assert/strict";
import {test} from "node:test";
import {solbackaCourseTicket as item,solbackaCourseProof} from "../scripts/fi-solbacka-course-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";

const at="2026-12-31T15:35:00Z";
function venue(){
  const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true};
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Solbacka course offer has exact destination, live proof and first 2027 billing period only",()=>{
  const f=venue(), s=f.sections[0], [p]=finnishTicketPages("fi",f,at,true);
  assert.equal(p.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  assert.throws(()=>applyFinnishTicketPage(p,s,"<title>Different place</title><main>Same course 175 euroa</main>",at));
  assert.equal(s.admission,undefined);
  assert.equal(finnishTicketPages("fi",f,"2027-03-21T00:00:00Z",true).length,0);
  s.reservationOnly=false;assert.equal(finnishTicketPages("fi",f,at,true).length,0);
  assert.match(item.updated[0].scope,/8\.1.–21\.3\.2027/u);
});
test("Solbacka live first billing tariff is independently scoped from dynamic group availability",{
  skip:process.env.VOLTURA_LIVE_FI_SOLBACKA_PRICE!=="1",
},async()=>{
  const html=await fetchNordicSource(item.url,{retries:0});assert.equal(solbackaCourseProof(html),true);
  const now=new Date().toISOString(), f=venue(), [p]=finnishTicketPages("fi",f,now,true);
  assert.equal(applyFinnishTicketPage(p,f.sections[0],html,now),true);
  assert.deepEqual(f.sections[0].admission[0].prices,["Perjantain tai sunnuntain 10 uintikertaa 175 €","Tiistain tai keskiviikon 9 uintikertaa 157,50 €","Vesipedot 19,50 € / kerta (laskutus kuukausittain)"]);
  assert.equal(solbackaCourseProof(html.replace("175 euroa","180 euroa")),false);
  assert.equal(solbackaCourseProof(html.replace("157,50 euroa","155,50 euroa")),false);
  assert.equal(solbackaCourseProof(html.replace("Massbyntie 101","Massbyntie 102")),false);
  assert.equal(solbackaCourseProof(html.replace("TÄYNNÄ","TILAA")),true);
  f.sections[0].admission[0].prices=["Independent"];
  const next=new Date(Date.parse(now)+3600000).toISOString();
  assert.equal(applyFinnishTicketPage(p,f.sections[0],html,next),false);
});
