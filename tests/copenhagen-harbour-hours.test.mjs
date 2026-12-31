import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { copenhagenHarbourPools } from "../scripts/copenhagen-harbour-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";

const now = new Date("2026-12-31T09:30:00Z");
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const fixtures = seed.facilities.filter(f => copenhagenHarbourPools.some(p => p.id === f.id));
const html = (facility, pool) => `<html><head><title>${facility.name} | SvømKBH</title>
<link rel="canonical" href="${pool.url}"></head><body><main><h1>${facility.name}</h1>
<p>${facility.sections[0].address}</p><h2>Åbningstider og livredderbemanding</h2>
<p>Åbningstid: kl. 06 til 22 alle dage, hele året.<br>Livredderbemanding: 1. juni til 31. august, kl. 10-18.</p>
<table><tr><th></th><th>Åbningstider</th></tr><tr><td>Mandag - Søndag</td><td>06:00 - 22:00</td></tr></table>
<h2>Badevandsvarsling</h2><p>Badevandskvalitet og vejrforhold</p></main></body></html>`;

test("Three Copenhagen harbour baths publish year-round facility access without certifying water status", async () => {
  const snapshot = {...seed, facilities: fixtures};
  const page = url => {
    const pool = copenhagenHarbourPools.find(p => p.url === url);
    return pool ? html(fixtures.find(f => f.id === pool.id), pool) : "";
  };
  const refresh = (data, time, fn=page) => refreshNordicCatalogue(data, {
    now: time, report: () => {}, fetchImpl: async url => new Response(fn(url), {status: 200}),
  });
  const result = await refresh(snapshot, now);
  assert.equal(result.facilities.length, 3);
  for (const facility of result.facilities) {
    const section = facility.sections[0];
    const pool = copenhagenHarbourPools.find(p => p.id === facility.id);
    assert.ok(pool.matches(facility, section));
    assert.deepEqual(section.hours[0].week, Array.from({length: 7}, () => [{start: 360,end:1320}]));
    assert.equal(section.hours[0].facilityOnly, true);
    assert.equal(section.sources.hours.checkedAt, now.toISOString());
    assert.equal(section.outdoorStatusRequired, true);
    assert.equal(section.sources.status, undefined);
    assert.notEqual(availability(facility, now, true, [section], {date:"2026-12-31",minute:600}).kind, "open");
    assert.equal(pool.matches(facility, {...section, exceptions:[{from:"2026-12-31",to:"2026-12-31",unconfirmed:true}]}), false);
    assert.equal(pool.matches(facility, {...section, hours: [{...section.hours[0],facilityOnly:false}]}), false);
  }
  const retained = await refresh(result, new Date("2026-12-31T10:00:00Z"), url => page(url).replace("06:00 - 22:00", "07:00 - 22:00"));
  assert.deepEqual(retained.facilities, result.facilities);
});

test("Copenhagen harbour hours reject changed or hidden evidence, wrong identity and duplicate schedules", () => {
  for (const pool of copenhagenHarbourPools) {
    const facility = fixtures.find(f => f.id === pool.id);
    const page = html(facility, pool);
    const source = {url:pool.url, checkedAt:now.toISOString()};
    for (const bad of [page.replace("hele året", "om sommeren"), page.replace("<table>", "<table hidden>"),
      page.replace("<p>Åbningstid", "<p aria-hidden='true'>Åbningstid"),
      page.replace("Badevandsvarsling", "Andet"), page.replace(facility.name, "Andet"),
      page.replace("</table>", "</table><table><tr><th>Åbningstider</th></tr></table>"),
      page.replace("06:00 - 22:00", "06:00 - 21:00")]) {
      assert.throws(() => pool.parse(bad,source,pool.id));
    }
  }
});
