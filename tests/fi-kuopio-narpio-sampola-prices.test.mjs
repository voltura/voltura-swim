import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketDocumentReviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { finnishTicketDocuments,applyReviewedFinnishTicketDocuments,applyFinnishTicketDocument } from "../scripts/fi-ticket-documents.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { applyReviewedFinnishTickets,finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
const old=finnishTicketTables.find(i=>i.section==="fi-kuntolaakson-uimahalli"&&!i.from);
const next=finnishTicketDocumentReviews.find(i=>i.section===old.section&&i.from);
const n=finnishTicketTables.find(i=>i.section==="fi-narpion-uimahalli");
const s=finnishTicketTables.find(i=>i.section==="fi-vesiliikuntakeskus-sampola");
const at="2026-12-31T13:00:00Z";
function sample(i,rows=i.offers,url=i.url){
  return {market:"fi",facilities:[{id:i.section,name:i.owner,operator:i.operator,municipalityCode:i.code,
    sections:[{id:i.section,name:i.name,website:i.website,address:i.address,environment:i.environment,
      admission:rows.map(r=>({...structuredClone(r),url,checkedAt:"2026-12-12T00:00:00Z"}))}]}]};
}
test("Kuopio 2027 price edition requires new year live observation, not offline stamp",()=>{
  const c=sample(old,old.updated),f=c.facilities[0],section=f.sections[0];
  section.admission[0].checkedAt="2026-12-30T09:23:21.412Z";
  assert.equal(finnishTicketDocuments("fi",f,at,true).length,0);
  assert.equal(applyReviewedFinnishTickets(c,"2027-01-01T12:00:00Z"),false);
  assert.equal(applyReviewedFinnishTicketDocuments(c,"2027-01-01T12:00:00Z"),false);
  assert.equal(finnishTicketPages("fi",f,"2027-01-01T12:00:00Z",true).length,0);
  assert.match(section.admission[0].prices.join(" "),/7 €/);
  const p=finnishTicketDocuments("fi",f,"2027-01-01T12:00:00Z",true).find(p=>p.item===next);
  assert.ok(p);
  assert.throws(()=>applyFinnishTicketDocument(p,section,{html:"<main>Changed</main>",bytes:new Uint8Array([1,2,3])},"2027-01-01T12:00:00Z"));
  assert.match(next.offer.prices.join(" "),/8 €.*5,50 €/);
});
test("Närpiö exact old and current owned rates migrate, Sampola adds scoped private rates but not expired offer",()=>{
  for(const c of [sample(n),sample(n,n.seedOffers,n.previousUrl),sample(s)]){
    assert.equal(applyReviewedFinnishTickets(c,at),true);
  }
  const current=sample(n),sp=sample(s);
  assert.equal(applyReviewedFinnishTickets(current,at),true);
  assert.equal(applyReviewedFinnishTickets(sp,at),true);
  assert.match(current.facilities[0].sections[0].admission[0].prices.join(" "),/185 €\/112 €\/124 €/);
  const rates=sp.facilities[0].sections[0].admission;
  assert.match(rates[0].prices.join(" "),/Seniorikortti.*60 €/);
  assert.match(rates[1].scope,/Erillinen/);
  assert.ok(!rates.some(row=>row.prices.some(p=>p.startsWith("Saunamaksu")&&p.includes("4 €"))));
  const bad=sample(s);bad.facilities[0].sections[0].admission[0].prices.push("Edited");
  assert.equal(applyReviewedFinnishTickets(bad,at),false);
});
