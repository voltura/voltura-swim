import { test } from "node:test";
import assert from "node:assert/strict";
import { finnishTicketPages,applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { yrjonkatu2027Ticket } from "../scripts/fi-yrjonkatu-2027-ticket.mjs";
import { helsinkiFamilyTickets } from "../scripts/fi-helsinki-family-tickets.mjs";

const past="2026-12-31T16:55:00Z", future="2026-12-31T22:00:00Z";
const oldYrjo=finnishTicketReviews.find(x=>x.section==="fi-yrjonkatu");
const wintteri=finnishTicketTables.find(x=>x.section==="fi-wintterin-uimahalli");
const family=helsinkiFamilyTickets.find(x=>x.section==="fi-yrjonkatu" && x.from==="2026-12-19");
function facility(item, old, extra=[]) {
 const rows=old.offers.map(row=>({...structuredClone(row),url:old.url,checkedAt:"2026-12-30T00:00:00Z"}));
 return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[{id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,admission:[...rows,...extra]}]};
}
const familyRow={...family.offers[0],url:family.url,checkedAt:"2026-12-31T13:46:16.696Z"};
const venue=()=>facility(yrjonkatu2027Ticket,oldYrjo,[structuredClone(familyRow)]);
const page=(f,item,at)=>finnishTicketPages("fi",f,at,true).find(p=>p.item===item);

test("Yrjönkatu 2027 tariff not eligible before local January 1; family product supports new rates",()=>{
 const f=venue();
 assert.equal(page(f,yrjonkatu2027Ticket,past),undefined);
 assert.ok(page(f,yrjonkatu2027Ticket,future));
 assert.deepEqual(family.alternateSupplementalAdmissions[0].offers,yrjonkatu2027Ticket.updated);
 assert.ok(page(f, family, future));
});

test("Live municipal price evidence renews Wintteri and preserves the exact independent Yrjönkatu family offer",{skip:!process.env.VOLTURA_LIVE_FI_WINTTERI_YRJO},async()=>{
 for(const item of [wintteri,yrjonkatu2027Ticket]){
   const at=item===wintteri?past:future;
   const f=item===wintteri?facility(item,item):venue();
   const section=f.sections[0],p=page(f,item,at);
   const response=await fetch(item.url,{headers:{"accept-language":"fi-FI,fi;q=0.9"},redirect:"error",signal:AbortSignal.timeout(10000)});
   assert.equal(response.status,200);assert.equal(response.url,item.url);
   const html=await response.text();
   assert.equal(applyFinnishTicketPage(p,section,html,at),true);
   assert.deepEqual(section.admission.filter(x=>x.url===item.url).map(({url:_url,checkedAt:_checkedAt,...row})=>row),item.updated);
   if(item===yrjonkatu2027Ticket)assert.deepEqual(section.admission.at(-1),familyRow);
   const altered=html.replaceAll(item===wintteri?"7,00":"6,60","77,00");
   assert.throws(()=>applyFinnishTicketPage(p,section,altered,at),/conditions changed/);
   const owner=item===wintteri?facility(item,item):venue();
   owner.sections[0].admission[0].prices=["Manually reviewed special offer"];
   assert.equal(applyFinnishTicketPage(p,owner.sections[0],html,at),false);
 }
});
