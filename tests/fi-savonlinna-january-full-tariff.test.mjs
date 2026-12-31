import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
test("PikkuSaimaa exact 2027 document has full private, pass and key prices without inventing a child pass count",()=>{
 const item=finnishTicketDocumentReviews.find(x=>x.section==="fi-uimahalli-pikkusaimaa");
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,admission:[{...item.offer,url:item.url,checkedAt:"2026-12-30T00:00:00Z"}]};
 const f={id:item.section,municipalityCode:item.code,sections:[s]};
 assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T12:00:00Z",true).length,0);
 const [p]=finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true);assert.ok(p);
 assert.ok(item.offer.prices.some(x=>x.includes("käyntimäärää ei eritellä")));
 assert.ok(item.offer.prices.includes("Yksityissauna 59,50 €/h"));
 assert.ok(item.offer.terms.some(x=>x.includes("kadonneesta avaimesta 30 €")));
 assert.throws(()=>applyFinnishTicketDocument(p,s,{bytes:new Uint8Array([0])},"2027-01-01T10:00:00Z"),/document changed/);
});
