import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { kaiHoursUrl, kaiPoolId } from "../scripts/copenhagen-pool.mjs";
import { availability } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const kaiRegular = "<main><p>KAIs svømmehal har åbnet hver dag kl. 6-20.30, med undtagelse af særlige åbningstider</p>";
const kaiHolidays = `<h4>Ændrede åbningstider over julen</h4><ul>
  <li>24.12.2026 kl. 08-12</li><li>25.12.2026 kl. 09-15</li><li>26.12.2026 kl. 09-15</li>
  <li>31.12.2026 kl. 08-12</li><li>01.01.2027 Lukket</li></ul>`;

test("source budget expiry still returns a publishable partial Nordic refresh", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const copenhagen = snapshot.facilities.find(({ id, sections }) => id !== kaiPoolId &&
    sections[0].website.includes("svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/"));
  const kai = snapshot.facilities.find(({ id }) => id === kaiPoolId);
  assert.ok(copenhagen);
  assert.ok(kai);
  snapshot.facilities = [kai, copenhagen];
  const calls = [];
  const reports = [];
  const attempts = [];
  let started = 0;
  const now = new Date("2026-12-10T12:00:00Z");
  const candidate = await refreshNordicCatalogue(snapshot, {
    now,
    canStartSource: () => started++ < 1,
    report: message => reports.push(message),
    onDanishTimetableSource: (id, url) => attempts.push([id, url]),
    download: async url => {
      calls.push(url);
      return url === kaiHoursUrl
        ? kaiRegular + kaiHolidays + "</main>"
        : `<main><h2>Driftsinfo</h2><div><p>Normal drift</p></div><ul><li>Tirsdage åbner motionsbassinet først kl. 08</li>
          <li>Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14</li></ul></main>`;
    },
  });
  assert.equal(calls.length, 2);
  assert.deepEqual(attempts, [[kaiPoolId, kaiHoursUrl]]);
  assert.equal(candidate.generatedAt, now.toISOString());
  assert.equal(candidate.facilities[0].sections[0].sources.hours.checkedAt, now.toISOString());
  assert.deepEqual(candidate.facilities[1], copenhagen);
  assert.match(reports.at(-1), /refresh budget reached/);
});

test("KAI does not reverify holiday hours when a previously published future date disappears", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  snapshot.facilities = snapshot.facilities.filter(({ id }) => id === kaiPoolId);
  const status = `<main><h2>Driftsinfo</h2><div><p>Normal drift</p></div><ul><li>Tirsdage åbner motionsbassinet først kl. 08</li>
    <li>Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14</li></ul></main>`;
  const confirmed = await refreshNordicCatalogue(snapshot, { now: new Date("2026-12-10T12:00:00Z"),
    download: async url => url === kaiHoursUrl ? kaiRegular + kaiHolidays + "</main>" : status });
  assert.equal(confirmed.facilities[0].sections[0].sources.hours.checkedAt, "2026-12-10T12:00:00.000Z");
  const logs = [];
  const failed = await refreshNordicCatalogue(confirmed, { now: new Date("2026-12-11T12:00:00Z"),
    download: async url => url === kaiHoursUrl ? kaiRegular + "</main>" : status, report: message => logs.push(message) });
  assert.deepEqual(failed.facilities, confirmed.facilities);
  assert.equal(failed.generatedAt, confirmed.generatedAt);
  assert.match(logs[0], /Missing previously verified KAI holiday hours/);
});

test("failed refresh retains last-good hours and their exact three-hour freshness boundary", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const [facility] = snapshot.facilities.filter(({ id }) => id === "dk-durup-svoemmehal");
  snapshot.facilities = [facility];
  const [section] = facility.sections;
  const source = {url: section.website, checkedAt: "2026-12-10T09:00:00.000Z"};
  section.sources.hours = source;
  section.hours = [{ label: "Public swimming", kind: "swim", week: Array(7).fill([{start: 480, end: 1020}]), source, notes: [] }];
  section.exceptions = [{from: "2026-12-25", to: "2026-12-25", kind: "swim", intervals: []}];
  const now = new Date("2026-12-10T12:00:00.000Z");
  for (const fetchImpl of [
    async () => new Response("   "),
    async () => new Response("<main>Temporarily unavailable</main>"),
    async () => new Response(null, {status: 503, headers: {"retry-after": "120"}}),
    async () => { throw new DOMException("Source timed out", "TimeoutError"); },
  ]) {
    const reports = [];
    const result = await refreshNordicCatalogue(snapshot, { now, fetchImpl, report: message => reports.push(message) });
    assert.equal(result.generatedAt, snapshot.generatedAt);
    assert.deepEqual(result.facilities[0], facility);
    assert.equal(reports.length, 1);
    assert.equal(availability(result.facilities[0], now, true).kind, "open");
    const stale = availability(result.facilities[0], new Date(now.getTime() + 1), true);
    assert.equal(stale.kind, "unconfirmed");
    assert.deepEqual(stale.today, [{start: 480, end: 1020}]);
  }
});

test("consecutive budget-limited runs reach new venues without changing catalogue order", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  // Each venue has exactly one source so each one-request run can finish a venue.
  const ids = ["dk-durup-svoemmehal", "dk-ebeltoft-svoemmehal", "dk-faxe-svoemmehal"];
  snapshot.facilities = ids.map(id => snapshot.facilities.find(facility => facility.id === id));
  const attempts = [];
  let candidate = snapshot;
  let resumeAt;
  for (let run = 0; run < 4; run++) {
    let count = 0;
    let next;
    candidate = await refreshNordicCatalogue(candidate, {
      now: new Date("2026-12-10T12:00:00Z"),
      resumeAt,
      onBudgetReached: id => { next = id; },
      canStartSource: () => count++ < 1,
      fetchImpl: async url => {
        attempts.push(url);
        return new Response("This source fails without changing its last-good data.", { status: 404 });
      },
      report: () => {},
    });
    resumeAt = next;
  }
  assert.equal(new Set(attempts.slice(0, 3)).size, 3);
  assert.equal(attempts[3], attempts[0]);
  assert.deepEqual(candidate.facilities, snapshot.facilities);
});
