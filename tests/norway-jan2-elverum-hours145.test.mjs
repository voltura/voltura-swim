import test from "node:test";
import assert from "node:assert/strict";
import { norwegianFirstProgrammes, winterNorwegianPool } from "../scripts/norwegian-winter-hours.mjs";
import { winterDocument } from "../scripts/nordic-winter-document.mjs";

test("Elverum accepts only its exact rechecked post-holiday document without changing ordinary water-exit clocks", () => {
  const id = "no-elverum-svommehall";
  const spec = norwegianFirstProgrammes.find(row => row.id === id);
  assert.equal(spec.alternate, "454abf46bd197a2a41f05773090f246779f3b2db954b1a7808c6bfdc6772a690");
  assert.equal(spec.proof, "028e067ea650c0cb744ace047ccefe0631cc74a5d2ada13566cf91a76b140ef7");
  const source = {url:spec.url,checkedAt:"2027-01-02T06:54:32.232Z"};
  const html = "<title>Fixture</title><p>Unchanged ordinary schedule</p>";
  const parser = winterNorwegianPool({...spec,alternate:winterDocument(html).digest},new Date(source.checkedAt));
  const result = parser.parse(html,source,id);
  assert.deepEqual(result.hours[0].week.map(row=>[row[0].start,row[0].end]), [[960,1230],[390,480],[960,1230],[390,480],[960,1230],[720,930],[720,990]]);
  assert.deepEqual(result.exceptions.at(-1),{from:"2026-12-31",to:"2027-01-01",intervals:[],kind:"swim"});
  assert.throws(()=>parser.parse(html+"<p>New closure</p>",source,id),/need review/u);
  assert.throws(()=>parser.parse(html,source,"no-elsewhere"),/need review/u);
  assert.throws(()=>parser.parse(html,{...source,checkedAt:"2027-02-01T10:00:00Z"},id),/need review/u);
});
