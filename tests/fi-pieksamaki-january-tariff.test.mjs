import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { finnishTicketDocumentReviews as reviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments, applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
import { stableFinnishTariffSlots } from "../scripts/fi-stable-tariff-slots.mjs";
test("Pieksämäki documented 2027 edition supersedes exact old tariff only after local New Year",()=>{
  const id="fi-pieksamaen-uimahalli";
  const old=reviews.find(x=>x.section===id&&!x.from),item=reviews.find(x=>x.section===id&&x.from);
  const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
    admission:[{...structuredClone(old.offer),url:old.url,checkedAt:"2026-12-31T10:46:05.058Z"}]};
  const f={id,municipalityCode:item.code,sections:[s]};
  assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T21:59:59Z",true).length,0);
  const at="2026-12-31T22:00:00Z",pages=finnishTicketDocuments("fi",f,at,true);
  assert.equal(pages.length,1);
  const bytes=new Uint8Array([1,2,3]),html='<title>Tariff</title><main><h1>Tariff</h1><p>Liikuntatoimenhinnasto2026 <a href="'+item.url+'">Liikuntatoimenhinnasto2027</a></p></main>';
  const proof={...pages[0],item:{...item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,item).digest}};
  assert.equal(applyFinnishTicketDocument(proof,s,{html,bytes},at),true);
  assert.equal(s.admission.length,1);
  assert.equal(s.admission[0].url,item.url);
  assert.ok(s.admission[0].prices.includes("Aikuinen 10 kertaa 50 €, 25 kertaa 120 €, 50 kertaa 240 €"));
  assert.ok(!s.admission[0].prices.some(x=>x.includes("29")));
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-01T22:00:00Z",true).length,1);
  s.admission[0].terms=["independent correction"];
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-02T22:00:00Z",true).length,0);
  assert.equal(stableFinnishTariffSlots(reviews.map(x=>x.url),"document").get(item.url),13);
});
