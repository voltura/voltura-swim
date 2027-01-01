import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {sinetanPrivateTicket as item,sinetanPrivateProof} from "../scripts/fi-sinetan-private-ticket.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
const actual=item.checkedAt,publicAt="2027-01-11T00:00:00.000Z";
const existing=finnishTicketTables.find(rule=>rule.section===item.section&&rule.url===item.website);
function destination(offer=item.supplementalAdmission.offers[0]){
 const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
  admission:[{...structuredClone(offer),url:item.website,checkedAt:"2026-12-12T04:00:00.000Z"}]};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("Sinetän private sauna is independent of the Jan11 resident-only public session gate",async()=>{
 const {section,facility}=destination(),old=structuredClone(section);
 let pages=finnishTicketPages("fi",facility,actual,true);
 assert.ok(pages.some(p=>p.item===item));assert.ok(!pages.some(p=>p.item===existing));
 assert.ok(finnishTicketPages("fi",facility,publicAt,true).some(p=>p.item===existing));
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},actual),false);
 assert.deepEqual(section,old);
 assert.equal(sinetanPrivateProof({}),false);
 await assert.rejects(item.read({url:item.url,html:"<main/>",readPage:assert.fail,canStartSource:()=>false}));
 facility.operator="Other";assert.ok(!finnishTicketPages("fi",facility,actual,true).some(p=>p.item===item));
});
test("Sinetän verified private tariff adds only its own scope and leaves future public renewal intact",{skip:process.env.VOLTURA_LIVE_FI_SINETAN_PRIVATE!=="1"},async()=>{
 const [tariff,venue]=await Promise.all([item.url,item.website].map(url=>fetchNordicSource(url,{retries:0})));
 const proof={tariff,venue};
 assert.equal(sinetanPrivateProof(proof),true);
 const $=load(tariff);
 const target=$("*").filter((_,el)=>$(el).text().includes("70€ / h")&&!$(el).children().toArray().some(n=>$(n).text().includes("70€ / h")));
 assert.ok(target.length>=1);target.each((_,el)=>$(el).text($(el).text().replace(/70€/u,"71 €")));
 assert.equal(sinetanPrivateProof({...proof,tariff:$.html()}),false);
 const {section,facility}=destination(),old=structuredClone(section.admission[0]);
 const source=await item.read({url:item.url,html:tariff,readPage:async url=>{assert.equal(url,item.website);return venue;},canStartSource:()=>true});
 const page=finnishTicketPages("fi",facility,actual,true).find(p=>p.item===item);
 const edited=structuredClone(section);edited.admission[0].prices=["Other"];
 assert.equal(applyFinnishTicketPage(page,edited,source,actual),false);
 assert.equal(applyFinnishTicketPage(page,section,source,actual),true);
 assert.deepEqual(section.admission[0],old);
 const privateRow=structuredClone(section.admission[1]);
 assert.match(privateRow.scope,/ei yleisövuoron/u);
 assert.equal(applyFinnishTicketPage(page,section,source,actual),false);
 const publicPage=finnishTicketPages("fi",facility,publicAt,true).find(p=>p.item===existing);
 assert.equal(applyFinnishTicketPage(publicPage,section,venue,publicAt),true);
 assert.deepEqual(section.admission[1],privateRow);
 assert.match(section.admission[0].terms[0],/Rovaniemellä/u);
 const future=destination(item.alternateSupplementalAdmissions[0].offers[0]),futurePage=finnishTicketPages("fi",future.facility,publicAt,true).find(p=>p.item===item);
 assert.equal(applyFinnishTicketPage(futurePage,future.section,source,publicAt),true);
});
