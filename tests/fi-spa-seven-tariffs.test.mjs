import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const at="2026-12-31T11:12:00Z";
test("seven reviewed spa tariffs accept only original or last-owned offers, preserve other products",()=>{
 for(const section of ["fi-allas-pool","fi-flamingo-spa","fi-flamingo-spa-vesipuisto","fi-holiday-club-caribian-kylpyla","fi-kylpylahotelli-rauhalahti","fi-naantalin-kylpyla","fi-saimaan-rauhan-kylpyla"]){
  const item=finnishTicketTables.find(r=>r.section===section);
  const html="<title>Tariff</title><main><h1>Tariff</h1><p>"+item.evidence.join(" ")+"</p></main>";
  for(const prior of [item.offers,item.seedOffers].filter(Boolean)){
   const other={title:"Independent",prices:["1 €"],terms:[],url:"https://example.com/other",checkedAt:"2026-12-30T09:00:00Z"};
   const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,reservationOnly:item.reservationOnly,
    admission:[...prior.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-30T09:30:00Z"})),other]};
   const f={id:item.facility??item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
   const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);assert.ok(page);
   const proof={...page,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
   const edited=structuredClone(s);edited.admission[0].terms.push("Independent edit");
   assert.equal(applyFinnishTicketPage(proof,edited,html,at),false);
   assert.throws(()=>applyFinnishTicketPage(proof,s,html.replace(item.evidence[0],"changed"),at));
   assert.equal(applyFinnishTicketPage(proof,s,html,at),true);
   assert.deepEqual(s.admission,[...item.updated.map(r=>({...r,url:item.url,checkedAt:at})),other]);
   assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  }
 }
});
