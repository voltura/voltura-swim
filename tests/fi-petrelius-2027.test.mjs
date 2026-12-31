import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-petreliuksen-uimahalli"&&r.from==="2027-01-01");
const old=finnishTicketTables.find(r=>r.section===item.section&&r.through==="2026-12-31");
const before="2026-12-31T21:59:59Z",after="2026-12-31T22:00:00Z";
const fixture="<title>Liikuntapalveluiden hinnasto</title><main><h1>Liikuntapalveluiden hinnasto</h1><p>"+item.evidence.join(" ")+"</p></main>";
test("Petrelius uses the new shared city rate only after Finnish New Year's midnight",()=>{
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
   assert.throws(()=>applyFinnishTicketPage(proof,section,fixture.replace("8,60 €","8,80 €"),after));
   assert.equal(applyFinnishTicketPage(proof,section,fixture,after),true);
   assert.deepEqual(section.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:after})));
 }
 assert.ok(finnishTicketTables.some(r=>r.section==="fi-samppalinnan-maauimala"&&r.url===item.url&&r.digest===item.digest));
});
