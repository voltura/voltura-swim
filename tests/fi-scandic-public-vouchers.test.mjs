import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {scandicPublicVouchers,scandicSpaVoucherProof} from "../scripts/fi-scandic-public-vouchers.mjs";
import {applyReviewedFinnishTickets, finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T02:45:00Z";
const card=(name,price,group)=>`<div class="wsProduct"><div class="wsProductName">${name}</div><div class="wsProductPrice">${price}</div><div class="wsProductBody">Ilahduta kylpyläpäivällä, johon sisältyy 3 h vierailu kylpylän allas- ja saunaosastolla ${group} Scandicin kylpylähotelleissa Suomessa (Scandic Aulanko, Scandic Laajavuori ja Scandic Eden Nokia) sekä pyyhkeet vierailun ajaksi. Oikeuttaa kylpylävierailuun kaikkina viikonpäivinä kylpylän aukioloaikojen mukaisesti. Lähetämme lahjakortin PDF-muodossa sähköpostilla.</div><div class="wsDeliveryPriceContainer"></div><div class="wsProductValidityInformation">Lahjakortti on voimassa 12 kuukautta ostohetkestä.</div></div>`;
const pair=card("Kylpyläpäivä kahdelle","42 EUR","kahdelle"),family=card("Kylpyläpäivä perhe","64 EUR","kahdelle aikuiselle ja 2-3 lapselle (alle 18 vuotta)");
const page=(body=pair+family)=>`<html><title>Scandic Hotellin lahjakortti</title><body><main><h1>Lahjakorttikauppa x</h1>${body}</main></body></html>`;
function site(item){
 const facility=structuredClone(seed.facilities.find(f=>f.id===item.section));const section=facility.sections[0];
 section.admission=item.supplementalAdmission.offers.map(row=>({...structuredClone(row),url:item.website,checkedAt:"2026-12-30T22:45:38.974Z"}));
 return {facility,section,catalogue:{market:"fi",facilities:[facility]}};
}
test("Each exact Scandic site adds prepaid day products without touching its ordinary price, and ordinary renewal remains independent",()=>{
 for(const item of scandicPublicVouchers){
  const {facility,section,catalogue}=site(item);const previous=structuredClone(section.admission);
  assert.ok(finnishTicketPages("fi",facility,at,true).some(p=>p.item===item));
  assert.equal(applyReviewedFinnishTickets(catalogue,at),true);
  assert.deepEqual(section.admission[0],previous[0]);
  assert.deepEqual(section.admission.slice(1).map(r=>r.prices),[["Kahden henkilön lahjakortti 42 €"],["Perhelahjakortti 64 €"]]);
  assert.ok(section.admission.slice(1).every(r=>r.terms.some(t=>t.includes("12 kuukautta"))));
  assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
  const review=finnishVisitorReviews.find(r=>r.section===item.section).entries.find(e=>e.admission);
  const gift=structuredClone(section.admission.slice(1));
  assert.equal(recordFinnishVisitorFacts(section,review,at,true),true);
  assert.equal(section.admission[0].checkedAt,at);assert.deepEqual(section.admission.slice(1),gift);
  const changed=site(item);changed.section.admission[0].prices=["3 €"];assert.equal(applyReviewedFinnishTickets(changed.catalogue,at),false);
 }
});
test("Scandic public shop exact scoped proof rejects duplicates and price, venue, age, fee or validity changes",()=>{
 assert.equal(scandicSpaVoucherProof(page()),true);
 for(const body of [pair+family+pair,pair.replace("42 EUR","43 EUR")+family,pair+family.replace("Scandic Eden Nokia","other"),pair+family.replace("alle 18","alle 12"),pair.replace("12 kuukautta","6 kuukautta")+family,pair.replace('class="wsDeliveryPriceContainer">','class="wsDeliveryPriceContainer">5 EUR')+family])assert.equal(scandicSpaVoucherProof(page(body)),false);
});
