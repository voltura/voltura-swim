import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { finnishTicketDocumentReviews as reviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments,applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTariffArticle } from "../scripts/fi-ticket-documents-proof.mjs";
test("Heinola exact still-published dated tariff is enriched without a new year or source assumption",()=>{
 const item=reviews.find(x=>x.section==="fi-heinolan-uimahalli");
 assert.equal(item.from,"2026-01-01");assert.equal(item.through,undefined);
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
   admission:[{...structuredClone(item.previousOffer),url:item.url,checkedAt:"2026-12-30T09:23:16.290Z"}]};
 const f={id:item.section,municipalityCode:item.code,sections:[s]};
 assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T13:51:53.305Z",true).length,0);
 const at="2026-12-31T14:00:00Z",[p]=finnishTicketDocuments("fi",f,at,true);assert.ok(p);
 const bytes=new Uint8Array([1,2,3]),html='<title>Tariff</title><main><h1>Tariff</h1><a href="'+item.url+'">Uimahallin hinnasto</a></main>';
 const proof={...p,item:{...item,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,item).digest}};
 assert.equal(applyFinnishTicketDocument(proof,s,{html,bytes},at),true);
 assert.ok(s.admission[0].prices.includes("Tilaussauna 1,5 h 21 € (uintimaksu erikseen)"));
 assert.ok(s.admission[0].prices.some(x=>x.includes("321,00 €")));
 assert.ok(s.admission[0].terms.includes("Uimahallin käyttöaika 1,5 h. Hinnasto voimassa 1.1.2026 alkaen; nykyisen operaattorin linkittämä hinnasto."));
 assert.equal(finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true).length,1);
 s.admission[0].prices=["independent correction"];
 assert.equal(finnishTicketDocuments("fi",f,"2027-01-02T10:00:00Z",true).length,0);
});
