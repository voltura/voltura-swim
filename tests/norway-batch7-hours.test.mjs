import test from "node:test";
import assert from "node:assert/strict";
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
import { hoursFor } from "../src/availability.ts";

test("Mjøsbadet applies its ticket cutoff to both ordinary and Christmas pool sessions", () => {
  const rule = norwayAuditPools.find(p => p.id === "no-mjosbadet");
  const { week, entry, exceptions } = rule.schedule();
  const resolve = (date, kind) => hoursFor({ exceptions, holidays: [] }, {
    kind, week: kind === "swim" ? week : entry, validFrom: "2026-12-12", validTo: rule.through,
  }, date);
  for (const [date, start, end] of [
    ["2026-12-15", 990, 1230], ["2026-12-21", 990, 1230], ["2026-12-23", 600, 900],
    ["2026-12-27", 600, 900], ["2027-01-02", 600, 900], ["2027-01-05", 990, 1230],
  ]) {
    assert.deepEqual(resolve(date, "swim"), [{ start, end }]);
    assert.deepEqual(resolve(date, "entry"), [{ start, end: end - 30 }]);
  }
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-03"]) {
    assert.deepEqual(resolve(date, "swim"), []);
    assert.deepEqual(resolve(date, "entry"), []);
  }
});
