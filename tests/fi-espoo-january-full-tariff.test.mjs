import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
const ids=["fi-espoonlahden-uimahalli","fi-keski-espoon-uimahalli","fi-matinkylan-uimahalli","fi-leppavaaran-uimahalli"];
test("Espoo exact prior same-source offer can migrate only to the dated new edition",()=>{
 for(const id of ids){
  const [old,next]=finnishTicketDocumentReviews.filter(x=>x.section===id);
  assert.equal(old.through,"2026-12-31");
  assert.equal(next.from,"2027-01-01");
  assert.deepEqual(next.previousOffer,old.offer);
  const s={id,name:next.name,website:next.website,address:next.address,environment:next.environment,
    admission:[{...structuredClone(old.offer),url:old.url,checkedAt:"2026-12-30T00:00:00Z"}]};
  const f={id,municipalityCode:next.code,sections:[s]};
  const priorAt="2026-12-30T12:00:00Z",futureAt="2027-01-01T10:00:00Z";
  assert.deepEqual(finnishTicketDocuments("fi",f,priorAt,true).map(p=>p.item),[old]);
  assert.deepEqual(finnishTicketDocuments("fi",f,"2026-12-31T20:00:00Z",true),[]); // 24h freshness straddles midnight
  assert.throws(()=>applyFinnishTicketDocument({sectionId:id,url:next.url,item:next},s,"",priorAt),/validity/);
  assert.deepEqual(finnishTicketDocuments("fi",f,futureAt,true).map(p=>p.item),[next]);
  assert.ok(next.offer.prices.some(x=>x.includes("25 kerran uintiranneke 125 €")));
  assert.throws(()=>applyFinnishTicketDocument({sectionId:id,url:next.url,item:next},s,"<main>changed</main>",futureAt));
  s.admission[0].prices[0]="Independently corrected admission";
  assert.deepEqual(finnishTicketDocuments("fi",f,futureAt,true),[]);
 }
});
test("Outdoor 2027 rates preserve family and seasonal scope, with exact shared pass rates",()=>{
 const item=finnishTicketDocumentReviews.find(x=>x.section==="fi-leppavaaran-maauimala");
 assert.equal(item.from,"2027-01-01");
 assert.ok(item.offer.prices.some(x=>x.includes("Perhelippu 2 aikuista")));
 assert.ok(item.offer.prices.some(x=>x.includes("Liikkeelle-ranneke kaikille 66 €/182 pv")));
 assert.ok(item.offer.terms.some(x=>x.includes("kesäkauden")));
});
