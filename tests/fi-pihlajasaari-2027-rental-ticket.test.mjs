import test from "node:test";
import assert from "node:assert/strict";
import { finnishTicketDocumentReviews as reviews } from "../scripts/fi-ticket-documents-reviewed.mjs";
import { applyFinnishTicketDocument, applyReviewedFinnishTicketDocuments, finnishTicketDocuments } from "../scripts/fi-ticket-documents.mjs";

const items=reviews.filter(x=>x.section.startsWith("fi-pihlajasaaren-"));
const at="2026-12-31T23:36:00Z";
const oldTime="2026-12-12T00:00:00.000Z";
const former=(item)=>({
  url:item.formerUrl,checkedAt:oldTime,title:"Saunavuorot",
  prices:[item.name.startsWith("Aalto") ? "Aalto-sauna 64 € / 2 tuntia (enintään 6 henkilöä, kesä 2026)" : "Rantasauna 162 € / 3 tuntia (enintään 7 henkilöä, kesä 2026)"],
  terms:[item.name.startsWith("Aalto") ? "Vuokrattava sähkösauna Itäisellä Pihlajasaarella; ei yleisövuoroja." : "Vuokrattava puulämmitteinen itsepalvelusauna Pihlajasaaren etelärannalla; ei yleisövuoroja.",
    "Saunavuorot varattavissa tiistaista sunnuntaihin 30.5.–30.8.2026 Varaamosta; vuorot tulevat varattavaksi vuosittain maalis–huhtikuussa."],
});
function site(item){
 const section={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
   reservationOnly:true,admission:[former(item)],hours:[{source:"preserved"}],closure:{from:"2026-12-31",to:"2027-01-31"}};
 return {id:item.section,name:item.name,operator:item.operator,municipalityCode:item.code,sections:[section]};
}

test("Pihlajasaari's 2027 adopted tariff is scoped to the two exact summer reservation saunas",()=>{
 assert.equal(items.length,2);
 assert.equal(new Set(items.map(i=>i.url)).size,1);
 assert.equal(new Set(items.map(i=>i.formerDigest)).size,2);
 const catalogue={market:"fi",facilities:items.map(site)};
 const before=structuredClone(catalogue);
 // No early publication, including after Finnish midnight but before review.
 assert.equal(applyReviewedFinnishTicketDocuments(catalogue,"2026-12-31T21:59:59Z"),false);
 assert.equal(applyReviewedFinnishTicketDocuments(catalogue,"2026-12-31T23:34:08.500Z"),false);
 assert.deepEqual(catalogue,before);
 assert.equal(applyReviewedFinnishTicketDocuments(catalogue,at),true);
 for (const [index,f] of catalogue.facilities.entries()){
  const item=items[index],s=f.sections[0],old=before.facilities[index].sections[0];
  const {admission,...rest}=s;
  const oldRest=structuredClone(old);delete oldRest.admission;
  assert.deepEqual(rest,oldRest);
  assert.equal(admission.length,1);
  assert.deepEqual(admission[0],{...item.offer,url:item.url,checkedAt:item.checkedAt});
  assert.equal(item.offer.scope,"Tilaussauna (kesäkausi)");
  assert.match(item.offer.terms.join(" "),/ei yleisövuoroja/i);
  assert.match(item.offer.terms.join(" "),/2027 tarkat saunavuorot/);
  assert.equal(finnishTicketDocuments("fi",f,"2027-12-30T22:00:00Z",true).length,0);
 }
 assert.deepEqual(catalogue.facilities.map(f=>f.sections[0].admission[0].prices),[["32 € / tunti"],["54 € / tunti, vähintään 3 tuntia (162 €)"]]);
});

test("wrong predecessor, scope, operator, destination or unverified PDF cannot install either Pihlajasaari price",()=>{
 for(const item of items){
  const venue=site(item),s=venue.sections[0];
  const page=()=>finnishTicketDocuments("fi",venue,at,true);
  assert.equal(page().length,1);
  const old=structuredClone(s);
  s.admission[0].checkedAt="2026-12-13T00:00:00Z";assert.equal(page().length,0);s.admission=structuredClone(old.admission);
  s.admission[0].prices=["other price"];assert.equal(page().length,0);s.admission=structuredClone(old.admission);
  s.reservationOnly=false;assert.equal(page().length,0);s.reservationOnly=true;
  venue.operator="another operator";assert.equal(page().length,0);venue.operator=item.operator;
  const [p]=page();assert.throws(()=>applyFinnishTicketDocument(p,s,{html:"",bytes:new Uint8Array([0])},at),/document changed/);
  const other=site(items.find(x=>x!==item)).sections[0];assert.throws(()=>applyFinnishTicketDocument(p,other,{html:"",bytes:new Uint8Array([0])},at),/destination/);
  assert.deepEqual(s,old);
 }
});
