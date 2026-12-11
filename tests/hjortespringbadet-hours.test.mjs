import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hjortespringbadetPool } from "../scripts/hjortespringbadet-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor } from "../src/availability.ts";

const now = new Date("2026-12-11T17:00:00Z");
const catalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const venue = catalogue.facilities.find(facility => facility.id === hjortespringbadetPool.id);
const snapshot = { ...catalogue, cardThumbnails: undefined, facilities: [venue] };
const website = hjortespringbadetPool.url;
const timeRows = [
  ["Mandag", "06:00 - 09:30, 14:00 - 21:00"], ["Tirsdag", "06:00 - 09:30, 10:00 - 21:00"],
  ["Onsdag", "06:00 - 09:30, 14:00 - 21:00"], ["Torsdag", "06:00 - 09:30, 14:00 - 21:00"],
  ["Fredag", "06:00 - 09:30, 10:00 - 19:00"], ["Lørdag", "08:00 - 17:00"], ["Søndag", "08:00 - 17:00"],
];
const html = `<a rel="home" href="${website.slice(0, -1)}">Hjortespringbadet</a>
  <ul class="dynamic-opening-hours__list">${timeRows.map(([day, hours]) =>
    `<li><div>${day}:&nbsp;</div><div>${hours}</div></li>`).join("")}</ul>`;
const saunaFacilities = ["Sauna (Dameomklædning)", "Sauna (Herreomklædning)"]
  .map(title => ({ title, type: "secondary", post_status: "publish" }));
const fetchEvidence = (closed, body = html, facilities = saunaFacilities) => async url => {
  if (url === website) return new Response(body);
  assert.equal(url, website + "wp-json/statusmate/v1/status");
  return Response.json({ app: { homeUrl: website.slice(0, -1) }, isManuallyClosed: closed, facilities, incidents: [] });
};

test("Hjortespringbadet refresh separates pool exit and last entry and replaces the temporary unknown dates", async () => {
  const { facilities: [pool] } = await refreshNordicCatalogue(snapshot, { now, fetchImpl: fetchEvidence(false), report: assert.fail });
  const [section] = pool.sections;
  const [swim, entry] = section.hours;
  assert.equal(availability(pool, now, true, [section], { date: "2026-12-11", minute: 1020 }).kind, "open");
  assert.equal(hoursFor(section, swim, "2026-12-11").at(-1).end, 1110);
  assert.equal(hoursFor(section, entry, "2026-12-11").at(-1).end, 1080);
  assert.equal(hoursFor(section, swim, "2026-12-21").at(-1).start, 600);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, entry, "2027-01-01"), []);
  assert.equal(section.sources.status.checkedAt, now.toISOString());
  assert.deepEqual(section.amenities.sauna, { available: true, source: section.sources.status });
});

test("Hjortespringbadet marks a manual closure and retains prior data when a weekly row is missing", async () => {
  const { facilities: [pool] } = await refreshNordicCatalogue(snapshot, { now, fetchImpl: fetchEvidence(true), report: assert.fail });
  assert.equal(availability(pool, now, true).kind, "closed");
  const messages = [];
  const refreshed = await refreshNordicCatalogue(snapshot, { now, fetchImpl: fetchEvidence(false, html.replace("Fredag", "Mandag")),
    report: message => messages.push(message) });
  assert.deepEqual(refreshed.facilities, snapshot.facilities);
  assert.ok(messages.some(text => text.includes(website) && text.includes("Unexpected Hjortespringbadet timetable row")));
});

test("Hjortespringbadet does not reverify sauna from a missing facility list", async () => {
  const { facilities: [pool] } = await refreshNordicCatalogue(snapshot, { now,
    fetchImpl: fetchEvidence(false, html, []), report: assert.fail });
  assert.deepEqual(pool.sections[0].amenities.sauna, venue.sections[0].amenities.sauna);
  assert.equal(pool.sections[0].sources.hours.checkedAt, now.toISOString());
});
