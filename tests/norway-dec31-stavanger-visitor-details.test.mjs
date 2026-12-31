import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts,applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T20:51:09Z";
const ids=["no-finnoy-svommebasseng","no-rennesoyhallen"];
const free="https://www.stavanger.kommune.no/gratissvomming";
const rules=norwegianVisitorReviews.filter(r=>ids.includes(r.sectionId)&&r.supplementalVisit&&r.checkedAt.startsWith("2026-12-31T20:51:"));
test("Stavanger guidance uses only the exact existing operator sources and keeps scope",()=>{
  assert.equal(rules.length,3);
  assert.equal(rules.filter(r=>r.url===free).length,1);
  assert.equal(rules.filter(r=>r.url===free)[0].sectionId,"no-rennesoyhallen");
  assert.ok(rules.filter(r=>r.sectionId==="no-finnoy-svommebasseng")[0].supplementalVisit.note.includes("bassengrullestol og bassengheis"));
  assert.ok(rules.filter(r=>r.url===free)[0].supplementalVisit.note.includes("som bor i Stavanger og én voksen"));
  assert.ok(!rules.some(r=>r.amenities||r.absent));
  for(const rule of rules.filter(r=>r.url!==free))assert.ok(nordicTicketReviews.get(rule.sectionId).some(r=>r.url===rule.url&&r.digest===rule.digest));
  assert.ok(norwegianVisitorReviews.some(r=>!ids.includes(r.sectionId)&&r.url===free&&r.digest===rules.find(r=>r.url===free).digest));
});
test("exact actual Finnøy and Rennesøy supplemental notes preserve all other evidence", {skip:!process.env.VOLTURA_NORWAY_SNAPSHOT},()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const id of ids){
    const facility=catalogue.facilities.find(f=>f.id===id),section=facility.sections[0];
    const old=structuredClone(section),direct=structuredClone(section);
    for(const rule of rules.filter(r=>r.sectionId===id))assert.ok(recordNordicVisitorFacts(direct,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    for(const rule of rules.filter(r=>r.sectionId===id))assert.ok(!recordNordicVisitorFacts(direct,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    assert.deepEqual(direct.visit.notes.slice(0,old.visit.notes.length),old.visit.notes);
    assert.deepEqual(direct.sources,old.sources);
    for(const key of ["amenities","admission","hours","exceptions","pools","booking","photos"])assert.deepEqual(direct[key],old[key]);
    const reference=seed.facilities.find(f=>f.id===id);
    const earlier=structuredClone(section),wrong=structuredClone(facility);wrong.municipalityCode="9999";
    applyNordicVisitorReview("no",facility,earlier,{facility:reference,section:reference.sections[0]},"2026-12-31T20:51:00Z");
    for(const rule of rules.filter(r=>r.sectionId===id))assert.ok(!earlier.visit.notes.includes(rule.supplementalVisit.note));
    applyNordicVisitorReview("no",wrong,wrong.sections[0],{facility:reference,section:reference.sections[0]},at);
    for(const rule of rules.filter(r=>r.sectionId===id))assert.ok(!wrong.sections[0].visit.notes.includes(rule.supplementalVisit.note));
    assert.ok(applyNordicVisitorReview("no",facility,section,{facility:reference,section:reference.sections[0]},at));
    for(const rule of rules.filter(r=>r.sectionId===id))assert.ok(section.visit.notes.includes(rule.supplementalVisit.note));
    assert.deepEqual(section.sources.visit,old.sources.visit);
    assert.deepEqual(section.amenities,old.amenities);
    assert.deepEqual(section.admission,old.admission);
  }
  validateMarketCatalogue("no",catalogue,true);
});
