import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-maauimalan-sauna-paimio"&&r.from==="2027-01-01");
const old=finnishTicketTables.find(r=>r.section===item.section&&r!==item);
const fixture="<title>Council decision</title><main><h1>Council decision</h1><p>"+item.evidence.join(" ")+"</p></main>";
const before="2026-12-31T21:59:59Z",after="2026-12-31T22:00:00Z";
test("Ankkalampi new approved municipal prices supersede only the exact 2026 offer after Helsinki midnight",()=>{
 const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:old.offers.map(r=>({...structuredClone(r),url:old.url,checkedAt:"2026-12-31T05:16:27.026Z"}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 assert.equal(finnishTicketPages("fi",f,before,true).some(p=>p.item===item),false);
 assert.equal(finnishTicketPages("fi",f,after,true).some(p=>p.item===old),false);
 assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},after),false);
 const p=finnishTicketPages("fi",f,after,true).find(p=>p.item===item);assert.ok(p);
 const proof={...p,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest}};
 assert.throws(()=>applyFinnishTicketPage(proof,s,fixture,before));
 assert.throws(()=>applyFinnishTicketPage(proof,s,fixture.replace("Ehdotus hyväksyttiin.","Pöydälle."),after));
 assert.equal(applyFinnishTicketPage(proof,s,fixture,after),true);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:after})));
});
