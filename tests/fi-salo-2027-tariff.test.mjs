import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { admissionVisible } from "../src/model.ts";
import { finnishTicketDocumentReviews as reviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
import { stableFinnishTariffSlots } from "../scripts/fi-stable-tariff-slots.mjs";
test("Salo approved 2027 board appendix supersedes 2026 in disjoint windows on identical slot10",()=>{
 const id="fi-salon-uimahalli",old=reviews.find(x=>x.section===id&&!x.from),item=reviews.find(x=>x.section===id&&x.from);
 const s={id,name:item.name,website:item.website,address:item.address,environment:item.environment,
 admission:[{...structuredClone(old.offer),url:old.url,checkedAt:"2026-12-12T03:54:00.000Z"}]};
 const f={id,municipalityCode:item.code,sections:[s]};
 const slots=stableFinnishTariffSlots(reviews.map(x=>x.url),"document");
 assert.equal(slots.get(old.url),10);assert.equal(slots.get(item.url),10);
 const pages=at=>finnishTicketDocuments("fi",f,at,true);
 assert.equal(pages("2026-12-30T21:59:59Z")[0].url,old.url);
 assert.equal(pages("2026-12-30T22:00:00Z").length,0);
 // Last valid price observation remains visible on Dec31, but old source
 // cannot be renewed across the local midnight into Jan1.
 assert.equal(admissionVisible({...s.admission[0],checkedAt:"2026-12-30T21:59:59Z"},new Date("2026-12-31T21:59:58Z")),true);
 assert.equal(pages("2026-12-31T21:59:59Z").length,0);
 const at="2026-12-31T22:00:00Z",[p]=pages(at);
 assert.equal(p.url,item.url);assert.equal(pages(at).length,1);
 const bytes=new Uint8Array([1,2,3]),html='<title>Tariff</title><main><h1>Tariff</h1><a href="'+item.url+'">Salon liikuntapalveluiden hinnasto 2027</a><p>'+item.evidence.slice(1).join(" ")+'</p></main>';
 const proof={...p,item:{...item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,item).digest}};
 assert.equal(applyFinnishTicketDocument(proof,s,{html,bytes},at),true);
 assert.equal(s.admission[0].url,item.url);
 assert.ok(s.admission[0].prices.some(p=>p.includes("Virkisty Virtaa")&&p.includes("6 €")));
 assert.ok(s.admission[0].prices.some(p=>p.includes("180 €")&&p.includes("320 €")));
 s.admission[0].terms=["independent correction"];
 assert.equal(pages("2027-01-02T10:00:00Z").length,0);
});
