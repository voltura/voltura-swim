import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-saaronniemen-talviuinti-turku"&&r.from==="2027-01-01");
const old=finnishTicketTables.find(r=>r.section===item.section&&r!==item);
const before="2026-12-31T21:59:59Z",after="2026-12-31T22:00:00Z";
const fixture="<title>Saaronniemen talviuinti</title><main><h1>Saaronniemen talviuinti</h1><p>"+item.evidence.join(" ")+"</p></main>";
test("Saaronniemi city winter swimming new tariff is gated, separate from the independent club sauna",()=>{
 for(const offer of [item.offers,item.seedOffers]) {
   const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
     admission:offer.map(r=>({...structuredClone(r),url:item.previousUrl,checkedAt:old.checkedAt}))};
   const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
   assert.equal(finnishTicketPages("fi",f,before,true).some(p=>p.item===item),false);
   assert.equal(finnishTicketPages("fi",f,after,true).some(p=>p.item===old),false);
   assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},after),false);
   const page=finnishTicketPages("fi",f,after,true).find(p=>p.item===item);assert.ok(page);
   const proof={...page,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest}};
   assert.throws(()=>applyFinnishTicketPage(proof,section,fixture,before));
   assert.throws(()=>applyFinnishTicketPage(proof,section,fixture.replace("7,50 €","7,80 €"),after));
   assert.equal(applyFinnishTicketPage(proof,section,fixture,after),true);
   assert.deepEqual(section.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:after})));
   assert.equal(finnishTicketPages("fi",f,"2027-05-01T00:00:00Z",true).length,0);
   assert.equal(finnishTicketPages("fi",{...f,operator:"Saaronniemen Saukot ry"},after,true).length,0);
 }
});
