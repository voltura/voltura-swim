import test from "node:test";
import assert from "node:assert/strict";
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";

const source = id => norwayAuditPools.find(p => p.id === "no-" + id);
const schedule = id => source(id).schedule();

test("Jorekstad suppresses early swimming during weeks 51 through 1", () => {
  const pool = schedule("jorekstad-fritidsbad");
  assert.equal(pool.week[1][0].start, 360);
  assert.deepEqual(pool.exceptions.filter(e => e.intervals[0].start === 780).map(e => e.from),
    ["2026-12-15", "2026-12-18", "2027-01-05", "2027-01-08"]);
  assert.deepEqual(pool.exceptions.find(e => e.to === "2027-01-01").intervals, [{ start: 600, end: 900 }]);
});

test("Sørlandsbadet excludes gym hours and keeps holiday closures separate from morning swimming", () => {
  const pool = schedule("sorlandsbadet");
  assert.deepEqual(pool.week[0], [{ start: 360, end: 450 }, { start: 720, end: 1230 }]);
  assert.deepEqual(pool.exceptions.find(e => e.from === "2026-12-24"),
    { from: "2026-12-24", to: "2026-12-26", intervals: [] });
  assert.deepEqual(pool.exceptions.find(e => e.from === "2026-12-30").intervals,
    [{ start: 360, end: 450 }, { start: 600, end: 1170 }]);
});

test("Gullbring and Fjellhamar keep age limits, Furumo uses pool times and Bø is seasonal", () => {
  assert.equal(schedule("fjellhamar").week[2][0].restricted, true);
  assert.equal(source("fjellhamar").through, "2026-12-20");
  const pool = schedule("gullbringbadet");
  assert.equal(pool.week[0][0].restricted, true);
  assert.equal(pool.week[5][0].end, 1050);
  assert.equal(pool.exceptions[0].unconfirmed, true);
  const furumo = schedule("furumo-svommehall");
  assert.equal(furumo.week[5][0].end, 975);
  assert.equal(furumo.exceptions.find(e => e.from === "2026-12-26").intervals[0].end, 900);
  assert.match(schedule("bo-sommerland").closed, /16\. august/u);
});
