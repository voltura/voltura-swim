import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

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
