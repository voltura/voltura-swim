import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";
import { copenhagenOutdoorPools } from "../scripts/copenhagen-outdoor-season.mjs";
const html = name => `<main><h1>${name}</h1>
<h2>Lukket for i år - på gensyn sommeren 2027</h2>
<p>Sæson: 1. juni til 31. august</p></main>`;
const now = new Date("2026-12-10T21:16:00Z");
const getFixture = async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  return { ...seed, facilities: seed.facilities.filter(facility => copenhagenOutdoorPools.some(entry => entry.id === facility.id)) };
};
const refresh = (data, fakeResponse, time = now) => refreshNordicCatalogue(data, {
  now: time, report: () => {},
  fetchImpl: async url => new Response(fakeResponse(url), { status: 200 }),
});
const normal = url => html(url.endsWith("/bellahoej") ? "Bellahøj Friluftsbad" : "Bavnehøj Friluftsbad");

test("Copenhagen open-air pools have verified winter closures, without confirming a summer reopening", async () => {
  const result = await refresh(await getFixture(), normal);
  assert.equal(result.facilities.length, 2);
  for (const facility of result.facilities) {
    const section = facility.sections[0];
    assert.equal(section.closure.to, "2027-05-31");
    assert.equal(section.outdoorStatusRequired, true);
    assert.equal(availability(facility, now, true, [section], { date: "2026-12-26", minute: 600 }).kind, "closed");
    assert.notEqual(availability(facility, now, true, [section], { date: "2027-06-01", minute: 600 }).kind, "open");
  }
});
test("Copenhagen outdoor refresh retains last-good closures after a changed edition or indoor response", async () => {
  const prior = await refresh(await getFixture(), normal);
  const indoor = await refresh(prior, () => html("Bellahøj Svømmestadion"), new Date("2026-12-11T21:16:00Z"));
  const summer = await refresh(prior, normal, new Date("2027-05-31T22:30:00Z")); // 1 June in Copenhagen is 22:00Z.
  assert.deepEqual(indoor.facilities, prior.facilities);
  assert.deepEqual(summer.facilities, prior.facilities);
});
