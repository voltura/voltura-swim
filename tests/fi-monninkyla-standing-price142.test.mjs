import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,finnishTicketPages,applyFinnishTicketPage} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-monninkylan-maauimala"),at=item.checkedAt;
const fixture=()=>{const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,admission:item.offers.map(r=>({...structuredClone(r),url:item.url,checkedAt:"2026-12-12T03:58:00.000Z"})),hours:[{notes:["known closed season"]}]};const f={id:item.facility,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};return {s,f,c:{market:"fi",facilities:[f]}};};
test("Monninkylä current adopted standing prices remain separate from expired summer clocks",()=>{
 const{s,f,c}=fixture(),before=structuredClone(s);
 assert.equal(finnishTicketPages("fi",f,new Date(Date.parse(at)-1).toISOString(),true).some(p=>p.item===item),false);
 assert.ok(finnishTicketPages("fi",f,at,true).some(p=>p.item===item));assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));assert.deepEqual(s.admission[0].prices,before.admission[0].prices);
 assert.match(s.admission[0].terms[0],/lopullisia hintoja ei ole vahvistettu/);assert.match(s.admission[1].terms[0],/korttimyyntiä/);assert.deepEqual({...s,admission:before.admission},before);
 const other=fixture();other.s.admission[0].prices[0]="Independent current fee";assert.equal(applyReviewedFinnishTickets(other.c,at),false);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).some(p=>p.item===item),false);
});
test("Monninkylä proof requires full exact current named standing article",()=>{
 const{s}=fixture();const html="<title>Monninkylä</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";const synthetic={...item,digest:finnishTicketArticle(html,item.url).digest};
 assert.throws(()=>applyFinnishTicketPage({sectionId:s.id,url:item.url,item:synthetic},s,html.replace("Aikuinen 6 €","Aikuinen 7 €"),at),/conditions changed/);
 assert.equal(applyFinnishTicketPage({sectionId:s.id,url:item.url,item:synthetic},s,html,at),true);
});

test("Ahvenisto current published undated outdoor tariff retains seasonal uncertainty",()=>{
 const row=finnishTicketTables.find(r=>r.section==="fi-ahveniston-maauimala");const s={id:row.section,name:row.name,address:row.address,website:row.website,environment:row.environment,admission:row.offers.map(r=>({...structuredClone(r),url:row.url,checkedAt:"2026-12-12T04:04:00.000Z"})),hours:[{notes:["known closed season"]}]};const f={id:row.facility,name:row.owner,operator:row.operator,municipalityCode:row.code,sections:[s]},c={market:"fi",facilities:[f]},before=structuredClone(s);
 assert.equal(finnishTicketPages("fi",f,new Date(Date.parse(row.checkedAt)-1).toISOString(),true).some(p=>p.item===row),false);
 assert.equal(applyReviewedFinnishTickets(c,row.checkedAt),true);assert.deepEqual(s.admission,row.updated.map(r=>({...r,url:row.url,checkedAt:row.checkedAt})));assert.deepEqual(s.admission[0].prices,before.admission[0].prices);assert.match(s.admission[0].terms[1],/lopullisia hintoja eikä aukioloa ole vahvistettu/);assert.deepEqual({...s,admission:before.admission},before);
 const html="<title>Ahveniston maauimala</title><main>"+row.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";const synthetic={...row,digest:finnishTicketArticle(html,row.url).digest};assert.throws(()=>applyFinnishTicketPage({sectionId:s.id,url:row.url,item:synthetic},s,html.replace("Aikuiset 5,10€","Aikuiset 6,10€"),row.checkedAt),/conditions changed/);
});
