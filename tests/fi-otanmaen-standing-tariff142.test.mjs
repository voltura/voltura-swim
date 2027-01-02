import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {finnishTicketDocumentReviews} from "../scripts/fi-ticket-documents-reviewed.mjs";
import {finnishTicketDocuments,applyReviewedFinnishTicketDocuments,applyFinnishTicketDocument} from "../scripts/fi-ticket-documents.mjs";
import {finnishTariffArticle} from "../scripts/fi-ticket-documents-proof.mjs";
const item=finnishTicketDocumentReviews.find(r=>r.section==="fi-otanmaen-maauimala");
const at=item.verifiedAt,early=new Date(Date.parse(at)-1).toISOString();
const fixture=()=>{const s={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
 hours:[{notes:["independent past summer closure"]}],admission:[{title:"Kertaliput, kesäkausi 2026",prices:["Aikuiset 5,40 €","Alennettu 4,70 €","Lapset 4–7 vuotta 3,40 €"],terms:["Alle 4-vuotiaat maksutta.","Kausi 1.6.–9.8.2026."],url:item.formerUrl,checkedAt:"2026-12-12T03:40:00.000Z"}]};
 const f={id:item.section,name:item.name,operator:"Kajaani",municipalityCode:item.code,sections:[s]};return {s,f,c:{market:"fi",facilities:[f]}};};
test("Otanmäen current standing exact public tariff retains seasonal uncertainty and previous independent status",()=>{
 const{s,f,c}=fixture(),before=structuredClone(s);
 assert.equal(finnishTicketDocuments("fi",f,early,true).some(p=>p.item===item),false);
 assert.ok(finnishTicketDocuments("fi",f,at,true).some(p=>p.item===item));
 assert.equal(applyReviewedFinnishTicketDocuments(c,at),true);
 assert.deepEqual(s.admission,[{...item.offer,url:item.url,checkedAt:item.checkedAt}]);
 assert.match(s.admission[0].terms[0],/Kesän 2027 toiminta-ajasta tai lopullisesta hinnasta ei ole vielä vahvistusta/);
 assert.equal(s.admission[0].prices.some(p=>/kuntosali|urheilutalo/i.test(p)),false);
 const changed=structuredClone(s);changed.admission=before.admission;assert.deepEqual(changed,before);
 const newer=fixture();newer.s.admission[0].checkedAt="2027-01-02T05:46:00.000Z";
 assert.equal(applyReviewedFinnishTicketDocuments(newer.c,at),false);
});
test("Otanmäki tariff rejects document/link changes and wrong outdoor identity",()=>{
 const{s,f}=fixture(),bytes=new TextEncoder().encode("synthetic reviewed PDF"),html='<title>Tariff</title><main><a href="'+item.url+'">Liikunnan maksut ja taksat 1.1.2026 alkaen</a></main>';
 const proof={...item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,item).digest};
 const page={sectionId:s.id,url:item.url,item:proof};
 assert.throws(()=>applyFinnishTicketDocument(page,s,{html,bytes:new TextEncoder().encode("changed")},at));
 assert.throws(()=>applyFinnishTicketDocument(page,s,{html:html.replace(item.url,"https://example.org/"),bytes},at));
 assert.equal(applyFinnishTicketDocument(page,s,{html,bytes},at),true);
 assert.equal(finnishTicketDocuments("fi",{...f,sections:[{...s,address:"Other"}]},at,true).some(p=>p.item===item),false);
});
