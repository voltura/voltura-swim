import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {pelloRitavalkeaTicket as item,pelloRitavalkeaProof} from "../scripts/fi-pello-ritavalkea-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets,finnishTicketMigrationAge} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";

const oldAt="2026-12-31T15:16:02.137Z",observed=item.checkedAt;
const sitemap="https://www.pello.fi/MAP-1.xml";
function destination(){
 const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
  admission:[{...structuredClone(item.offers[0]),url:item.previousUrl,checkedAt:oldAt}]};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Ritavalkea: exact source migration, no static refresh, preserve operator and deadline",async()=>{
 const {section,facility}=destination(),old=structuredClone(section);
 const plan=stamp=>finnishTicketPages("fi",facility,stamp,true).find(p=>p.item===item);
 assert.equal(plan("2027-01-01T01:07:09.369Z"),undefined);assert.ok(plan(observed));
 assert.equal(finnishTicketMigrationAge(item,section,observed),Date.parse(oldAt));
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},observed),false);
 assert.deepEqual(section,old);
 assert.equal(pelloRitavalkeaProof({}),false);
 let calls=0;
 await assert.rejects(item.read({url:item.url,html:"<main/>",readPage:async()=>{calls++;return "";},canStartSource:()=>calls===0}),/chronology/);
 assert.equal(calls,1);
 facility.operator="Other";assert.equal(plan(observed),undefined);
});
test("Ritavalkea current exact first-party older/newer source proof and conservative mutation",{
 skip:process.env.VOLTURA_LIVE_FI_PELLO_RITAVALKEA!=="1",
},async()=>{
 const [municipal,old,xml]=await Promise.all([item.url,item.previousUrl,sitemap].map(url=>fetchNordicSource(url,{retries:0})));
 const proof={municipal,old,xml};
 assert.equal(pelloRitavalkeaProof(proof),true);
 const $=load(municipal);
 const target=$("*").filter((_,el)=>$(el).text().includes("latuyhdistysten jäsenille")&&!$(el).children().toArray().some(n=>$(n).text().includes("latuyhdistysten jäsenille")));
 assert.equal(target.length,1);target.text(target.text().replace(/20\s*€/u,"25 €"));
 assert.equal(pelloRitavalkeaProof({...proof,municipal:$.html()}),false);
 assert.equal(pelloRitavalkeaProof({...proof,old:old.replaceAll("23.5.2025","23.5.2027").replaceAll("2025-05-23","2027-05-23")}),false);
 assert.equal(pelloRitavalkeaProof({...proof,xml:xml.replace("2026-09-16T13:43:48+03:00","2024-09-16T13:43:48+03:00")}),false);
 const {section,facility}=destination(),source=await item.read({url:item.url,html:municipal,
  readPage:async url=>url===item.previousUrl?old:url===sitemap?xml:assert.fail(url),canStartSource:()=>true});
 const page=finnishTicketPages("fi",facility,observed,true).find(p=>p.item===item);
 const other=structuredClone(section);other.admission[0].prices=["Unknown third tariff"];
 assert.equal(applyFinnishTicketPage(page,other,source,observed),false);
 assert.equal(applyFinnishTicketPage(page,section,source,observed),true);
 assert.deepEqual(section.admission[0].prices,["Latuyhdistysten jäsenet 20 € / kausi","Muut 50 € / kausi"]);
 assert.equal(section.admission[0].url,item.url);assert.equal(applyFinnishTicketPage(page,section,source,observed),false);
});
