import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";

const { facilities } = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const section = id => facilities.find(facility => facility.id === id).sections[0];
const weekEnds = spa => spa.hours.find(hours => hours.kind === "swim").week.map(([interval]) => interval.end);

test("Scandic Laajavuori swim ends 30 minutes before spa closing", () => {
  // https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla
  const spa = section("fi-kylpyla-scandic-laajavuori");
  assert.deepEqual(weekEnds(spa), [1230, 1230, 1230, 1230, 1290, 1290, 1170]);
  assert.ok(spa.exceptions.some(exception => exception.from === "2026-12-24" && exception.unconfirmed));
});

test("Scandic Eden Nokia uses water-out times and excludes hotel-only Christmas Eve swimming", () => {
  // https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla
  const spa = section("fi-nokian-kylpylahotelli-eden");
  assert.deepEqual(weekEnds(spa), [1230, 1230, 1230, 1230, 1260, 1260, 1170]);
  const holidays = spa.exceptions.filter(exception => exception.kind === "swim" &&
    exception.from >= "2026-12-23" && exception.to <= "2027-01-06");
  assert.deepEqual(holidays.map(({ from, to, intervals }) => [from, to, intervals]), [
    ["2026-12-23", "2026-12-23", [{ start: 480, end: 1230 }]],
    ["2026-12-24", "2026-12-24", [{ start: 480, end: 1050 }]],
    ["2026-12-25", "2026-12-25", [{ start: 720, end: 1230 }]],
    ["2026-12-26", "2027-01-06", [{ start: 480, end: 1260 }]],
  ]);
});

test("Finnish refresh corrects exact old Scandic rows without advancing proof or replacing newer data", () => {
  const fiCatalog = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const ids = ["fi-kylpyla-scandic-laajavuori", "fi-nokian-kylpylahotelli-eden"];
  const reviewed = { market: "fi", facilities: fiCatalog.facilities.filter(facility => ids.includes(facility.id)) };
  const prior = structuredClone(reviewed);
  for (const facility of prior.facilities) {
    const row = facility.sections[0];
    for (const day of row.hours[0].week) day[0].end += 30;
    if (facility.id === ids[1]) for (const next of row.exceptions) next.intervals[0].end += 30;
  }
  const datedNow = "2026-12-17T23:42:00.000Z";
  const newer = structuredClone(prior);
  for (const facility of newer.facilities) {
    facility.sections[0].sources.hours.checkedAt = datedNow;
    facility.sections[0].hours[0].source.checkedAt = datedNow;
  }
  const before = structuredClone(newer);
  applyReviewedSections(newer, reviewed, datedNow);
  assert.deepEqual(newer, before);
  const displaced = structuredClone(prior);
  displaced.facilities[0].sections[0].address = "Different destination";
  displaced.facilities[1].sections[0].exceptions[1].intervals[0].start = 510;
  applyReviewedSections(displaced, reviewed, datedNow);
  assert.deepEqual(weekEnds(displaced.facilities[0].sections[0]), [1260, 1260, 1260, 1260, 1320, 1320, 1200]);
  assert.equal(displaced.facilities[1].sections[0].exceptions[1].intervals[0].start, 510);
  assert.equal(displaced.facilities[1].sections[0].exceptions[1].intervals[0].end, 1080);
  assert.equal(applyReviewedSections(prior, reviewed, datedNow), true);
  assert.deepEqual(prior, reviewed);
  assert.equal(applyReviewedSections(prior, reviewed, datedNow), false);
});
