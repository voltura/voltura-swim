import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { pirkkolaId, pirkkolaUrl, parsePirkkolaPool } from "../scripts/helsinki-pirkkola-pool-hours.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

const html = `<h3>Pirkkolan liikuntapuisto / Uimahalli</h3>
<p>Talvikauden sisäänpääsyajat: 31.8.2026 - 30.5.2027
– ma, ke-pe 7.00-20.00
– ti 7.00-17.30
– la-su 9.00-16.30
Uimakilpailut: 12.12.2026 suljettu
Jouluaaton aatto: 23.12.2026 - 7.00-15.00
Jouluaatto: 24.12.2026 suljettu
Joulupäivä: 25.12.2026 suljettu
Tapaninpäivä (toinen joulupäivä): 26.12.2026 suljettu
Uudenvuodenaatto: 31.12.2026 - 7.00-15.00
Uudenvuodenpäivä: 1.1.2027 suljettu</p>
<p>Uinti- ja harjoitteluaikaa on 30 minuuttia sisäänpääsyn loppumisesta.</p>`;
const now = new Date("2026-12-10T21:15:00Z");
const getFixture = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(facility => facility.id === pirkkolaId) };
};
const refresh = (data, body, time = now) => refreshNordicCatalogue(data, {
  now: time,
  fetchImpl: async url => {
    assert.equal(url, pirkkolaUrl);
    return new Response(body, { status: 200 });
  },
  report: () => {},
});

test("Pirkkola distinguishes weekday swim, last entry, closures and an unconfirmed holiday", async () => {
  const candidate = await refresh(await getFixture(), html);
  const section = candidate.facilities[0].sections[0];
  const [entry, swim] = section.hours;
  assert.equal(entry.validTo, "2027-05-30");
  assert.deepEqual(entry.week[1], [{ start: 420, end: 1050 }]);
  assert.deepEqual(swim.week[1], [{ start: 420, end: 1080 }]);
  const plan = (date, minute, duration) => plannedSwimWindows(section, swim, now, { date, minute, duration });
  assert.equal(plan("2026-12-31", 885, 45).length, 1);
  assert.equal(plan("2026-12-31", 900, 30).length, 0);
  assert.equal(plan("2026-12-12", 600, 30).length, 0);
  assert.equal(plan("2026-12-26", 600, 30).length, 0);
  assert.ok(section.exceptions.some(e => e.from === "2027-01-06" && e.kind === "swim" && e.unconfirmed));
  assert.ok(section.exceptions.some(e => e.from === "2027-03-26" && e.kind === "swim" && e.unconfirmed));
});

test("Pirkkola retains last-good hours and their timestamp on an unreviewed admission change", async () => {
  const prior = await refresh(await getFixture(), html);
  const changed = html.replace("30 minuuttia", "15 minuuttia");
  const result = await refresh(prior, changed, new Date("2026-12-11T21:15:00Z"));
  assert.deepEqual(result.facilities[0].sections[0], prior.facilities[0].sections[0]);
});

test("Pirkkola publishes supported amenities but does not advertise club-only diving or require general booking", async () => {
  const reviewedSeed = await getFixture();
  const prior = structuredClone(reviewedSeed);
  const old = prior.facilities[0].sections[0];
  delete old.sources.visit;
  old.amenities.divingTower = { available: null };
  old.sources.poolMeasurements.checkedAt = "2026-12-07T17:43:22.149Z";
  const result = await refreshNordicCatalogue(prior, { reviewedSeed, canStartSource: () => false, report: () => {} });
  const active = result.facilities[0].sections[0];
  assert.equal(active.amenities.divingTower.available, false);
  assert.equal(Boolean(active.reservationOnly), false);
  assert.equal(active.poolCount, 3);
  assert.deepEqual(active.pools[0].temperature, [26, 26]);
  assert.ok(active.visit.notes.some(note => note.includes("vain seurojen")));
});

test("Pirkkola applies new named date-period admissions and the independent half-hour cutoff", () => {
  const current = html.replace("Uudenvuodenpäivä: 1.1.2027 suljettu","Uudenvuodenpäivä: 1.1.2027 suljettu\nAikajakso: 2.1.2027 - 9.00-14.30\nAikajakso: 3.1.2027 - 9.00-14.30\nAikajakso: 4.1.2027 - 7.00-14.30");
  const source = {url:pirkkolaUrl,checkedAt:"2026-12-31T08:30:00Z"};
  const result = parsePirkkolaPool(current,source);
  assert.deepEqual(result.exceptions.find(e=>e.kind==="entry"&&e.from==="2027-01-04").intervals,[{start:420,end:870}]);
  assert.deepEqual(result.exceptions.find(e=>e.kind==="swim"&&e.from==="2027-01-04").intervals,[{start:420,end:900}]);
  const missing = parsePirkkolaPool(current.replace("Aikajakso: 2.1.2027 - 9.00-14.30",""),source);
  assert.equal(missing.exceptions.find(e=>e.kind==="swim"&&e.from==="2027-01-02").unconfirmed,true);
  assert.throws(()=>parsePirkkolaPool(current.replace("Aikajakso: 2.1.2027","Aikajakso: 31.12.2026"),source));
});
