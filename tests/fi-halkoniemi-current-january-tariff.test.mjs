import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-halkoniemen-sauna-nokia"),at=item.currentProof.checkedAt;
const before=new Date(Date.parse(at)-1).toISOString();
function fixture(){
 const extra={title:"Independent product",prices:["Other 5 €"],terms:[],url:"https://example.test/",checkedAt:"2026-12-31T21:45:57.953Z"};
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:false,
  hours:[{notes:["Separate electric sauna winter programme"]}],admission:[...item.updated.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-31T21:45:57.953Z"})),extra]};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return {s,f,c:{market:"fi",facilities:[f]},extra};
}
test("Halkoniemi current ordinary public tariff restores the exact stale offer only",()=>{
 const {s,c,extra}=fixture(),old=structuredClone(s.admission),hours=structuredClone(s.hours);
 assert.equal(applyReviewedFinnishTickets(c,before),false);assert.deepEqual(s.admission,old);
 assert.equal(applyReviewedFinnishTickets(c,at),true);assert.deepEqual(s.admission,[...item.updated.map(r=>({...r,url:item.url,checkedAt:at})),extra]);
 assert.deepEqual(s.hours,hours);assert.equal(applyReviewedFinnishTickets(c,at),false);
 assert.deepEqual(s.admission[0].prices,["Aikuiset: 8 €","Alle 15-vuotiaat: 2 €"]);assert.doesNotMatch(JSON.stringify(s.admission[0]),/Jäsenmaksu 2026/u);
});
test("Halkoniemi current proof rejects other premises or revised ordinary prices",()=>{
 const {s,f}=fixture();assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other address"}]},at,true).filter(p=>p.item===item).length,0);
 const html="<title>Nokian Talviuimarit</title><main>"+item.currentProof.evidence.map(p=>"<p>"+p+"</p>").join("")+"</main>";
 const revised={...item,currentProof:{...item.currentProof,digest:finnishTicketArticle(html,item.url).digest}};
 const page={sectionId:s.id,url:item.url,item:revised};assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("8€","9€"),at));
 assert.equal(applyFinnishTicketPage(page,s,html,at),true);
});
