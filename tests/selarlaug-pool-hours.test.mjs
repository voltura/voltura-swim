import assert from "node:assert/strict";
import test from "node:test";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { parseSelarlaugHours, selarlaugHoursUrl, selarlaugPoolForRefresh, selarlaugRulesUrl } from "../scripts/selarlaug-pool-hours.mjs";

const now = new Date("2026-12-11T12:00:00Z");
const source = { url: selarlaugHoursUrl, checkedAt: now.toISOString() };
const html = `<table><tr><th>Sumar</th><th>1. júní — 31. ágúst</th></tr>
  <tr><td>Mánudaga — föstudaga</td><td>10:00 — 22:00</td></tr>
  <tr><td>Laugardaga — sunnudaga</td><td>10:00 — 18:00</td></tr></table>
  <table><tr><th>Vetur</th><th>1. september — 31. maí</th></tr>
  <tr><td>Mánudaga — föstudaga</td><td>14:00 — 19:00</td></tr>
  <tr><td>Laugardaga — sunnudaga</td><td>12:00 — 18:00</td></tr></table>`;

test("Selárlaug separates the ticket gate and water-out and withholds unknown holiday times", () => {
  const section = { ...parseSelarlaugHours(html, source), holidays: [] };
  const [swim, summer, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-11"), [{ start: 840, end: 1140 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-11"), [{ start: 840, end: 1120 }]);
  assert.deepEqual(hoursFor(section, summer, "2027-06-01"), [{ start: 600, end: 1320 }]);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2026-12-11", minute: 1120 }), []);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2026-12-24", minute: 900 }), []);
  assert.throws(() => parseSelarlaugHours(html.replace("14:00", "15:00"), source), /seasonal tables changed/u);
});

test("Selárlaug rejects changed visitor rules before certifying the timetable", async () => {
  const descriptor = selarlaugPoolForRefresh();
  await assert.rejects(() => descriptor.collect(source, descriptor.slug, {
    fetchImpl: async url => url === selarlaugRulesUrl
      ? new Response("%PDF-changed", { headers: { "content-type": "application/pdf" } })
      : new Response(html),
  }), /visitor rules changed/u);
});
