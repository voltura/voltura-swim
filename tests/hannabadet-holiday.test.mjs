import test from "node:test";
import assert from "node:assert/strict";
import {collectHannabadetHoliday, hannabadetHolidayEvidence, hannabadetHolidayExceptions} from "../scripts/hannabadet-holiday.mjs";

test("Hannabadet dated holiday poster keeps adult-only and lesson windows out of public opening",()=>{
  const days=hannabadetHolidayExceptions();
  assert.equal(days.length,17);
  const at=d=>days.find(v=>v.from===d)?.intervals;
  assert.deepEqual(at("2026-12-25"),[]);
  assert.deepEqual(at("2026-12-29"),[{start:360,end:510},{start:720,end:1080},{start:1080,end:1110,restricted:true,note:"Endast vuxna"}]);
  assert.deepEqual(at("2026-12-30"),[{start:720,end:960},{start:1080,end:1170}]);
  assert.equal(at("2027-01-07"),undefined);
  assert.throws(()=>hannabadetHolidayEvidence("<main><h1>Strömsnäsbadet</h1></main>"),/exact Hannabadet/);
});

test("Hannabadet can refresh without prior links or poster data", async () => {
  const section = { hours: [{ label: "Bassäng", kind: "swim" }], exceptions: [], visit: { notes: ["Ordinarie upplysning."] } };
  const expected = structuredClone(section);
  const failure = async () => undefined;
  await collectHannabadetHoliday(section, { visit: { notes: ["Äldre upplysning."] } }, undefined, "2026-12-13", failure, failure);
  assert.deepEqual(section, expected);
});
