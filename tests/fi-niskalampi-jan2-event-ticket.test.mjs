import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {niskalampiJan2EventTicket as item} from "../scripts/fi-niskalampi-jan2-event-ticket.mjs";
import {applyReviewedFinnishTickets, finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
function site(offers){
 const facility=structuredClone(seed.facilities.find(f=>f.id===item.section));const section=facility.sections[0];
 section.admission=offers.map(row=>({...structuredClone(row),url:item.website,checkedAt:"2026-12-31T02:15:28.757Z"}));
 return {facility,section,catalogue:{market:"fi",facilities:[facility]}};
}
test("Dated Niskalampi event is supplemental, not a renewal of regular €8 fare or an exact family fare",()=>{
 const at="2027-01-01T02:40:00Z";
 for(const prior of [item.supplementalAdmission,...item.alternateSupplementalAdmissions]){
  const {facility,section,catalogue}=site(prior.offers);const previous=structuredClone(section.admission);
  assert.equal(applyReviewedFinnishTickets(catalogue,"2027-01-01T02:37:40.086Z"),false);
  assert.equal(applyReviewedFinnishTickets(catalogue,at),true);
  assert.deepEqual(section.admission.slice(0,1),previous);
  assert.deepEqual(section.admission[1],{...item.updated[0],url:item.url,checkedAt:item.checkedAt});
  assert.equal(section.admission[1].prices.length,1);assert.match(section.admission[1].prices[0],/35 €/);
  assert.match(section.admission[1].terms.join(" "),/Varmista perherannekkeen hinta/);
  assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
  assert.ok(!finnishTicketPages("fi",facility,"2027-01-02T03:00:00Z",true).some(p=>p.item===item));
  assert.ok(finnishTicketPages("fi",facility,"2027-02-06T03:00:00Z",true).some(p=>p.item.url==="https://puumala.fi/tapahtumat/niskalammen-avantosauna-lauantaisin/"));
 }
 const changed=site(item.supplementalAdmission.offers);changed.section.admission[0].prices=["9 €"];assert.equal(applyReviewedFinnishTickets(changed.catalogue,at),false);
});
test("Niskalampi Jan2 rejects a changed municipality page",async()=>{
 await assert.rejects(item.read({url:item.url,html:"<html><title>Jan2</title><main>Saunaranneke 35 €/hlö</main></html>",checkedAt:"2027-01-01T02:40:00Z",ordinaryDownload:true,readPage:assert.fail,canStartSource:()=>true}),/Unexpected Niskalampi/);
});
