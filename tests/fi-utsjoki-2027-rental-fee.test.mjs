import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
test("Utsjoki verified rental charge resumes after holiday closure without inventing series card prices",()=>{
 const item=finnishTicketTables.find(x=>x.section==="fi-utsjoen-uimahalli");
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:item.offers.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-12T03:42:00Z"}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 assert.equal(finnishTicketPages("fi",f,"2027-01-03T21:59:59Z",true).length,0);
 const at="2027-01-03T22:00:00Z",pages=finnishTicketPages("fi",f,at,true);assert.equal(pages.length,1);const [p]=pages;assert.equal(p.item,item);
 assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
 assert.ok(s.admission[0].prices.includes("Pyyhkeet ja uimavaatteet 2 €"));
 assert.ok(s.admission[0].terms.includes("Myynnissä 10 ja 25 kerran sarjalippuja; hinnat kassalta."));
});
