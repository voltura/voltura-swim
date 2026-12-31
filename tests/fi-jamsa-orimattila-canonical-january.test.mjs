import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import facilities from "./fixtures/fi-tariff-current-2026-12-31/facilities.json" with {type:"json"};
const id="fi-jamsan-uimahalli-koskikara",at="2027-01-01T10:00:00Z";
test("Jämsä one canonical PDF rule accepts each exact previously reviewed form without conflicting local pass",()=>{
 const rules=finnishTicketDocumentReviews.filter(x=>x.section===id&&x.from==="2027-01-01");
 assert.equal(rules.length,1);
 const [item]=rules;
 const f=structuredClone(facilities.find(x=>x.id===id)),s=f.sections[0];
 assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T12:00:00Z",true).length,0);
 assert.equal(finnishTicketDocuments("fi",f,at,true).length,1);
 const makeProof=page=>{const bytes=new Uint8Array([1,2,3]),html='<title>Tariff</title><main><h1>Tariff</h1><a href="'+item.url+'">Sivistystoimialan taksat ja maksut v. 2027</a></main>';
  return {...page,item:{...item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,item).digest},data:{html,bytes}}};
 for(const prior of [item.previousOffer,item.offer]){
  const copy=structuredClone(f);copy.sections[0].admission=[{...structuredClone(prior),url:item.url,checkedAt:"2026-12-30T00:00:00Z"}];
  const [page]=finnishTicketDocuments("fi",copy,at,true);assert.ok(page);
  const p=makeProof(page);assert.equal(applyFinnishTicketDocument(p,copy.sections[0],p.data,at),true);
 }
 const p=makeProof(finnishTicketDocuments("fi",f,at,true)[0]);assert.equal(applyFinnishTicketDocument(p,s,p.data,at),true);
 const pass=finnishTicketTables.find(x=>x.section===id&&x.supplementalAdmission);
 assert.notEqual(pass.url,item.formerUrl);
 assert.deepEqual(pass.supplementalAdmission.offers,[item.offer]);
 const local={sectionId:id,url:pass.url,item:{...pass,verify:()=>true}};
 assert.equal(applyFinnishTicketPage(local,s,"","2027-01-01T10:01:00Z"),true);
 assert.equal(s.admission.length,2);const separate=structuredClone(s.admission[1]);
 const next=finnishTicketDocuments("fi",f,"2027-01-02T10:00:00Z",true);assert.equal(next.length,1);
 const renewed=makeProof(next[0]);assert.equal(applyFinnishTicketDocument(renewed,s,renewed.data,"2027-01-02T10:00:00Z"),true);
 assert.deepEqual(s.admission[1],separate);
 s.admission[0].prices=["independent correction"];
 assert.equal(finnishTicketDocuments("fi",f,"2027-01-03T10:00:00Z",true).length,0);
});
test("Orimattila 2027 local and nonlocal cards and combination products remain explicitly scoped",()=>{
 const item=finnishTicketDocumentReviews.find(x=>x.section==="fi-orimattilan-uimahalli"&&x.from==="2027-01-01");
 assert.ok(item.offer.prices.includes("+65-kortti puoli vuotta: orimattilalainen 60 €, ulkopaikkakuntalainen 100 €"));
 assert.ok(item.offer.prices.includes("Erityisuimakortti vuosi: orimattilalainen 70 €, ulkopaikkakuntalainen 123 €"));
 assert.ok(item.offer.terms.some(x=>x.includes("2,5 h")));
});
