import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const id="fi-urpolan-kartano-viikinkisauna-humppila",at="2027-01-02T13:15:00Z";
const [prior,item]=finnishTicketTables.filter(i=>i.section===id).slice(-2);
function destination(){
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:true,
  admission:prior.updated.map(row=>({...structuredClone(row),url:prior.url,checkedAt:prior.currentProof.checkedAt}))};
 const f={id,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return {s,f,c:{market:"fi",facilities:[f]}};
}
test("Urpola preserves every prior price, separates whole group rates and marks seasonal limits",()=>{
 const{s,f,c}=destination(),old=structuredClone(s);
 assert.ok(finnishTicketPages("fi",f,"2027-01-02T11:00:00Z",true).some(p=>p.item===prior));
 assert.deepEqual(finnishTicketPages("fi",f,at,true).map(p=>p.item),[item]);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s,{...old,admission:item.updated.map(row=>({...row,url:item.url,checkedAt:item.checkedAt}))});
 for(const price of old.admission[0].prices)assert.ok(s.admission[0].prices.includes(price));
 assert.match(s.admission[0].prices.at(-1),/vain touko–syyskuu/);
 assert.equal(s.admission[1].prices[0],"1 800 € + 9 €/henkilö");
 assert.equal(s.admission[2].prices[0],"2 300 € + 9 €/henkilö");
 assert.match(s.admission[2].scope,/Vain touko–syyskuu/);
 for(const change of [s=>{s.address="Other";},s=>{s.admission[0].prices[0]+=" separately edited";},s=>{s.admission[0].checkedAt="2027-01-02T12:20:00Z";}]){
   const altered=destination();change(altered.s);const old=structuredClone(altered.c);
   applyReviewedFinnishTickets(altered.c,at);assert.deepEqual(altered.c,old);
 }
});
