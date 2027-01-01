import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ronolaYogaTickets } from "../scripts/fi-ronola-yoga-ticket.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketArticle } from "../scripts/fi-ticket-articles.mjs";
import { stableFinnishTariffSlots } from "../scripts/fi-stable-tariff-slots.mjs";
import { admissionVisible } from "../src/model.ts";
const [current,legacy]=ronolaYogaTickets;
const at="2027-01-01T02:12:00Z";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
function site(item){
  const facility=structuredClone(seed.facilities.find(f=>f.id===item.section));
  const section=facility.sections[0];
  Object.assign(facility,{name:item.owner,operator:item.operator});
  Object.assign(section,{name:item.name});
  if(item.address===null)delete section.address;
  delete section.admission;
  return {facility,section,catalogue:{market:"fi",facilities:[facility]}};
}
test("Rönölä answers absent admission only, using the original check and both exact catalogue identities",()=>{
  for(const item of ronolaYogaTickets){
    const {facility,section,catalogue}=site(item);
    const page=finnishTicketPages("fi",facility,at,true);
    assert.deepEqual(page.map(x=>x.item),[item]);
    assert.equal(applyReviewedFinnishTickets(catalogue,"2027-01-01T02:05:36.319Z"),false);
    assert.equal(applyReviewedFinnishTickets(catalogue,at),true);
    assert.deepEqual(section.admission,[{...item.updated[0],url:item.url,checkedAt:item.checkedAt}]);
    assert.deepEqual(section.admission[0].prices,["Jooga + sauna 45 € / henkilö (2 h)"]);
    assert.match(section.admission[0].scope,/ei pelkän saunan/);
    assert.ok(admissionVisible(section.admission[0],new Date(at)));
    assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
    assert.equal(admissionVisible(section.admission[0],new Date("2027-01-02T02:05:37Z")),false);
    const changed=site(item);
    changed.section.admission=[{title:"Different offer",prices:["100 €"],terms:[],url:item.website,checkedAt:"2027-01-01T02:00:00Z"}];
    const prior=structuredClone(changed.section.admission);
    assert.equal(applyReviewedFinnishTickets(changed.catalogue,at),false);
    assert.deepEqual(changed.section.admission,prior);
  }
  assert.equal(stableFinnishTariffSlots([current.url,legacy.url],"page").size,1);
});
test("Rönölä does not match changed identity, or install mismatched source evidence",()=>{
  for(const item of ronolaYogaTickets){
    for(const field of ["operator","name","municipalityCode"]){
      const {facility,catalogue}=site(item);facility[field]="wrong";
      assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
    }
    const {facility,catalogue,section}=site(item);section.website="https://example.org/";
    assert.equal(applyReviewedFinnishTickets(catalogue,at),false);
    section.website=item.website;
    const page=finnishTicketPages("fi",facility,at,true)[0];
    const sample='<html><head><title>Viikkoaktiviteetit - Rönölä</title><link rel="canonical" href="'+item.url+'"></head><body><main>'+item.evidence.join(" ")+'</main></body></html>';
    assert.throws(()=>applyFinnishTicketPage(page,section,sample,at),/conditions changed/);
    // An authored, minimal fixture with its own digest tests channel logic
    // without saving the publisher's downloaded HTML or other page content.
    const fixture={...page,item:{...item,digest:finnishTicketArticle(sample,item.url).digest}};
    assert.throws(()=>applyFinnishTicketPage(fixture,section,sample.replace("45€","55€"),at),/conditions changed/);
    assert.equal(applyFinnishTicketPage(fixture,section,sample,at),true);
    assert.equal(section.admission[0].url,item.url);
  }
});

test("Rönölä's conservative January review cutoff never renews an identical stale winter offer",()=>{
  for(const item of ronolaYogaTickets){
    const {facility,section,catalogue}=site(item);
    const page=finnishTicketPages("fi",facility,at,true)[0];
    const sample='<html><head><title>Viikkoaktiviteetit - Rönölä</title><link rel="canonical" href="'+item.url+'"></head><body><main>'+item.evidence.join(" ")+'</main></body></html>';
    const fixture={...page,item:{...item,digest:finnishTicketArticle(sample,item.url).digest}};
    const last="2027-01-30T21:59:59Z",cutoff="2027-01-30T22:00:00Z";
    assert.ok(finnishTicketPages("fi",facility,last,true).some(p=>p.item===item));
    assert.equal(applyFinnishTicketPage(fixture,section,sample,last),true);
    const prior=structuredClone(section.admission);
    assert.ok(!finnishTicketPages("fi",facility,cutoff,true).some(p=>p.item===item));
    assert.throws(()=>applyFinnishTicketPage(fixture,section,sample,cutoff),/destination or date/);
    assert.equal(applyReviewedFinnishTickets(catalogue,cutoff),false);
    assert.deepEqual(section.admission,prior);
    assert.equal(admissionVisible(section.admission[0],new Date("2027-01-31T22:00:00Z")),false);
  }
});
