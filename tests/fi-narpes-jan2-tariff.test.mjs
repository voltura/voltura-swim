import { test } from "node:test";
import assert from "node:assert/strict";
import { applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { admissionVisible } from "../src/model.ts";
const item=finnishTicketTables.find(r=>r.section==="fi-narpion-uimahalli");
const now="2027-01-02T05:00:00Z", old="2026-12-31T22:16:36.004Z",proof=item.currentProof;
function build(){
  const section={id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,
    admission:item.updated.map(row=>({...structuredClone(row),url:item.url,checkedAt:old}))};
  const facility={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
  return {section,catalogue:{market:"fi",facilities:[facility]}};
}
test("133 current Närpes exact owned unchanged edition renews only at the actual check",()=>{
  const {section,catalogue}=build(), baseline=structuredClone(section);
  assert.equal(applyReviewedFinnishTickets(catalogue,"2027-01-02T02:10:43.000Z"),false);assert.deepEqual(section,baseline);
  assert.equal(admissionVisible(section.admission[0],new Date(now)),false);
  assert.equal(applyReviewedFinnishTickets(catalogue,now),true);
  assert.deepEqual(section.admission,item.updated.map(o=>({...o,url:item.url,checkedAt:proof.checkedAt})));
  assert.equal(admissionVisible(section.admission[0],new Date(now)),true);
  const a=build();a.section.admission[0].terms.push("Different evidence");const different=structuredClone(a.section);
  assert.equal(applyReviewedFinnishTickets(a.catalogue,now),false);assert.deepEqual(a.section,different);
  const b=build(); b.section.admission[0].checkedAt="2027-01-02T03:00:00Z";const newer=structuredClone(b.section);
  assert.equal(applyReviewedFinnishTickets(b.catalogue,now),false);assert.deepEqual(b.section,newer);
  const c=build();c.section.address="Different pool";const moved=structuredClone(c.section);
  assert.equal(applyReviewedFinnishTickets(c.catalogue,now),false);assert.deepEqual(c.section,moved);
});
