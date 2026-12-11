import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gaustadPool } from "../scripts/norwegian-gaustad-pool-hours.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const { id, url, parse } = gaustadPool;
const now = new Date("2026-12-11T01:03:00Z");
const source = { url: url(id), checkedAt: now.toISOString() };
const fixture = `<head><link rel="canonical" href="${source.url}"></head>
<main><h1>Gaustadbadet svømmehall</h1>
<p>NB! Bassenget og badstuene stenger 30 minutter etter billettluka, garderobene stenger 60 minutter etter billettluka.</p>
<p>Publisert: 15. januar 2025 | Oppdatert: 08. desember 2026 kl. 13:00</p>
<p>AVVIKENDE ÅPNINGSTIDER - JUL OG NYTTÅR: Gaustadbadet holder stengt de følgende dagene: 24.12. / 25.12. / 26.12. (jul) 31.12. / 01.01. (nyttår) Vi holder åpent med vanlige åpningstider ellers.</p>
<p>ÅPNINGSTIDER BILLETTLUKA/INNGANG: TOR/FRE: 15:00-18:30 LØR/SØN: 11:00-15:30 MAN/TIR/ONS: STENGT Badstuene og bassenget stenger 30 minutter etter inngangen. Garderobene stenger 60 minutter etter inngangen.</p></main>`;

test("Gaustadbadet distinguishes admissions, water-out and holiday closure dates", () => {
  assert.equal(norwegianPools.filter(pool => pool.id === id).length, 1);
  const section = { ...parse(fixture, source, id), holidays: [] };
  const [swim, entry] = section.hours;
  assert.equal(swim.facilityOnly, true);
  assert.equal(swim.poolLength, undefined);
  assert.deepEqual(hoursFor(section, swim, "2026-12-17"), [{ start: 900, end: 1140 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-17"), [{ start: 900, end: 1110 }]);
  const aroundCutoff = minute => plannedSwimWindows(section, swim, now, { date: "2026-12-17", minute, duration: 30 });
  assert.deepEqual(aroundCutoff(1109), [{ start: 900, end: 1140, swimFrom: 1109, lastEntry: 1110 }]);
  assert.deepEqual(aroundCutoff(1110), []);
  assert.deepEqual(hoursFor(section, swim, "2026-12-27"), [{ start: 660, end: 960 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-27"), [{ start: 660, end: 930 }]);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(hoursFor(section, swim, date), []);
    assert.deepEqual(hoursFor(section, entry, date), []);
  }
  assert.equal(hoursFor(section, swim, "2027-01-07"), null);
  assert.throws(() => parse(fixture, { ...source, checkedAt: "2027-01-03T23:00:00Z" }, id), /edition/u);
});

test("Gaustadbadet retains the last-good hours and source timestamp after drift or outage", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  const old = { ...seed, facilities: seed.facilities.filter(facility => facility.id === id) };
  assert.equal(old.facilities.length, 1);
  const refresh = (data, instant, body, status = 200) => refreshNordicCatalogue(data, {
    now: instant,
    report() {},
    fetchImpl: async requested => {
      assert.equal(requested, source.url);
      return new Response(body, { status, headers: { "content-type": "text/html" } });
    },
  });
  const result = await refresh(old, now, fixture);
  const section = result.facilities[0].sections[0];
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  assert.equal(section.hours.length, 2);
  assert.deepEqual(section.pools, old.facilities[0].sections[0].pools);
  const later = new Date("2026-12-11T02:03:00Z");
  for (const [body, status] of [[fixture.replace("18:30", "18:15"), 200], [fixture.replace("</main>", "<p>Midlertidig stengt</p></main>"), 200], ["source unavailable", 503]]) {
    assert.deepEqual((await refresh(result, later, body, status)).facilities[0].sections[0], section);
  }
});
