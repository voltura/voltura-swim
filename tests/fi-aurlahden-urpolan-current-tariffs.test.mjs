import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
// This regression covers the original currentProof-based renewals. The new
// independent Urpola replacement edition is covered by its dedicated test.
const items=finnishTicketTables.filter(i=>i.currentProof&&["fi-aurlahden-sauna-lohja","fi-urpolan-kartano-viikinkisauna-humppila"].includes(i.section));
assert.deepEqual(items.map(i=>i.section).sort(),["fi-aurlahden-sauna-lohja","fi-urpolan-kartano-viikinkisauna-humppila"]);
function fixture(i){const s={id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,reservationOnly:true,hours:[{notes:["Independent programme"]}],admission:i.updated.map(r=>({...structuredClone(r),url:i.url,checkedAt:"2026-12-31T12:00:00Z"}))};const f={id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[s]};return {s,f,c:{market:"fi",facilities:[f]}};}
for(const i of items)test(`${i.section} exact original reservation tariff current proof restores independently`,()=>{
 const{s,f,c}=fixture(i),old=structuredClone(s),at=i.currentProof.checkedAt;
 assert.equal(applyReviewedFinnishTickets(c,new Date(Date.parse(at)-1).toISOString()),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);assert.deepEqual(s.admission,i.updated.map(r=>({...r,url:i.url,checkedAt:at})));assert.deepEqual(s.hours,old.hours);assert.equal(s.reservationOnly,true);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
 const html="<title>Venue</title><main>"+i.currentProof.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...i,currentProof:{...i.currentProof,digest:finnishTicketArticle(html,i.url).digest}};
 const page={sectionId:s.id,url:i.url,item:revised};assert.throws(()=>applyFinnishTicketPage(page,s,html.replace(i.currentProof.evidence[0],"changed"),at));
 assert.throws(()=>applyFinnishTicketPage(page,s,html,i.checkedAt));
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,reservationOnly:false}]},at,true).filter(p=>p.item===i).length,0);
 const altered=fixture(i);altered.s.admission[0].prices.push("edited");assert.equal(applyReviewedFinnishTickets(altered.c,at),false);
});
