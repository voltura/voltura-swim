import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const item=finnishTicketTables.find(r=>r.section==="fi-vierumaen-uimahalli"),at=item.currentProof.checkedAt;
function fixture(){
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
 hours:[{notes:["Separate conflicting holiday programme retained"]}],admission:item.updated.map(r=>({...r,url:item.url,checkedAt:item.checkedAt}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return{s,f,c:{market:"fi",facilities:[f]}};
}
test("current exact ordinary and sports-hall combined price receipts renewed independently of hours",()=>{
 const{s,c}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(at)-1).toISOString();
 assert.equal(applyReviewedFinnishTickets(c,before),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.deepEqual(s.hours,hours);
 assert.notEqual(item.currentProof.digest,item.digest);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("current exact tariff needs its changed article, not the historical receipt or another destination",()=>{
 const{s,f}=fixture(),html="<title>Venue</title><main>"+item.currentProof.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...item,currentProof:{...item.currentProof,digest:finnishTicketArticle(html,item.url).digest}};
 const page={sectionId:s.id,url:item.url,item:revised};
 assert.throws(()=>applyFinnishTicketPage(page,s,html.replace("Aikuinen 12,50","Aikuinen 13,50"),at));
 assert.throws(()=>applyFinnishTicketPage(page,s,html,item.checkedAt));
 assert.equal(applyFinnishTicketPage(page,s,html,at),true);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).filter(p=>p.item.section===item.section).length,0);
});
