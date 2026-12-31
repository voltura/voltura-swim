import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
test("Hollola and Kristinestad extra published fees preserve existing admission and owned earlier versions",()=>{
 for(const id of ["fi-hollolan-uimahalli","fi-kristiinankaupungin-uimahalli"]){
  const item=finnishTicketTables.find(x=>x.section===id);
  for(const old of [item.offers,...(item.seedOffers?[item.seedOffers]:[])]){
   const s={id,name:item.name,address:item.address,website:item.website,environment:item.environment,
    admission:old.map(x=>({...structuredClone(x),url:item.url,checkedAt:"2026-12-30T00:00:00Z"}))};
   const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
   const at="2026-12-31T14:00:00Z", [page]=finnishTicketPages("fi",f,at,true);
   assert.ok(page);
   assert.equal(applyFinnishTicketPage({...page,item:{...item,verify:()=>true}},s,"",at),true);
   assert.deepEqual(s.admission.map(({url:_url,checkedAt:_at,...row})=>row),item.updated);
   const prices=s.admission.flatMap(x=>x.prices).join(" ");
   if(id.includes("hollola")){assert.ok(prices.includes("Kertamaksu 8,50 €"));assert.ok(prices.includes("Lasten uimakoulu 40 €"));}
   else {assert.ok(prices.includes("vuosikortti 45 €"));assert.ok(prices.includes("25 maksutonta uintikertaa"));}
  }
 }
});
