import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const at="2027-01-02T13:15:00Z";
for(const id of ["fi-kakola-spa","fi-roiske-arctic-sauna-retreat-rovaniemi"]){
 const [prior,item]=finnishTicketTables.filter(i=>i.section===id).slice(-2);
 function destination(){
   const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
     admission:prior.updated.map(row=>({...structuredClone(row),url:prior.url,checkedAt:"2027-01-01T12:45:22.028Z"}))};
   const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
   return {s,f,c:{market:"fi",facilities:[f]}};
 }
 test(id+" preserves the existing current admission and adds the separate verified offer",()=>{
   const {s,f,c}=destination(),old=structuredClone(s);
   assert.ok(finnishTicketPages("fi",f,"2027-01-02T11:00:00Z",true).some(p=>p.item===prior));
   assert.deepEqual(finnishTicketPages("fi",f,at,true).map(p=>p.item),[item]);
   assert.equal(applyReviewedFinnishTickets(c,at),true);
   assert.deepEqual(s,{...old,admission:item.updated.map(row=>({...row,url:item.url,checkedAt:item.checkedAt}))});
   if(id==="fi-kakola-spa"){
     for(const price of old.admission[0].prices)assert.ok(s.admission[0].prices.includes(price));
     assert.match(s.admission[0].prices.at(-1),/300 €.*12 kk/);
   }else{
     assert.deepEqual(s.admission[0].prices.slice(0,2),old.admission[0].prices.slice(0,2));
     assert.match(s.admission[0].prices[2],/2026–2027 349 €/);
     assert.equal(s.admission[1].prices[0],"Alkaen 275 € / ryhmä, 1,5 h");
     assert.ok(!s.admission[0].prices.some(p=>p.includes("275")));
   }
   for(const change of [s=>{s.address="Other";},s=>{s.admission[0].prices[0]+=" separately edited";},s=>{s.admission[0].checkedAt="2027-01-02T12:20:00Z";}]){
     const altered=destination();change(altered.s);const old=structuredClone(altered.c);
     applyReviewedFinnishTickets(altered.c,at);assert.deepEqual(altered.c,old);
   }
 });
}
