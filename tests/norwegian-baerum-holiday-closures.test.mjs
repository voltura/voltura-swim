import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { baerumHolidayPools, parseBaerumHolidayClosures } from "../scripts/norwegian-baerum-holiday-closures.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";

const banners = [
  "Åpningstider julen 2026 - Mandag 21. desember og tirsdag 22. desember: billettsalg 1000-1600, lille julaften: billettsalg 1000-1600, julaften: billettsalg 0800-1000, 1. og 2.  juledag: stengt, 27. - 30. desember: billettsalg 1000-1600, nyttårsaften: stengt, 1. nyttårsdag: stengt - BIP svømmehall holder åpent nyttårsaften.",
  "Åpningstider julen 2026 - Mandag 21. desember: Fagdag livredding, stengt, tirsdag 22. desember: billettsalg 1000-1600, lille julaften: billettsalg 1000-1600, julaften: stengt, 1. og 2. juledag: stengt, 27. - 30. desember: billettsalg 1000-1600, nyttårsaften: billettsalg 1000-1300, 1. nyttårsdag: stengt - Nadderud svømmehall holder åpent julaften 0800-1000",
];
const html = text => '<main><aside role="note"><p>' + text + '</p></aside></main>';
const now = new Date("2026-12-10T23:00:00Z");
const get = (catalogue, id) => catalogue.facilities.find(f => f.id === id);
const fixture = async () => {
  const cat = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  cat.facilities = cat.facilities.filter(f => baerumHolidayPools.some(pool => pool.id === f.id));
  return cat;
};

test("Bærum venue banners yield nine exact closures, not positive swim or entry hours", async () => {
  const seed = await fixture();
  const prior = structuredClone(seed);
  for (const f of prior.facilities) {
    f.sections[0].visit.notes = [];
    delete f.sections[0].sources.visit;
  }
  const urls = [];
  const updated = await refreshNordicCatalogue(prior, { now, reviewedSeed: seed, fetchImpl: async url => {
    urls.push(url);
    const i = baerumHolidayPools.findIndex(pool => pool.url(pool.id) === url);
    return new Response(html(banners[i]));
  } });
  assert.equal(new Set(urls).size, 2);
  const [nadderud, bip] = baerumHolidayPools.map(pool => get(updated, pool.id));
  for (const venue of [nadderud, bip]) {
    const section = venue.sections[0];
    assert.deepEqual(section.hours.map(group => [group.kind, group.week]), [["swim", Array(7).fill(null)]]);
    assert.ok(section.exceptions.every(exception => exception.kind === "swim" &&
      exception.from === exception.to && exception.intervals.length === 0));
    assert.deepEqual(section.pools, get(prior, venue.id).sections[0].pools);
    assert.ok(section.visit.notes.some(note => note.includes("Dette er billettider")));
    assert.equal(section.closure, undefined);
  }
  const bags = [nadderud, bip].map(f => f.sections[0].exceptions.map(e => e.from));
  assert.deepEqual(bags, [
    ["2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"],
    ["2026-12-21", "2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01"],
  ]);
  const view = (f, date) => availability(f, now, true, undefined, { date, minute: 660 }).kind;
  assert.equal(view(nadderud, "2026-12-24"), "unconfirmed");
  assert.equal(view(nadderud, "2026-12-25"), "closed");
  assert.equal(view(bip, "2026-12-24"), "closed");
  assert.equal(view(bip, "2026-12-31"), "unconfirmed");
  assert.equal(view(nadderud, "2027-01-02"), "unconfirmed");
});

test("Changed, crossed or expired Bærum editions do not replace last-good hours", async () => {
  const [first, second] = baerumHolidayPools;
  const source = { url: first.url(first.id), checkedAt: now.toISOString() };
  assert.throws(() => parseBaerumHolidayClosures(html(banners[1]), source, first.id), /changed/u);
  assert.throws(() => parseBaerumHolidayClosures(html(banners[0]), source, second.id), /No reviewed/u);
  assert.throws(() => parseBaerumHolidayClosures(html(banners[0]), { ...source, checkedAt: "2027-01-02T00:00:00Z" }, first.id), /No reviewed/u);
  const seed = await fixture();
  const good = await refreshNordicCatalogue(seed, { now, fetchImpl: async url => new Response(html(banners[url === source.url ? 0 : 1])) });
  // 23:00 UTC on Jan 1 is Jan 2 in Oslo: do not contact an expired edition.
  const expiredHolidayUrls = new Set(baerumHolidayPools.map(pool => pool.url(pool.id)));
  const annualTariffUrl = "https://www.baerum.kommune.no/globalassets/om-barum-kommune/organisasjon/styrende-dokumenter/handlingsprogram/vedlegg---priser-og-gebyrsatser-for-kommunale-tjenester-2027-2030.pdf";
  const expired = await refreshNordicCatalogue(good, { now: new Date("2027-01-01T23:00:00Z"),
    report: message => assert.ok(String(message).includes(annualTariffUrl), "Unexpected expired-edition failure"),
    fetchImpl: async url => {
      assert.ok(!expiredHolidayUrls.has(url), "Fetched expired holiday edition");
      assert.equal(url, annualTariffUrl, "Only the independent new-year tariff can be due");
      return new Response(null, { status: 404 });
    } });
  assert.deepEqual(expired, good);
  for (const response of [() => new Response(null, { status: 404 }), () => new Response(html("Åpningstider julen 2026 er endret"))]) {
    const next = await refreshNordicCatalogue(good, { now: new Date("2026-12-11T00:00:00Z"), report: () => {}, fetchImpl: async () => response() });
    assert.deepEqual(next, good);
  }
});
