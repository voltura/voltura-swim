import test from "node:test";
import assert from "node:assert/strict";
import {finnishTicketDocumentReviews} from "../scripts/fi-ticket-documents-reviewed.mjs";
import {applyReviewedFinnishTicketDocuments,applyFinnishTicketDocument,finnishTicketDocuments} from "../scripts/fi-ticket-documents.mjs";
import {finnishTariffArticle} from "../scripts/fi-ticket-documents-proof.mjs";
const [prior,item]=finnishTicketDocumentReviews.filter(r=>r.section==="fi-nivalan-uimahalli-uikko"),at=item.checkedAt;
const before=new Date(Date.parse(at)-1).toISOString();
function fixture(){
 const checkedAt="2026-12-31T10:16:10.365Z",other={title:"Independent product",prices:["1 €"],terms:[],url:"https://example.test/other",checkedAt};
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
 hours:[{notes:["Independent programme"]}],admission:[{...structuredClone(prior.offer),url:item.url,checkedAt},other]};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return{s,f,other,c:{market:"fi",facilities:[f]}};
}
test("exact observed revision changes only its own historical ordinary row at actual observation",()=>{
 const{s,c,f,other}=fixture(),hours=structuredClone(s.hours);
 assert.deepEqual(finnishTicketDocuments("fi",f,before,true).map(p=>p.item),[prior]);
 assert.equal(applyReviewedFinnishTicketDocuments(c,before),false);
 assert.deepEqual(finnishTicketDocuments("fi",f,at,true).map(p=>p.item),[item]);
 assert.equal(applyReviewedFinnishTicketDocuments(c,at),true);
 assert.deepEqual(s.admission,[{...item.offer,url:item.url,checkedAt:at},other]);
 assert.deepEqual(s.hours,hours);
 assert.equal(applyReviewedFinnishTicketDocuments(c,at),false);
});
test("reject old retired source or altered current evidence and unrelated receipt",()=>{
 const{s,f,c}=fixture(),html="<title>Uimala</title><main>"+item.evidence.map(v=>"<p>"+v+"</p>").join("")+"</main>";
 const revised={...item,digest:finnishTariffArticle(html,item).digest};
 const page={sectionId:s.id,url:item.url,item:revised};
 assert.throws(()=>applyFinnishTicketDocument({sectionId:s.id,url:prior.url,item:prior},s,html,at));
 assert.throws(()=>applyFinnishTicketDocument(page,s,html.replace("Aikuiset 7 €","Aikuiset 8 €"),at));
 assert.throws(()=>applyFinnishTicketDocument(page,s,html,before));
 assert.equal(finnishTicketDocuments("fi",{...f,sections:[{...s,address:"Other"}]},at,true).filter(p=>p.item.section===item.section).length,0);
 s.admission[0].prices.push("Different offer");
 assert.equal(applyReviewedFinnishTicketDocuments(c,at),false);
 s.admission[0].prices.pop();assert.equal(applyFinnishTicketDocument(page,s,html,at),true);
});
