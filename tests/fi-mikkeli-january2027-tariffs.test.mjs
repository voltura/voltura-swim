import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { finnishTicketDocumentReviews as reviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
import { stableFinnishTariffSlots } from "../scripts/fi-stable-tariff-slots.mjs";
test("Mikkeli two shared Jan4 tariffs accept exact prior renewals but preserve changed or newer independent data",()=>{
 for(const id of ["fi-naisvuoren-uimahalli","fi-viihdeuimala-rantakeidas"]){
  const old=reviews.find(x=>x.section===id&&!x.from),item=reviews.find(x=>x.section===id&&x.from);
  assert.equal(old.through,"2027-01-03");assert.deepEqual(old.offer,item.formerOffer);
  const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
   admission:[{...structuredClone(old.offer),url:old.url,checkedAt:"2027-01-02T20:00:00Z"}]};
  const f={id,municipalityCode:item.code,sections:[s]};
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-02T21:59:59Z",true)[0]?.url,old.url);
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-03T21:59:59Z",true).length,0);
  const at="2027-01-03T22:00:00Z";
  const [p]=finnishTicketDocuments("fi",f,at,true);assert.equal(p?.url,item.url);
  const newer=structuredClone(f);newer.sections[0].admission[0].checkedAt="2027-01-04T01:00:00Z";
  assert.equal(finnishTicketDocuments("fi",newer,at,true).length,0);
  const changed=structuredClone(f);changed.sections[0].admission[0].terms=["independent correction"];
  assert.equal(finnishTicketDocuments("fi",changed,at,true).length,0);
  const bytes=new Uint8Array([1,2,3]),html='<title>Tariff</title><main><h1>Tariff</h1><a href="'+item.url+'">Liikuntapalveluiden hinnasto 2027</a></main>';
  const proof={...p,item:{...item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,item).digest}};
  assert.equal(applyFinnishTicketDocument(proof,s,{html,bytes},at),true);
  assert.equal(s.admission[0].url,item.url);
  assert.ok(s.admission[0].prices.includes("Aikuiset 7,10 €, arkipäivisin klo 14–16 5,80 €"));
  assert.equal(s.admission[0].prices.some(x=>x.includes("Rantakeidas")),id.endsWith("rantakeidas"));
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-05T10:00:00Z",true).length,1);
 }
 const slots=stableFinnishTariffSlots(reviews.map(x=>x.url),"document");
 const newUrl="https://mikkeli.fi/wp-content/uploads/2026/11/Liikuntapalveluiden-hinnasto-2027-1-1.pdf";
 assert.equal(slots.get(newUrl),15);
 assert.ok([...slots.values()].filter(slot=>slot===15).length<=2);
 // Global date-active slot balance is checked in fi-ticket-documents.test.mjs.
});
