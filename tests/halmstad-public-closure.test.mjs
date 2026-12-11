import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { availability } from "../src/availability.ts";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(entry => entry.id === "actic-halmstad-simhallsbadet");
const date = "2026-12-10", stamp = "2026-12-10T21:00:00Z";
const regular = '<main><h1>Halmstad Simhallsbadet</h1><p>Bad öppet</p></main>';
const project = '<meta property="og:url" content="' + venue.hoursCalendarUrl + '"><main><h1>Renovering Actic Halmstad Simhallsbadet</h1>' +
  '<p>Lördagen den 19 december öppnar vi äntligen dörrarna.</p>' +
  '<ul><li>Vi erbjuder ett något begränsat utbud av aquapass under hela renoveringsperioden (i övrigt håller badet stängt mellan 16 november-18 december)</li></ul></main>';
const seeded = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8")).facilities.find(f => f.id === venue.id);
const prior = { ...seeded, sections: [{ ...seeded.sections[0], closure: undefined, hours: [{ label: "Bad", kind: "swim",
  source: { url: venue.hoursUrl, checkedAt: stamp }, week: Array.from({ length: 7 }, () => [{ start: 360, end: 1200 }]), notes: [] }] }] };
const collect = async (last, observed, today, checkedAt, standard = regular) => {
  const fetchOfficial = async url => {
    if (url === venue.hoursUrl && standard) return standard;
    if (url === venue.hoursCalendarUrl && observed) return observed;
    throw new Error("Unavailable");
  };
  const trySource = async (_label, read, fallback) => { try { return await read(); } catch { return fallback; } };
  return (await importRegistered(fetchOfficial, trySource, { facilities: [last] }, checkedAt, today)).find(f => f.id === venue.id);
};

test("Halmstad exact renovation source blocks public swim without advertising aquapass as public", async () => {
  const f = await collect(prior, project, date, stamp);
  const [s] = f.sections;
  assert.deepEqual(s.hours, []);
  assert.deepEqual(s.exceptions, []);
  assert.deepEqual(s.sources.hours, { url: venue.hoursCalendarUrl, checkedAt: stamp });
  assert.equal(s.closure.from, "2026-11-16");
  assert.equal(s.closure.to, "2026-12-18");
  assert.match(s.closure.text, /allmän simning.*vattenpass/u);
  for (const localDate of ["2026-11-16", "2026-12-18"]) {
    assert.equal(availability(f, new Date(stamp), true, f.sections, { date: localDate, minute: 600 }).kind, "closed");
  }
  assert.match(s.notices[0].text, /annonserar nyinvigning den 19 december.*inte bekräftade/u);
  const later = "2026-12-10T22:00:00Z";
  for (const fallback of [undefined, project.replace("18 december", "17 december")]) {
    const rc = await collect(f, fallback, date, later, null);
    assert.deepEqual(rc.sections[0].closure, s.closure);
    assert.deepEqual(rc.sections[0].sources.hours, s.sources.hours);
    assert.deepEqual(rc.sections[0].hours, []);
  }
  const cold = await collect(prior, undefined, date, later, null);
  assert.deepEqual(cold.sections[0].hours, []);
  assert.equal(cold.sections[0].closure, undefined);
  assert.equal(availability(cold, new Date(later), true, cold.sections, { date, minute: 600 }).kind, "unconfirmed");
  assert.equal(cold.sections[0].sources.hours.checkedAt, "");
});

test("Halmstad generic hours do not prove reopening and the same dated renovation never recurs", () => {
  for (const today of ["2026-12-19", "2026-12-20", "2027-11-17"]) {
    const f = parseRegistered(venue, regular, regular, today, today + "T10:00:00Z", undefined, prior.sections[0], project);
    const [s] = f.sections;
    assert.equal(s.closure, undefined);
    assert.deepEqual(s.hours, []);
    assert.deepEqual(s.exceptions, []);
    assert.equal(s.sources.hours.checkedAt, "");
    assert.equal(s.notices.length, today === "2026-12-19" ? 1 : 0);
  }
});
