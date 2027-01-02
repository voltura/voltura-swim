import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const id="fi-revontulen-saunamaailma-hankasalmi",at="2027-01-02T13:15:00Z";
const item=finnishTicketTables.find(i=>i.section===id);
function destination(){
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
  admission:item.supplementalAdmission.offers.map(row=>({...structuredClone(row),url:item.supplementalAdmission.url,checkedAt:"2027-01-01T12:45:22.028Z"}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return {s,f,c:{market:"fi",facilities:[f]}};
}
test("standing Laguna public and private tariffs leave the dated January 23 event untouched",()=>{
 const{s,f,c}=destination(),old=structuredClone(s);
 assert.ok(!finnishTicketPages("fi",f,"2027-01-02T11:00:00Z",true).some(p=>p.item===item));
 assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s,{...old,admission:[...old.admission,...item.offers.map(row=>({...row,url:item.url,checkedAt:item.checkedAt}))]});
 assert.deepEqual(s.admission[0],old.admission[0]);
 assert.equal(s.admission[1].prices[0],"Aikuinen 25 €");
 assert.equal(s.admission[2].prices[1],"Koko Laguna Beach 250 € / 2,5 h");
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 for(const change of [s=>{s.address="Other";},s=>{s.admission[0].prices[0]+=" separately edited";},s=>{s.admission[0].checkedAt="2027-01-02T12:25:00Z";}]){
   const altered=destination();change(altered.s);const old=structuredClone(altered.c);
   applyReviewedFinnishTickets(altered.c,at);assert.deepEqual(altered.c,old);
 }
});
