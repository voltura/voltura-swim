import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketReviews } from "../scripts/fi-reviewed-tickets.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
const ids=["fi-haukiputaan-uimahalli-vesi-jatuli","fi-raatin-uimahalli"];
test("Oulu shared 2027 tariff adds all three named pools and preserves exact previous article ownership",()=>{
 const items=[...ids,"fi-linnanmaan-uimahalli"].map(id=>finnishTicketDocumentReviews.find(x=>x.section===id));
 assert.equal(new Set(items.map(x=>x.url)).size,1);
 assert.equal(new Set(items.map(x=>x.sha256)).size,1);
 for(const i of items){
  assert.equal(i.from,"2027-01-01");
  assert.ok(i.offer.terms.some(x=>x.includes("Päiväliikkuja-kortti vain")));
  assert.ok(i.offer.prices.some(x=>x.includes("Uusi OuluCard 3 €")));
 }
 for(const id of ids){
  const i=items.find(x=>x.section===id),old=finnishTicketReviews.find(x=>x.section===id);
  assert.equal(old.through,"2026-12-31");
  const s={id,name:i.name,website:i.website,address:i.address,environment:i.environment,
    admission:[{...old.offers[0],url:old.url,checkedAt:"2026-12-31T07:15:32.783Z"}]};
  const f={id,name:i.owner,operator:i.operator,municipalityCode:i.code,sections:[s]};
  assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T12:00:00Z",true).length,0);
  assert.equal(finnishTicketPages("fi",f,"2027-01-01T10:00:00Z",true).some(p=>p.item===old),false);
  const pages=finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true);
  assert.equal(pages.length,1);
  assert.throws(()=>applyFinnishTicketDocument(pages[0],s,{bytes:new Uint8Array(),html:"<main>wrong</main>"},"2027-01-01T10:00:00Z"),/document changed/);
  s.admission[0].prices=["changed"];
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true).length,0);
 }
});
