import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-linnoituksen-uimahalli"&&r.from==="2027-01-01");
const old=finnishTicketTables.find(r=>r.section===item.section&&r!==item);
const before="2026-12-31T21:59:59Z", after="2026-12-31T22:00:00Z";
const fixture="<title>Linnoituksen uimahalli</title><main><h1>Linnoituksen uimahalli</h1><p>"+item.evidence.join(" ")+"</p></main>";
function destination(offers=item.offers) {
 const section={ id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission: offers.map(row=>({...structuredClone(row),url:item.previousUrl,checkedAt:old.checkedAt})) };
 const facility={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 const page=finnishTicketPages("fi",facility,after,true).find(p=>p.item===item);
 return {section,facility,page:{...page,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest}}};
}
test("Hamina 2027 adult swimming prices are effective only after Finnish local midnight and verified fetch",()=>{
 const {section,facility,page}=destination();
 assert.equal(finnishTicketPages("fi",facility,before,true).some(p=>p.item===item),false);
 assert.equal(finnishTicketPages("fi",facility,after,true).some(p=>p.item===old),false);
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},after),false);
 assert.throws(()=>applyFinnishTicketPage(page,section,fixture,before));
 assert.throws(()=>applyFinnishTicketPage(page,section,fixture.replace("aikuiset 7,00","aikuiset 8,00"),after));
 assert.equal(applyFinnishTicketPage(page,section,fixture,after),true);
 assert.deepEqual(section.admission,item.updated.map(row=>({...row,url:item.url,checkedAt:after})));
 assert.equal(applyFinnishTicketPage(page,section,fixture,"2027-01-01T22:00:00Z"),true);
 assert.equal(finnishTicketPages("fi",facility,"2027-02-01T00:00:00Z",true).some(p=>p.item===item),true);
 assert.ok(section.admission[0].prices.includes("Muut ryhmät 10/25/50 kertaa 37/90/170 €"));
});
test("Hamina supports exact reviewed seed or current ownership, never unrelated tariff",()=>{
 const {section,page}=destination(item.seedOffers);
 assert.equal(applyFinnishTicketPage(page,section,fixture,after),true);
 const edited=destination();
 edited.section.admission[0].prices[0]="Independent price";
 const snapshot=structuredClone(edited.section);
 assert.equal(applyFinnishTicketPage(edited.page,edited.section,fixture,after),false);
 assert.deepEqual(edited.section,snapshot);
});
