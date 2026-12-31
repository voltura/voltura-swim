import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {finnishTicketTables} from "../scripts/fi-ticket-tables.mjs";
import {finnishTicketDocumentReviews} from "../scripts/fi-ticket-documents-reviewed.mjs";
import {finnishTicketDocuments,applyFinnishTicketDocument,applyReviewedFinnishTicketDocuments} from "../scripts/fi-ticket-documents.mjs";
import {finnishTariffArticle} from "../scripts/fi-ticket-documents-proof.mjs";
const item=finnishTicketDocumentReviews.find(r=>r.section==="fi-jamsan-uimahalli-koskikara");
const old=finnishTicketTables.find(r=>r.section===item.section);
const before="2026-12-31T21:59:59Z",after="2026-12-31T22:00:00Z";
const html='<title>Municipal tariffs</title><main><h1>Municipal tariffs</h1><a href="'+item.url+'">Sivistystoimialan taksat ja maksut v. 2027</a></main>';
const bytes=new TextEncoder().encode("Synthetic document for unit test only");
test("Koskikara 2027 approved tariff requires effective local date, linked document and exact prior row",()=>{
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
   admission:[{...structuredClone(old.offers[0]),url:old.url,checkedAt:"2026-12-12T04:56:00.000Z"}]};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
 assert.equal(finnishTicketDocuments("fi",f,before,true).some(p=>p.item===item),false);
 assert.equal(applyReviewedFinnishTicketDocuments({market:"fi",facilities:[f]},after),false);
 const page=finnishTicketDocuments("fi",f,after,true).find(p=>p.item===item);assert.ok(page);
 const proof={...page,item:{...item,digest:finnishTariffArticle(html,item).digest,sha256:createHash("sha256").update(bytes).digest("hex")}};
 assert.throws(()=>applyFinnishTicketDocument(proof,section,{html,bytes},before));
 assert.throws(()=>applyFinnishTicketDocument(proof,section,{html,bytes:new Uint8Array()},after));
 assert.throws(()=>applyFinnishTicketDocument(proof,section,{html:html.replace("<a ","<a hidden "),bytes},after));
 assert.equal(applyFinnishTicketDocument(proof,section,{html,bytes},after),true);
 assert.deepEqual(section.admission,[{...item.offer,url:item.url,checkedAt:after}]);
 assert.equal(finnishTicketDocuments("fi",f,"2027-12-31T12:00:00Z",true).some(p=>p.item===item),false);
 assert.equal(finnishTicketDocuments("fi",{...f,operator:"Other"},after,true).length,0);
});
