import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
test("five future Finnish tariffs only activate on/after existing date gates",()=>{
 for(const id of ["fi-vetelin-uimahalli", "fi-kauhtuan-sauna-hameenkyro", "fi-haapajarven-uimahalli", "fi-rautalammin-uimahalli", "fi-villa-vihta-ikaalinen"]){
  const item=finnishTicketTables.find(r=>r.section===id&&!r.supplementalAdmission);
  const at=item.from+"T08:00:00Z";
  const early="2026-12-31T11:20:00Z";
  const html="<title>Tariff</title><main><h1>Tariff</h1><p>"+item.evidence.join(" ")+"</p></main>";
  for(const prior of [item.offers,item.seedOffers].filter(Boolean)){
   const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,reservationOnly:item.reservationOnly,
    admission:prior.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-12T09:30:00Z"}))};
   const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
   assert.equal(finnishTicketPages("fi",f,early,true).some(p=>p.item===item),false);
   assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
   const page=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);assert.ok(page);
   const proof={...page,item:{...item,digest:finnishTicketArticle(html,item.url).digest}};
   assert.throws(()=>applyFinnishTicketPage(proof,s,html,early));
   const edited=structuredClone(s);edited.admission[0].terms.push("Independent");
   assert.equal(applyFinnishTicketPage(proof,edited,html,at),false);
   assert.equal(applyFinnishTicketPage(proof,s,html,at),true);
   assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
  }
 }
});
