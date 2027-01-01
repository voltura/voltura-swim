import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {lehtimakiPrivateSaunaTicket as item,lehtimakiSaunaHireProof} from "../scripts/fi-lehtimaki-private-sauna-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets,finnishTicketMigrationAge} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const oldAt="2026-12-12T05:05:00.000Z",at=item.checkedAt;
function destination(){
 const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,
  admission:[{...structuredClone(item.offers[0]),url:item.previousUrl,checkedAt:oldAt}]};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Lehtimäen private hire is a new exact-source scoped migration, not a public pool reopening",()=>{
 const {section,facility}=destination(),old=structuredClone(section),plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan("2027-01-01T01:42:10.999Z"),undefined);assert.ok(plan(at));
 assert.equal(plan("2027-02-01T00:00:00Z"),undefined);
 assert.equal(finnishTicketMigrationAge(item,section,at),Date.parse(oldAt));
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
 assert.deepEqual(section,old);
 assert.equal(lehtimakiSaunaHireProof("<main>1 sauna 100 €</main>"),false);
 facility.operator="Other";assert.equal(plan(at),undefined);
});
test("Lehtimäen actual owner page keeps the private table separate from school swimming and former public pool rates",{
 skip:process.env.VOLTURA_LIVE_FI_LEHTIMAKI_HIRE!=="1",
},async()=>{
 const html=await fetchNordicSource(item.url,{retries:0});assert.equal(lehtimakiSaunaHireProof(html),true);
 for(const edit of [
  $=>$("#solu8151 > table").filter((_,n)=>$(n).text().includes("Ryhmän koko max 15 henkilöä")).find("tr").first().children("td").eq(1).text("101,00 €"),
  $=>$("#solu8151 > table").filter((_,n)=>$(n).text().includes("Ryhmän koko max 15 henkilöä")).attr("hidden",""),
  $=>$("#solu8151 > p").filter((_,n)=>$(n).text().includes("Tilaussaunat")).text("Koululaisten uinnit"),
  $=>$("#solu8151 > table").filter((_,n)=>$(n).text().includes("Ryhmän koko max 15 henkilöä")).replaceWith(
   $("#solu8151 > table").filter((_,n)=>$(n).text().includes("1 sauna")&&!$(n).text().includes("Ryhmän koko max 15 henkilöä")).clone()),
 ]){const $=load(html);edit($);assert.equal(lehtimakiSaunaHireProof($.html()),false);}
 const {section,facility}=destination(),page=finnishTicketPages("fi",facility,at,true).find(p=>p.item===item),edited=structuredClone(section);
 edited.admission[0].prices=["Other"];assert.equal(applyFinnishTicketPage(page,edited,html,at),false);
 assert.equal(applyFinnishTicketPage(page,section,html,at),true);
 assert.deepEqual(section.admission[0].prices,["1 sauna 100 € (enintään 15 henkilöä)","2 saunaa 120 € (enintään 20 henkilöä)"]);
 assert.match(section.admission[0].terms[1],/Yleisöuintivuoroja ei toistaiseksi ole/u);
 assert.match(section.admission[0].terms[1],/allaspääsyä.*ei ole vahvistettu/u);
 assert.equal(section.admission[0].url,item.url);assert.equal(applyFinnishTicketPage(page,section,html,at),false);
});
