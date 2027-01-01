import test from "node:test";
import assert from "node:assert/strict";
import { tampere2027IndoorTickets as indoor,tampere2027OutdoorTicket as outdoor } from "../scripts/fi-tampere-2027-ticket.mjs";
import { tampereChildPass } from "../scripts/fi-tampere-child-pass.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages,applyFinnishTicketPage,applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const at="2027-01-01T00:10:00.000Z", prior="2026-12-31T23:40:00.000Z";
const row=(value,url)=>({...structuredClone(value),url,checkedAt:prior});
function destination(item,rows){
 const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,admission:rows};
 return {section,facility:{id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]}};
}
test("2027 Tampere tariffs preserve four identities and retire exact old supplement only",()=>{
  assert.equal(indoor.length,4);
  for(const item of indoor){
    const legacy=finnishTicketTables.find(rule=>rule.section===item.section),child=tampereChildPass.find(rule=>rule.section===item.section);
    const old=(legacy.updated??legacy.offers).map(v=>row(v,legacy.url)), supplement=child.offers.map(v=>row(v,child.url));
    const other=row({title:"Unrelated",prices:["2 €"],terms:[]},"https://other.invalid/");
    const {section,facility}=destination(item,[...old,...supplement,other]);
    const oldPages=finnishTicketPages("fi",facility,prior,true);
    assert.ok(oldPages.some(p=>p.item===legacy));assert.ok(!oldPages.some(p=>p.item===item));
    const newPages=finnishTicketPages("fi",facility,at,true);
    assert.ok(!newPages.some(p=>p.item===legacy));const page=newPages.find(p=>p.item===item);assert.ok(page);
    const before=structuredClone(section);
    assert.throws(()=>applyFinnishTicketPage(page,section,"<main>"+item.evidence.join(" ")+"</main>",at));
    assert.deepEqual(section,before);
    assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},at),false);
    assert.deepEqual(section,before);
    const changed=structuredClone(section);changed.admission[1].prices[0]+=" altered";
    assert.equal(item.correctAdmission(changed,at),false);
    const later=structuredClone(section);later.admission[0].checkedAt="2027-01-01T00:11:00Z";
    assert.equal(item.correctAdmission(later,at),false);
    assert.equal(item.correctAdmission(section,at),true);
    assert.deepEqual(section.admission.at(-1),other);
    assert.equal(section.admission.filter(v=>v.url===child.url).length,0);
    assert.equal(section.admission.filter(v=>v.title.includes("kausilippu")).length,1);
    assert.equal(section.admission.some(v=>v.prices.some(p=>p.includes("156,85"))),true);
    assert.equal(section.admission.some(v=>v.prices.some(p=>p.includes("49 €"))),true);
    assert.equal(section.admission.some(v=>v.title.includes("yhdistelmälippu")),item.section==="fi-tampereen-uintikeskus");
    assert.equal(item.correctAdmission(section,at),false);
    assert.equal(item.correctAdmission(section,"2027-01-01T12:10:00Z"),true);
    assert.equal(newPages.filter(p=>p.item===item).length,1);
    facility.operator="Other";
    assert.ok(!finnishTicketPages("fi",facility,at,true).some(p=>p.item===item));
  }
});
test("Tampere outdoor tariff owns only outdoor price, season and combined offer",()=>{
  const {section,facility}=destination(outdoor,outdoor.offers.map(v=>row(v,outdoor.previousUrl)));
  const page=finnishTicketPages("fi",facility,at,true).find(p=>p.item===outdoor);assert.ok(page);
  assert.throws(()=>applyFinnishTicketPage(page,section,"<main>"+outdoor.evidence.join(" ")+"</main>",at));
  assert.deepEqual(section.admission,outdoor.offers.map(v=>row(v,outdoor.previousUrl)));
  assert.equal(outdoor.updated.some(v=>v.prices.some(p=>p.includes("156,85")||p.includes("49 €"))),false);
  assert.ok(outdoor.updated.some(v=>v.prices.some(p=>p.includes("62,40 €"))));
});
