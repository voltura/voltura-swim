import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-jyvaskylan-saunakyla"),at=item.currentProof.checkedAt;
function fixture(){
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
 reservationOnly:true,hours:[{notes:["Weather-dependent programme kept"]}],
 admission:item.updated.map(r=>({...r,url:item.url,checkedAt:"2026-12-31T03:16:32.438Z"}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return{s,f,c:{market:"fi",facilities:[f]}};
}
test("January smoke-sauna event restores exact ticket only with current preregistration identity",()=>{
 const{s,c,f}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(at)-1).toISOString();
 assert.equal(applyReviewedFinnishTickets(c,before),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.equal(s.reservationOnly,true);
 assert.deepEqual(s.hours,hours);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.match(s.admission[0].terms.join(" "),/Maksa vasta 28\.1\.2027/u);
 assert.match(s.admission[0].terms.join(" "),/Vähintään 20 maksanutta osallistujaa/u);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 assert.equal(finnishTicketPages("fi",f,"2027-01-22T00:00:00+02:00",true).some(p=>p.item===item),false);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:false}]},"2026-12-31T12:00:00Z",true).some(p=>p.item===item),true);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:false}]},at,true).some(p=>p.item===item),false);
});
