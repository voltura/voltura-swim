import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availability } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { nordnesId, nordnesUrl, nordnesSeasonUrl, nordnesEventUrl } from "../scripts/norwegian-nordnes-hours.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const rows = [
  ["Mandag", "STENGT"], ["Tirsdag", "07:00 - 13:00"], ["Onsdag", "16:00 - 21:00"],
  ["Torsdag", "16:00 - 21:00"], ["Fredag", "STENGT"], ["Lørdag", "10:00 - 15:00"], ["Søndag", "STENGT"],
];
const hours = `<table><thead><tr><th><h3>Standard åpningstider</h3></th></tr></thead><tbody>${
  rows.map(row => "<tr>" + row.map(cell => "<td>" + cell + "</td>").join("") + "</tr>").join("")
}</tbody></table>
<table><thead><tr><th><h3>Spesielle åpningstider</h3></th></tr></thead><tbody></tbody></table>
<figure><a href="/arrangementer/julebadet-2026/"></a><figcaption><h3>Julebadet 2026</h3>
<ul><li><strong>Tid:</strong> Torsdag 24. desember 2026 09:00 - 12:00</li></ul></figcaption></figure>`;
const home = "<h1>Vinterbadingen på Nordnes Sjøbad</h1><h2>Frem til 19.desember, og åpner igjen 2.januar</h2>";
const now = new Date("2026-12-10T22:42:00Z");
const getSeed = async () => {
  const full = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  return { ...full, facilities: full.facilities.filter(venue => venue.id === nordnesId) };
};
const collect = (snapshot, at = now, table = hours, season = home, seasonStatus = 200, reviewedSeed) =>
  refreshNordicCatalogue(snapshot, { now: at, reviewedSeed, report: () => {}, fetchImpl: async url => {
    assert.ok([nordnesUrl, nordnesSeasonUrl].includes(url));
    return url === nordnesUrl ? new Response(table) : new Response(season, { status: seasonStatus });
  } });

test("Nordnes adds winter hours and year-end break without bypassing outdoor-status gate or treating the event as drop-in", async () => {
  const seed = await getSeed();
  const prior = structuredClone(seed);
  const old = prior.facilities[0].sections[0];
  old.hours = [];
  old.exceptions = [];
  old.sources.hours.checkedAt = "";
  old.visit.notes = [];
  delete old.sources.visit;
  const venue = (await collect(prior, now, hours, home, 200, seed)).facilities[0];
  const s = venue.sections[0];
  assert.equal(s.outdoorStatusRequired, true);
  assert.equal(s.sources.hours.checkedAt, now.toISOString());
  assert.deepEqual(s.hours.map(group => group.kind), ["swim"]);
  assert.deepEqual(s.hours[0].week[1], [{ start: 420, end: 780 }]);
  assert.equal(s.visit.links.some(link => link.url === nordnesEventUrl), true);
  assert.equal(s.visit.notes.some(note => note.includes("Ingen ordinær drop-in")), true);
  const status = (date, minute) => availability(venue, now, true, undefined, { date, minute }).kind;
  const find = (date, minute) => findFacilities([venue], { ...initialFilters(), plan: { date, minute } }, "name", undefined, now, true);
  assert.equal(status("2026-12-19", 660), "unconfirmed");
  assert.equal(find("2026-12-19", 660).length, 0);
  // A separate legitimate current outdoor status is still required.
  s.sources.status = { url: nordnesSeasonUrl, checkedAt: now.toISOString() };
  s.sources.directory = s.sources.status;
  assert.equal(status("2026-12-19", 660), "open");
  assert.equal(find("2026-12-19", 660).length, 1);
  assert.equal(status("2026-12-24", 600), "unconfirmed");
  assert.equal(find("2026-12-24", 600).length, 0);
  for (const date of ["2026-12-22", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.notEqual(status(date, 660), "open");
    assert.equal(find(date, 660).length, 0);
  }
  assert.equal(status("2027-01-02", 660), "open");
  assert.equal(find("2027-01-02", 660).length, 1);
});

test("Nordnes keeps last good state on changed required source, fetch failure and expired edition", async () => {
  const good = await collect(await getSeed());
  const later = new Date("2026-12-11T12:00:00Z");
  for (const [table, season, code] of [
    [hours, home, 404], [hours, home.replace("2.januar", "9.januar"), 200],
    [hours.replace("07:00", "08:00"), home, 200], [hours.replace("09:00", "09:30"), home, 200],
  ]) assert.deepEqual(await collect(good, later, table, season, code), good);
  assert.deepEqual(await refreshNordicCatalogue(good, { now: new Date("2027-01-31T23:00:00Z"),
    fetchImpl: async () => assert.fail("Fetched expired Nordnes edition"),
    canStartSource: () => assert.fail("Scheduled expired Nordnes edition") }), good);
});
