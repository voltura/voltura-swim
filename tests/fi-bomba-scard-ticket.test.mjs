import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {bombaScardTicket as item} from "../scripts/fi-bomba-scard-ticket.mjs";

function destination(offer=item.supplementalAdmission.offers[0]){
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
  admission:[{...structuredClone(offer),url:item.website,checkedAt:"2026-12-11T23:39:00.000Z"}]};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Bomba's S-Card ticket is restricted to hotel guests paying a qualifying rate, not a 2027 general ticket",()=>{
 const {section,facility}=destination(),old=structuredClone(section),at="2027-01-01T00:50:00Z";
 const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan("2027-01-01T00:48:00Z"),undefined);assert.ok(plan(at));
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
 assert.deepEqual(section,old);
 assert.match(item.offers[0].scope,/S-Card-etuihin oikeuttavalla hinnalla majoittuville/u);
 assert.deepEqual(item.offers[0].prices,["S-Card-kylpylälippu 12 €"]);
 facility.operator="Other";assert.equal(plan(at),undefined);
});
test("Bomba operator live benefit conditions install only a new separate admission row, never refresh 2026 prices",{skip:process.env.VOLTURA_LIVE_FI_BOMBA_SCARD!=="1"},async()=>{
 const html=await fetchNordicSource(item.url,{retries:0}),now=new Date().toISOString();
 const article=finnishTicketArticle(html,item.url);
 assert.equal(article.digest,item.digest);
 assert.ok(item.evidence.every(v=>article.text.includes(v)));
 for(const offer of [item.supplementalAdmission.offers[0],item.alternateSupplementalAdmissions[0].offers[0]]){
  const {section,facility}=destination(offer),old=structuredClone(section.admission);
  const page=finnishTicketPages("fi",facility,now,true).find(p=>p.item===item);
  assert.throws(()=>applyFinnishTicketPage(page,section,html.replace("Kylpylälippu S-Cardilla vain 12","Kylpylälippu S-Cardilla vain 13"),now));
  const other=structuredClone(section);other.admission[0].prices[0]="Other";
  assert.equal(applyFinnishTicketPage(page,other,html,now),false);
  assert.equal(applyFinnishTicketPage(page,section,html,now),true);
  assert.deepEqual(section.admission[0],old[0]);
  assert.equal(section.admission[1].prices[0],"S-Card-kylpylälippu 12 €");
  assert.equal(applyFinnishTicketPage(page,section,html,now),false);
 }
});
