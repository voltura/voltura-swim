import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(t=>t.section==="fi-niskalammen-rantasauna-puumala");
const before="2027-02-05T21:59:59Z",after="2027-02-05T22:00:00Z";
test("Niskalampi standalone sauna ticket cannot be renewed before its first offered date",()=>{
 const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
   admission:item.offers.map(row=>({...structuredClone(row),url:item.previousUrl,checkedAt:"2026-12-30T09:23:34.818Z"}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 const candidate={market:"fi",facilities:[f]};
 assert.equal(finnishTicketPages("fi",f,before,true).length,0);
 const page=finnishTicketPages("fi",f,after,true)[0]; assert.equal(page.item,item);
 const fixture="<title>Niskalammen avantosauna</title><main><h1>Niskalammen avantosauna</h1><p>"+item.evidence.join(" ")+"</p></main>";
 const proof={...page,item:{...item,digest:finnishTicketArticle(fixture,item.url).digest}};
 assert.equal(applyReviewedFinnishTickets(candidate,after),false);
 assert.throws(()=>applyFinnishTicketPage(proof,section,fixture,before));
 assert.throws(()=>applyFinnishTicketPage(proof,section,fixture.replace("vain ennakkoon","ilman varausta"),after));
 assert.equal(applyFinnishTicketPage(proof,section,fixture,after),true);
 assert.deepEqual(section.admission,item.updated.map(row=>({...row,url:item.url,checkedAt:after})));
 assert.match(section.admission[0].terms[0],/ennakkovarauksella/u);
 assert.match(section.admission[0].terms[1],/27\.2\. tai 27\.3\./u);
 assert.equal(finnishTicketPages("fi",f,"2027-04-01T00:00:00Z",true).length,0);
});
