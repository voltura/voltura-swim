import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
function facility(item,prior,url=item.url){
 const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
 admission:prior.map(row=>({...structuredClone(row),url,checkedAt:"2026-12-12T23:46:00.000Z"})),
 hours:[{label:"independent schedule"}]};
 return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
}
test("Lenkkisauna incorrect free-price inference is withdrawn, not a resolved price question",()=>{
 const item=finnishTicketTables.find(x=>x.section==="fi-lenkkisauna-asikkala"),f=facility(item,item.offers),s=f.sections[0];
 const independent={title:"Independent price",prices:["12 €"],terms:[],url:"https://example.org/independent",checkedAt:"2026-12-31T12:00:00Z"};
 s.admission.push(structuredClone(independent));const at="2026-12-31T14:00:00Z",[p]=finnishTicketPages("fi",f,at,true);
 assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
 assert.equal(s.admission[0].prices.length,0);assert.deepEqual(s.admission[1],independent);
 assert.deepEqual(s.hours,[{label:"independent schedule"}]);
 const corrected=facility(item,item.offers);corrected.sections[0].admission[0].prices=["changed source rate"];
 assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},corrected.sections[0],"",at),false);
});
test("Suomensaari 2027 private rental is date gated and accepts exact old tariff editions",()=>{
 const item=finnishTicketTables.find(x=>x.section==="fi-suomensaaren-sauna-tampere");
 for(const prior of [item.offers,item.seedOffers]){
  const f=facility(item,prior),s=f.sections[0];
  assert.equal(finnishTicketPages("fi",f,"2027-01-01T10:00:00Z",true).length,0);
  const at="2027-01-02T10:00:00Z",[p]=finnishTicketPages("fi",f,at,true);
  assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
  assert.ok(s.admission[0].prices.some(x=>x.includes("100 €/h")&&x.includes("60 €/h")));
 }
});
