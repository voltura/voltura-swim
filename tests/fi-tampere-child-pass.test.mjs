import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { tampereChildPass } from "../scripts/fi-tampere-child-pass.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { finnishTicketPages, applyFinnishTicketPage, applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const fixture = read(new URL("./fixtures/fi-tampere-pass-2027/price.projected.html", import.meta.url), "utf8");
const before = "2026-12-31T21:59:00Z", after = "2026-12-31T22:01:00Z", later = "2027-01-01T12:01:00Z";
function destination(item) {
  const section = { id:item.section, name:item.name, address:item.address, website:item.website, environment:item.environment,
    admission:item.supplementalAdmission.offers.map(row=>({...structuredClone(row),url:item.supplementalAdmission.url,checkedAt:finnishTicketTables.find(rule=>rule.section===item.section && rule.url===item.supplementalAdmission.url).checkedAt})) };
  const facility = { id:item.section, name:item.owner, operator:item.operator, municipalityCode:item.code, sections:[section] };
  return {section,facility};
}
test("2027 child pass is a separately sourced product at exactly the four named indoor halls",()=>{
  assert.equal(tampereChildPass.length,4);
  for(const item of tampereChildPass){
    const {section,facility}=destination(item), primary=structuredClone(section.admission);
    assert.ok(!finnishTicketPages("fi",facility,before,true).some(p=>p.item===item));
    assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[facility]},after),false);
    const page=finnishTicketPages("fi",facility,after,true).find(p=>p.item===item);
    assert.ok(page);
    assert.throws(()=>applyFinnishTicketPage(page,section,fixture,before),/date/);
    assert.throws(()=>applyFinnishTicketPage(page,section,fixture.replace("49 euros","59 euros"),after),/changed/);
    assert.deepEqual(section.admission,primary);
    const edited=structuredClone(section);
    edited.admission[0].terms.push("Independent edit.");
    assert.equal(applyFinnishTicketPage(page,edited,fixture,after),false);
    assert.equal(applyFinnishTicketPage(page,section,fixture,after),true);
    assert.deepEqual(section.admission.slice(0,1),primary);
    assert.equal(section.admission.length,2);
    assert.equal(section.admission[1].checkedAt,after);
    assert.ok(section.admission[1].prices.includes("4–16-vuotiaiden kausilippu 49 €"));
    assert.equal(applyFinnishTicketPage(page,section,fixture,after),false);
    assert.equal(applyFinnishTicketPage(page,section,fixture,later),true);
    assert.equal(section.admission.length,2);
    assert.equal(section.admission[1].checkedAt,later);
    assert.deepEqual(section.admission.slice(0,1),primary);
    assert.ok(!finnishTicketPages("fi",{...facility,id:"fi-tampereen-maauimala"},after,true).some(p=>p.item===item));
    assert.ok(!finnishTicketPages("fi",facility,"2027-01-31T00:00:00Z",true).some(p=>p.item===item));
  }
});
