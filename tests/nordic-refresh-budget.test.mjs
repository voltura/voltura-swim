import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { kaiHoursUrl, kaiPoolId } from "../scripts/copenhagen-pool.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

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
  let started = 0;
  const now = new Date("2026-12-10T12:00:00Z");
  const candidate = await refreshNordicCatalogue(snapshot, {
    now,
    canStartSource: () => started++ < 1,
    report: message => reports.push(message),
    download: async url => {
      calls.push(url);
      return url === kaiHoursUrl
        ? `<main><p>KAI holder åbnet hver dag kl. 06-20.30.</p>
          <h3>Ændrede åbningstider over julen</h3><ul><li>24.12.2026 kl. 08-12</li><li>01.01.2027 Lukket</li></ul></main>`
        : `<main><h2>Driftsinfo</h2><div><p>Normal drift</p></div><ul><li>Tirsdage åbner motionsbassinet først kl. 08</li>
          <li>Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14</li></ul></main>`;
    },
  });
  assert.equal(calls.length, 2);
  assert.equal(candidate.generatedAt, now.toISOString());
  assert.equal(candidate.facilities[0].sections[0].sources.hours.checkedAt, now.toISOString());
  assert.deepEqual(candidate.facilities[1], copenhagen);
  assert.match(reports.at(-1), /refresh budget reached/);
});
