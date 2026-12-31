import test from "node:test";
import assert from "node:assert/strict";
import { danishOutdoorSeasonStatus } from "../scripts/danish-outdoor-season-status.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { danishVisitorReviews } from "../scripts/danish-visitor-reviews.mjs";
import { danishTicketReviews } from "../scripts/danish-ticket-reviews.mjs";

test("Djurs waterpark season does not inherit the park's daily opening times", ()=>{
  const rule=danishOutdoorSeasonStatus.find(r=>r.id==="dk-djurs");
  const html="<title>Vandland - Djurs Sommerland</title><main><h1>Vandland</h1><p>Vandland åbent 5. juni - 22. august 2027.</p></main>";
  const source={url:rule.url,checkedAt:"2026-12-31T18:00:00Z"};
  const observed=rule.parse(html,source);
  assert.deepEqual(observed.hours,[]);
  assert.equal(observed.closure.to,"2027-06-04");
  assert.throws(()=>rule.parse(html.replace("5. juni","6. juni"),source));
  assert.throws(()=>rule.parse(html,{...source,checkedAt:"2027-06-05T00:00:00Z"}));
  const offer=danishTicketReviews.find(r=>r.sectionId==="dk-djurs").offer;
  assert.match(offer.prices[2],/8.–22. august/);
  assert.match(offer.terms[0],/Tjek parkens og Vandlandets åbningstid/);
});

test("A separately linked visitor safety or geometry note does not retime or replace independent notes", ()=>{
  const rule=danishVisitorReviews.find(r=>r.sectionId==="dk-djurs"&&r.supplementalVisit);
  const source={url:rule.url,checkedAt:rule.checkedAt};
  const original={id:rule.sectionId,sources:{},amenities:{},visit:{notes:[...rule.supplementalVisit.priorNotes],links:[]}};
  const section=structuredClone(original);
  assert.equal(recordNordicVisitorFacts(section,rule,source,true),true);
  assert.deepEqual(section.visit.notes,[...original.visit.notes,rule.supplementalVisit.note]);
  assert.equal(section.sources.visit,undefined);
  assert.equal(section.visit.links[0].url,source.url);
  assert.equal(recordNordicVisitorFacts(section,rule,source,true),false);
  const changed=structuredClone(original);
  changed.visit.notes=["Independent correction"];
  recordNordicVisitorFacts(changed,rule,source,true);
  assert.deepEqual(changed.visit.notes,["Independent correction"]);
});
