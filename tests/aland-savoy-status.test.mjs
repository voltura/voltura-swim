import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { savoyId, savoyPoolUrl, savoyStatusUrl } from "../scripts/aland-savoy-status.mjs";
import { availability } from "../src/availability.ts";
const pool = "<h1>Bastu &amp; pool</h1><p>Bastu och pool öppet endast när hotellet är bemannat.</p>";
const hotel = `<h1>Hotell Savoy</h1><h2>Receptionens bemanning</h2>
<p>OBS! Hotell Savoy är obemannat under lågsäsong = alla dagar under perioden 1-26.11.2026 &amp; 29.11.2026-18.3.2027 samt söndag till torsdag under perioderna 20.9-29.10.2026 och 21.3-29.4.2027.</p>`;
const now = new Date("2026-12-10T21:19:45Z");
const getFixture = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(facility => facility.id === savoyId) };
};
const refresh = (data, building = hotel, time = now, poolPage = pool) => refreshNordicCatalogue(data, {
  now: time, report: () => {},
  download: async url => {
    assert.ok([savoyPoolUrl, savoyStatusUrl].includes(url));
    return url === savoyPoolUrl ? poolPage : building;
  },
});
test("Savoy separates a confirmed pool closure from the hotel's other services and guest hours", async () => {
  const result = await refresh(await getFixture());
  const facility = result.facilities[0], section = facility.sections[0];
  assert.equal(section.closure.to, "2027-03-18");
  assert.equal(section.hours.length, 0);
  assert.equal(section.reservationOnly, true);
  assert.equal(availability(facility, now, true, [section], { date: "2026-12-26", minute: 870 }).kind, "closed");
  assert.equal(availability(facility, now, true, [section], { date: "2027-03-19", minute: 870 }).kind, "unconfirmed");
});
test("Savoy retains the last verified closure if staffing or pool-access evidence changes", async () => {
  const prior = await refresh(await getFixture());
  const next = new Date("2026-12-11T21:19:45Z");
  for (const [building, poolPage] of [[hotel.replace("18.3.2027", "12.3.2027"), pool], [hotel, "<h1>Bastu &amp; pool</h1>"], [hotel.replace("29.4.2027.", "29.4.2027. Undantag: 24 december."), pool]]) {
    const result = await refresh(prior, building, next, poolPage);
    assert.deepEqual(result.facilities[0].sections[0], prior.facilities[0].sections[0]);
  }
});
