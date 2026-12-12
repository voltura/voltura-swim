import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";

const source = id => norwayAuditPools.find(p => p.id === "no-" + id);

test("Montebello and Røa require existing membership restrictions and preserve special sessions", () => {
  for (const id of ["montebello-bad-og-trim", "roa-bad"]) {
    const rule = source(id);
    const facility = catalogue.facilities.find(f => f.id === rule.id);
    const section = facility.sections[0];
    assert.equal(rule.matches(facility, section), true);
    assert.equal(rule.matches(facility, { ...section, memberSwimming: false }), false);
  }
  const gym = source("montebello-bad-og-trim").schedule();
  assert.equal(gym.week[0][1].note, "Bare for kvinner.");
  assert.equal(gym.week[0][2].start, 780);
  assert.deepEqual(gym.week[6], []);
  const roa = source("roa-bad").schedule();
  assert.equal(roa.week[4][0].note, "Kun 25 m-bassenget.");
  assert.equal(roa.week[0][1].end, 1320);
});

test("The Well uses day passes and Vestkantbadet offers different hours to non-guests", () => {
  const spa = source("the-well").schedule();
  assert.deepEqual(spa.week[6], [{ start: 600, end: 1320 }]);
  assert.equal(spa.exceptions[0].unconfirmed, true);
  const external = source("vestkantbadet").schedule();
  assert.equal(external.week[5], null);
  assert.deepEqual(external.week[6], [{ start: 840, end: 1200 }]);
  assert.equal(external.week[4][0].end, 1200);
});
