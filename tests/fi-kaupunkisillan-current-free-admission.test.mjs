import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-kaupunkisillan-maauimala"),at=item.checkedAt;
const before=new Date(Date.parse(at)-1).toISOString();
function fixture(){
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,reservationOnly:false,
  hours:[{notes:["Kesän 2027 toiminta-aika vahvistamatta"]}],admission:structuredClone(item.initialAdmission)};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return {s,f,c:{market:"fi",facilities:[f]}};
}
test("Kaupunkisilta standing free summer entry replaces only its exact unpriced old statement; no opening schedule",()=>{
 const {s,c}=fixture(),old=structuredClone(s.admission),hours=structuredClone(s.hours);
 assert.equal(applyReviewedFinnishTickets(c,before),false);assert.deepEqual(s.admission,old);
 assert.equal(applyReviewedFinnishTickets(c,at),true);assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.deepEqual(s.hours,hours);assert.equal(applyReviewedFinnishTickets(c,at),false);
 assert.deepEqual(s.admission[0].prices,["Maksuton sisäänpääsy"]);
 const other=fixture();other.s.admission[0].terms.push("Different evidence");assert.equal(applyReviewedFinnishTickets(other.c,at),false);
 assert.equal(finnishTicketPages("fi",other.f,"2027-06-01T00:00:00Z",true).filter(p=>p.item===item).length,0);
});
test("Kaupunkisilta exact live price evidence rejects another site or changed free policy",()=>{
 const {s,f}=fixture();assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other address"}]},at,true).filter(p=>p.item===item).length,0);
 const html="<title>Venues for sports - Hyvinkään kaupunki</title><main>"+item.evidence.map(p=>"<p>"+p+"</p>").join("")+"</main>";
 const revised={...item,digest:finnishTicketArticle(html,item.url).digest};
 const page={sectionId:s.id,url:item.url,item:revised};assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("Free of charge","Fee"),at));
 assert.equal(applyFinnishTicketPage(page,s,html,at),true);
});
