import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
test("Palaisten current operator route and Kemi extra fees preserve exact old ownership",()=>{
 const at="2026-12-31T14:00:00Z";
 for(const id of ["fi-palaisten-sauna-marttila","fi-kemin-uimahalli"]){
  const item=finnishTicketTables.find(x=>x.section===id);
  for(const prior of [item.offers,...(item.seedOffers?[item.seedOffers]:[])]){
   const s={id,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:prior.map(x=>({...structuredClone(x),url:item.previousUrl??item.url,checkedAt:"2026-12-30T00:00:00Z"}))};
   const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
   const [p]=finnishTicketPages("fi",f,at,true);assert.ok(p);
   assert.equal(applyFinnishTicketPage({...p,item:{...item,verify:()=>true}},s,"",at),true);
   assert.deepEqual(s.admission.map(({url:_u,checkedAt:_a,...row})=>row),item.updated);
   if(id.includes("palaisten")){assert.ok(s.admission[0].prices.includes("10 kertaa 43 €"));assert.equal(finnishTicketPages("fi",f,"2027-01-02T10:00:00Z",true).length,1);}
   else {assert.ok(s.admission[1].prices.includes("Tilaussauna 11 €/henkilö tai 3–5 henkilön ryhmä 37 €"));assert.equal(finnishTicketPages("fi",f,"2027-05-01T10:00:00Z",true).length,0);}
  }
 }
});
