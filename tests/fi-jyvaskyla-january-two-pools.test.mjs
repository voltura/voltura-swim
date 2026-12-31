import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";
test("Jyväskylä January approved PDF replaces only the exact old pool tariff",()=>{
 const ids=["fi-vaajakosken-uimahalli-wellamo","fi-vesiliikuntakeskus-aaltoalvari"];
 const nexts=[];
 for(const id of ids){
  const [old,next]=finnishTicketDocumentReviews.filter(x=>x.section===id);
  nexts.push(next);
  assert.equal(old.through,"2026-12-31");
  assert.equal(next.from,"2027-01-01");
  const s={id,name:next.name,website:next.website,address:next.address,environment:next.environment,
   admission:[{...structuredClone(old.offer),url:old.url,checkedAt:"2026-12-31T12:16:10.212Z"}]};
  const f={id,municipalityCode:next.code,sections:[s]};
  assert.equal(finnishTicketDocuments("fi",f,"2026-12-31T12:00:00Z",true).some(x=>x.item===next),false);
  assert.deepEqual(finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true).map(x=>x.item),[next]);
  assert.ok(next.offer.prices.some(x=>x.includes("20 kerran sarjakortti")));
  assert.ok(next.offer.terms.some(x=>x.includes("henkilökohtaisia")));
  s.admission[0].prices=["independent correction"];
  assert.equal(finnishTicketDocuments("fi",f,"2027-01-01T10:00:00Z",true).length,0);
 }
 assert.equal(new Set(nexts.map(x=>x.sha256)).size,1);
 assert.ok(nexts[0].offer.prices.includes("20 kerran sarjakortti 99,50 € / 66,35 € (aikuinen/alennusryhmä)"));
 assert.ok(nexts[1].offer.prices.includes("20 kerran sarjakortti 149,25 € / 107,80 € (aikuinen/alennusryhmä)"));
});
