import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {finnishTicketArticle} from "../scripts/fi-ticket-articles.mjs";
const items=finnishTicketTables.filter(i=>i.section==="fi-rantasauna-lohja"),i=items[0],at=items[1].currentProof.checkedAt;
function fixture(){const s={id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,hours:[{notes:["Independent changing room access"]}],admission:items.flatMap(t=>(t.updated??t.offers).map(r=>({...r,url:t.url,checkedAt:t.checkedAt})))};const f={id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[s]};return{s,f,c:{market:"fi",facilities:[f]}};}
test("current individual and seasonal product receipts restore separately and preserve exact ownership",()=>{const {s,c}=fixture(),old=structuredClone(s);
 assert.equal(applyReviewedFinnishTickets(c,new Date(Date.parse(i.currentProof.checkedAt)-1).toISOString()),false);
 assert.equal(applyReviewedFinnishTickets(c,i.currentProof.checkedAt),true);
 assert.equal(s.admission[0].checkedAt,i.currentProof.checkedAt);assert.deepEqual(s.admission[1],old.admission[1]);
 assert.equal(applyReviewedFinnishTickets(c,at),true);assert.equal(s.admission[1].checkedAt,at);assert.deepEqual(s.hours,old.hours);
 assert.deepEqual(s.admission.map(r=>r.prices),old.admission.map(r=>r.prices));
 assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("both current product renewals need exact current articles, identity and season",()=>{const{s,f}=fixture();
 for(const t of items){const html="<title>Venue</title><main>"+t.currentProof.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...t,currentProof:{...t.currentProof,digest:finnishTicketArticle(html,t.url).digest}};
 const page={sectionId:s.id,url:t.url,item:revised};assert.throws(()=>applyFinnishTicketPage(page,s,html.replace(t.currentProof.evidence[0],"changed"),at));
 assert.throws(()=>applyFinnishTicketPage(page,s,html,t.checkedAt));assert.equal(applyFinnishTicketPage(page,s,html,at),true);}
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,address:"Other"}]},at,true).length,0);
 assert.equal(finnishTicketPages("fi",f,"2027-03-28T15:00:00Z",true).length,0);
});
