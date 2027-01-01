import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {keravaSenior2027Pass as item} from "../scripts/fi-kerava-2027-senior-pass.mjs";

const before="2027-01-01T21:59:59Z",activation="2027-01-01T22:00:00Z";
function destination(offer=item.supplementalAdmission.offers[0]){
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
  admission:[{...structuredClone(offer),url:item.website,checkedAt:"2026-12-31T20:15:24.727Z"}]};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Kerava's explicitly 2027 resident pass activates Jan2 Helsinki time, not Jan1 and not statically",()=>{
 const {section,facility}=destination(),old=structuredClone(section);
 const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan(before),undefined);
 assert.ok(plan(activation));assert.equal(plan("2028-01-01T00:00:00Z"),undefined);
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},activation),false);
 assert.deepEqual(section,old);
 assert.match(item.offers[0].scope,/Keravalla asuvat vuonna 1957 tai aiemmin/u);
 assert.match(item.offers[0].prices[0],/^12 /u);
 facility.operator="Other";assert.equal(plan(activation),undefined);
});
test("Actual Kerava city article confirms the independent future benefit; activation mechanics only are simulated",{skip:process.env.VOLTURA_LIVE_FI_KERAVA_SENIOR!=="1"},async()=>{
 const html=await fetchNordicSource(item.url,{retries:0});
 const article=finnishTicketArticle(html,item.url);
 assert.equal(article.digest,item.digest);
 assert.ok(item.evidence.every(v=>article.text.includes(v)));
 for(const offer of [item.supplementalAdmission.offers[0],item.alternateSupplementalAdmissions[0].offers[0]]){
  const {section,facility}=destination(offer),old=structuredClone(section.admission);
  const page=finnishTicketPages("fi",facility,activation,true).find(p=>p.item===item);
  assert.throws(()=>applyFinnishTicketPage(page,section,html,before));
  assert.throws(()=>applyFinnishTicketPage(page,section,html.replace("12 uinti- ja kuntosaliharjoittelukertaan","13 uinti- ja kuntosaliharjoittelukertaan"),activation));
  const other=structuredClone(section);other.admission[0].prices[0]="Other";
  assert.equal(applyFinnishTicketPage(page,other,html,activation),false);
  assert.equal(applyFinnishTicketPage(page,section,html,activation),true);
  assert.deepEqual(section.admission[0],old[0]);
  assert.equal(section.admission[1].prices[0],"12 uinti- ja kuntosalikäyntiä maksutta Keravan uimahallissa");
  assert.equal(applyFinnishTicketPage(page,section,html,activation),false);
 }
});
