import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
const [rent,publicTicket]=finnishTicketDocumentReviews.filter(r=>r.section==="fi-falkinkosken-sauna-nousiainen");
const html="<title>Tariff</title><main><h1>Tariff</h1><p>Kylmäuintikausi käynnissä Falkinkoskella. Sauna myös vuokrattavissa.</p><img src='"+publicTicket.posterFallback+"' srcset='"+publicTicket.posterFallback+" 300w, "+publicTicket.url+" 1080w'></main>";
const at="2026-12-31T11:30:00Z",bytes=Buffer.from("reviewed test poster");
test("Falkinkoski supports old and migrated exact identities and distinct rental/public tariffs",()=>{
 for(const identity of [rent,rent.alternateIdentity]){
  const s={id:rent.section,name:rent.name,address:identity.address,website:rent.website,environment:rent.environment,reservationOnly:identity.reservationOnly,
   admission:[{...structuredClone(rent.offer),url:rent.url,checkedAt:"2026-12-31T07:15:32.783Z"}]};
  const f={id:rent.section,municipalityCode:rent.code,sections:[s]};
  const routes=finnishTicketDocuments("fi",f,at,true);assert.equal(routes.length,2);
  const page=routes.find(r=>r.item===publicTicket),proof={...page,item:{...publicTicket,digest:finnishTariffArticle(html,publicTicket).digest,sha256:createHash("sha256").update(bytes).digest("hex")}};
  const edited=structuredClone(s);edited.admission[0].terms.push("Independent");
  assert.equal(applyFinnishTicketDocument(proof,edited,{html,bytes},at),false);
  assert.throws(()=>applyFinnishTicketDocument(proof,s,{html:html.replace(publicTicket.url,"https://example.com/changed.jpg"),bytes},at));
  assert.throws(()=>applyFinnishTicketDocument(proof,s,{html,bytes:Buffer.from("wrong")},at));
  const original=structuredClone(s.admission[0]);
  assert.equal(applyFinnishTicketDocument(proof,s,{html,bytes},at),true);
  assert.deepEqual(s.admission,[{...publicTicket.offer,url:publicTicket.url,checkedAt:at},original]);
  assert.equal(applyFinnishTicketDocument(proof,s,{html,bytes},at),false);
  assert.equal(finnishTicketDocuments("fi",f,at,true).length,2);
  const crossed=structuredClone(f);crossed.sections[0].reservationOnly=!identity.reservationOnly;
  assert.equal(finnishTicketDocuments("fi",crossed,at,true).length,0);
 }
});
