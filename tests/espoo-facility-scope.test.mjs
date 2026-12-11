import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { hoursFor } from "../src/availability.ts";
import { finnishCityPoolUrl, parseFinnishCityPool } from "../scripts/finnish-icelandic-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const now = new Date("2026-12-11T08:18:00Z"), date = "2026-12-24";
const ids = ["fi-espoonlahden-uimahalli", "fi-keski-espoon-uimahalli", "fi-leppavaaran-uimahalli", "fi-matinkylan-uimahalli"];
const fixture = (central = false) => `<main><p>Kassan aukioloajat:<br>– ma, ti, ke, to, pe 7.00-20.00<br>– la, su 11.00-17.00<br>
  Jouluaatto: 24.12.2026 ${central ? "suljettu" : "- 6.00-11.00"}<br>Joulupäivä: 25.12.2026 suljettu</p>
  ${central ? "<p>Naisten uintivuoro järjestetään sunnuntaisin klo 9-10.30.</p>"
    : "<p>Uintiaika päättyy 40 minuuttia kassan sulkemisen jälkeen.</p>"}</main>`;
const source = id => ({ url: finnishCityPoolUrl(id), checkedAt: now.toISOString() });

test("all four generic Espoo schedules are facility-only, while gates, closures and neighboring city behavior stay unchanged", () => {
  for (const id of ids) {
    const central = id === ids[1];
    const parsed = parseFinnishCityPool(fixture(central), source(id), id);
    const [swim, entry] = parsed.hours;
    assert.equal(swim.facilityOnly, true, id);
    assert.equal(entry.facilityOnly, undefined, id);
    assert.deepEqual(hoursFor(parsed, swim, date), central ? [] : [{start:360,end:700}]);
    assert.deepEqual(hoursFor(parsed, entry, date), central ? [] : [{start:360,end:660}]);
    assert.equal(hoursFor(parsed, swim, "2027-01-01"), null);
    if (central) assert.deepEqual(swim.week[6][0], {start:540,end:630,restricted:true,note:"Naisten uintivuoro"});
  }
  const vantaa = "fi-hakunilan-uimahalli";
  const parsed = parseFinnishCityPool(`<main><p>Aukiolo:<br>– ma, ti, ke, to, pe 7.00-20.00<br>– la, su 9.00-17.00</p>
    <p>uintiaika päättyy klo 20.30</p></main>`, source(vantaa), vantaa);
  assert.ok(parsed.hours.every(group => group.facilityOnly === undefined));
});

test("Espoo live-shaped collector-to-directory preserves the gate and does not guarantee Christmas Eve 50 m", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const pair = [ids[0], ids[3]];
  seed.facilities = seed.facilities.filter(facility => pair.includes(facility.id));
  delete seed.cardThumbnails;
  assert.equal(seed.facilities.length, 2);
  const replay = await refreshNordicCatalogue(seed, { now, report: () => {}, download: async url => {
    assert.ok(pair.some(id => url === finnishCityPoolUrl(id)));
    return fixture();
  }});
  assert.ok(replay.facilities.every(facility => facility.sections[0].hours[0].facilityOnly));
  const plan = (facilities, minute, length = 0) => findFacilities(facilities, { ...initialFilters(), length,
    plan: {date, minute, duration: 30, length} }, "nearest-open", {lat:60.16,lon:24.73}, now, true)
    .map(result => result.facility.id).sort();
  const legacy = structuredClone(replay.facilities);
  for (const facility of legacy) delete facility.sections[0].hours[0].facilityOnly;
  assert.deepEqual(plan(legacy, 650, 50), pair);
  assert.deepEqual(plan(replay.facilities, 650), pair);
  assert.deepEqual(plan(replay.facilities, 650, 50), []);
  assert.deepEqual(plan(replay.facilities, 660), []);
});
