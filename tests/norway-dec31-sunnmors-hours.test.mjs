import test from "node:test";
import assert from "node:assert/strict";
import { norwegianWinterEditions, winterNorwegianPool } from "../scripts/norwegian-winter-hours.mjs";
import { winterDocument } from "../scripts/nordic-winter-document.mjs";

test("Sunnmørsbadet revised January public hours are scoped to the new edition", () => {
  const id = "no-sunnmorsbadet-fosnavag-as";
  const spec = norwegianWinterEditions.find(row => row.id === id);
  const old = "<html><head><title>Old timetable</title></head><body>Prior reviewed programme</body></html>";
  const page = "<html><head><title>January edition</title></head><body>Revised programme</body></html>";
  const supplement = "<html><head><title>Christmas holiday</title></head><body>Reviewed holiday windows</body></html>";
  const checkedAt = "2026-12-31T12:22:11.413Z";
  const pool = winterNorwegianPool({...spec, proof: winterDocument(old).digest,
    latest: {...spec.latest, proof: winterDocument(page).digest}, extraProof: winterDocument(supplement).digest}, new Date(checkedAt));
  const source = {url: spec.url, checkedAt};
  const result = pool.parse(page, source, id, supplement);
  assert.equal(result.hours[0].validFrom, "2026-12-31");
  assert.equal(result.hours[0].week[0], null);
  const thursday = result.hours[0].week[3];
  const friday = result.hours[0].week[4];
  assert.deepEqual(thursday.map(x=>[x.start,x.end]), [[750,840],[900,1200],[1200,1260]]);
  assert.equal(thursday[0].restricted, true);
  assert.deepEqual(friday.map(x=>[x.start,x.end]), [[390,510],[900,1200],[1200,1260]]);
  const monday = result.exceptions.find(x=>x.from==="2027-01-04");
  assert.deepEqual(monday.intervals.map(x=>[x.start,x.end]), [[390,510],[510,1200],[1200,1320]]);
  assert.equal(monday.intervals[2].restricted,true);
  assert.equal(result.exceptions.find(x=>x.from==="2026-12-31").intervals[0].end,840);
  assert.throws(()=>pool.parse(old,source,id,supplement),/need review/);
  assert.throws(()=>pool.parse(page,source,id,supplement.replace("Reviewed","Changed")),/need review/);
});
