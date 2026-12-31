import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const rows=finnishTicketTables.filter(r=>r.operator==="Lahti"&&r.from==="2027-02-01");
const after="2027-01-31T22:00:00Z", before="2027-01-31T21:59:59Z";
function destination(item,offers=item.offers) {
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:offers.map(row=>({...structuredClone(row),url:item.url,checkedAt:"2027-01-30T00:00:00Z"}))};
 const facility={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 const fixture="<title>Uimahallit</title><main><h1>Uimahallit</h1><p>"+item.evidence.join(" ")+"</p></main>";
 const page=finnishTicketPages("fi",facility,after,true).find(p=>p.item===item);
 assert.ok(page);
 // Test projection is synthetic; production digest is verified separately
 // against the live exact official article.
 return {section,facility,fixture,page:{...page,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest}}};
}
test("All four Lahti city halls share one February tariff source, with Nastola's gym exception",()=>{
 assert.equal(rows.length,4);
 assert.equal(new Set(rows.map(r=>r.url)).size,1);
 assert.equal(new Set(rows.map(r=>r.digest)).size,1);
 for (const item of rows) {
   const {section,facility,page,fixture}=destination(item);
   assert.equal(finnishTicketPages("fi",facility,before,true).some(p=>p.item===item),false);
   assert.equal(finnishTicketPages("fi",facility,after,true).length,1);
   assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},after),false);
   assert.throws(()=>applyFinnishTicketPage(page,section,fixture,before));
   assert.throws(()=>applyFinnishTicketPage(page,section,fixture.replace("7,10 €","7,20 €"),after));
   assert.equal(applyFinnishTicketPage(page,section,fixture,after),true);
   assert.deepEqual(section.admission,item.updated.map(row=>({...row,url:item.url,checkedAt:after})));
   assert.equal(applyFinnishTicketPage(page,section,fixture,"2027-02-01T22:00:00Z"),true);
   assert.equal(item.updated[0].terms.some(value=>value.includes("eikä sarjakortteihin sisälly")),item.section==="fi-nastolan-uimahalli");
   const seed=destination(item,item.seedOffers);
   assert.equal(applyFinnishTicketPage(seed.page,seed.section,seed.fixture,after),true);
 }
});
