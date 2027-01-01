import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {finnishTicketDocumentReviews as reviews} from "../scripts/fi-ticket-documents-reviewed.mjs";
import {applyReviewedFinnishTicketDocuments, finnishTicketDocuments, applyFinnishTicketDocument} from "../scripts/fi-ticket-documents.mjs";
import {withdrawExpiredFinnishAnnualTickets} from "../scripts/fi-admission-recovery.mjs";
import {finnishTariffArticle} from "../scripts/fi-ticket-documents-proof.mjs";

const id="fi-haapaveden-uimahalli", old=reviews.find(r=>r.section===id&&!r.from), review=reviews.find(r=>r.section===id&&r.from);
const event="2027-01-01T08:17:00Z";
const row={...old.offer,url:old.url,checkedAt:"2026-12-31T05:46:26.033Z"};
function sample(){
  const section={id,name:review.name,website:review.website,environment:review.environment,address:review.address,admission:[structuredClone(row)]};
  const facility={id,municipalityCode:review.code,sections:[section]};
  return {section,facility,catalogue:{market:"fi",facilities:[facility]}};
}
test("Haapavesi annual prices require official 2027 successor and retain their real review time",()=>{
  const {section,facility,catalogue}=sample();
  assert.equal(finnishTicketDocuments("fi",facility,"2026-12-31T21:59:59Z",true).some(p=>p.item===review),false);
  assert.equal(withdrawExpiredFinnishAnnualTickets(catalogue,event),false);
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue,event),true);
  assert.deepEqual(section.admission,[{...review.offer,url:review.url,checkedAt:review.checkedAt}]);
  assert.ok(section.admission[0].prices.includes("Aikuiset 6,50 €"));
  assert.equal(finnishTicketDocuments("fi",facility,event,true).some(p=>p.item===old),false);
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue,event),false);
});
test("Haapavesi rejects a changed annual predecessor, wrong venue or missing/different document",()=>{
  const {facility,section,catalogue}=sample();
  section.address="Different street";
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue,event),false);
  section.address=review.address;
  const bytes=Buffer.from("synthetic 2027 tariff sheet");
  const original=structuredClone(section);
  const html='<title>Municipal prices</title><main><h1>Municipal sports</h1><p>'+review.evidence[0]+'</p><a href="'+review.url+'">Liikuntapalveluiden uusi hinnasto.</a></main>';
  const page=finnishTicketDocuments("fi",facility,event,true).find(p=>p.item===review);
  assert.ok(page);
  const proof={...page,item:{...review,sha256:createHash("sha256").update(bytes).digest("hex"),digest:finnishTariffArticle(html,review).digest}};
  assert.throws(()=>applyFinnishTicketDocument(proof,section,{bytes:Buffer.from("other edition"),html},event),/changed/);
  assert.throws(()=>applyFinnishTicketDocument(proof,section,{bytes,html:html.replace(review.url,"https://example.invalid/other")},event),/linked/);
  assert.deepEqual(section,original);
  assert.equal(applyFinnishTicketDocument(proof,section,{bytes,html},event),true);
  assert.deepEqual(section.admission,[{...review.offer,url:review.url,checkedAt:event}]);
  section.admission=[structuredClone(row)];section.admission[0].prices.push("Different offer");
  assert.equal(applyReviewedFinnishTicketDocuments(catalogue,event),false);
});
