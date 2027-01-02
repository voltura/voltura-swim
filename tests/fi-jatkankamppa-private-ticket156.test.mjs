import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishWinterTickets} from "../scripts/fi-winter-tickets.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const id="fi-jatkankampan-savusauna",at="2027-01-02T13:15:00Z";
const item=finnishTicketTables.find(i=>i.section===id),publicTicket=finnishWinterTickets.find(i=>i.section===id);
function destination(){
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
  admission:publicTicket.updated.map(row=>({...structuredClone(row),url:publicTicket.url,checkedAt:"2026-12-31T22:16:36.004Z"}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return {s,f,c:{market:"fi",facilities:[f]}};
}
test("standing private group package is separate from the independently dated public event",()=>{
 const{s,f,c}=destination(),old=structuredClone(s);
 assert.ok(!finnishTicketPages("fi",f,"2027-01-02T11:00:00Z",true).some(p=>p.item===item));
 assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));
 // The original public event remains bounded to its existing date.
 assert.equal(publicTicket.through,"2027-01-19");
 assert.equal(publicTicket.expiresAt,"2027-01-19T21:00:00+02:00");
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s,{...old,admission:[...old.admission,...item.offers.map(row=>({...row,url:item.url,checkedAt:item.checkedAt}))]});
 assert.deepEqual(s.admission[0],old.admission[0]);
 assert.equal(s.admission[1].prices[0],"490 € / 2 h, enintään 20 henkilöä");
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 for(const change of [s=>{s.address="Other";},s=>{s.admission[0].prices[0]+=" separately edited";},s=>{s.admission[0].checkedAt="2027-01-02T12:20:00Z";}]){
   const altered=destination();change(altered.s);const old=structuredClone(altered.c);
   applyReviewedFinnishTickets(altered.c,at);assert.deepEqual(altered.c,old);
 }
});
