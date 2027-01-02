import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage} from "../scripts/fi-ticket-pages.mjs";
const id="fi-saaren-uimahalli",at="2027-01-02T13:15:00Z";
const [publicTicket,item]=finnishTicketTables.filter(i=>i.section===id).slice(-2);
function destination(){
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
  admission:publicTicket.offers.map(row=>({...structuredClone(row),url:publicTicket.url,checkedAt:"2026-12-12T03:52:00.000Z"}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return {s,f,c:{market:"fi",facilities:[f]}};
}
test("private sauna and pool rates preserve the public tariff and its future date gate",()=>{
 const{s,f,c}=destination(),old=structuredClone(s);
 assert.equal(publicTicket.from,"2027-01-11");
 assert.equal(publicTicket.through,"2027-05-14");
 assert.ok(!finnishTicketPages("fi",f,"2027-01-02T11:00:00Z",true).some(p=>p.item===item));
 const pages=finnishTicketPages("fi",f,at,true);
 assert.deepEqual(pages.map(p=>p.item),[item]);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s,{...old,admission:[...old.admission,...item.offers.map(row=>({...row,url:item.url,checkedAt:item.checkedAt}))]});
 assert.deepEqual(s.admission[0],old.admission[0]);
 assert.equal(s.admission[1].prices[0],"Ensimmäinen tunti 29 €");
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 assert.ok(finnishTicketPages("fi",f,"2027-01-11T13:00:00Z",true).some(p=>p.item===publicTicket));
 for(const change of [s=>{s.address="Other";},s=>{s.admission[0].prices[0]+=" separately edited";},s=>{s.admission[0].checkedAt="2027-01-02T13:00:00Z";}]){
   const altered=destination();change(altered.s);const old=structuredClone(altered.c);
   applyReviewedFinnishTickets(altered.c,at);assert.deepEqual(altered.c,old);
 }
 const fake="<html><head><title>Parikkala - Varaa aika</title></head><body><main>Saaren uimahallin allas Akapohjantie 19, 59510 SAARI Tilaussauna ja allasosasto on varattavissa klo 11-20 29,00 €/tunti, seuraava alkava tunti: 18,00 €/tunti</main></body></html>";
 assert.throws(()=>applyFinnishTicketPage(pages[0],destination().s,fake,at),/evidence changed/);
});
