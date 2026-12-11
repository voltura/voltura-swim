import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { load } from "cheerio";
import { applyFunenVisitorFacts } from "../scripts/funen-visitor-facts.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";

const ids = ["dk-haarby-svoemmehal", "dk-munkebo-idraetscenter"];
const sibling = "dk-oelstykke-svoemmehal";
const get = (snapshot, id) => snapshot.facilities.find(f => f.id === id);
const section = (snapshot, id) => get(snapshot, id).sections[0];
const withSibling = snapshot => ({ ...snapshot, cardThumbnails: undefined, facilities: [...ids, sibling].map(id => get(snapshot, id)) });
const now = new Date("2026-12-11T10:00:00Z");
const beforeReview = new Date("2026-12-11T09:10:00Z");
const runFacts = (snapshot, stamp = now) => refreshNordicCatalogue(snapshot, { now: stamp, canStartSource: () => false,
  report() {}, fetchImpl() { assert.fail("Reviewed visitor facts must not fetch hours"); } });
const validFields = ["hours", "holidays", "exceptions", "booking", "closure", "notices", "photos", "admission", "schedules", "website"];
const sourceUrls = [
  "https://haarby-hallerne.dk/svoemmehal.aspx",
  "https://www.kertemindesport.dk/portfolio/svoemmehal/",
];
const liveCache = new Map();
const real = async (url, opts) => {
  if (!liveCache.has(url)) liveCache.set(url, fetch(url, opts));
  return (await liveCache.get(url)).clone();
};
async function live() {
  const root = "https://voltura.se/swim/data/dk/";
  const release = process.env.FUNEN_VISITOR_REPLAY_RELEASE ?? (await (await real(root + "current.v1.json")).json()).release;
  const response = await real(root + "releases/" + release + "/catalog.v1.json");
  assert.equal(response.status, 200);
  return { release, catalogue: withSibling(await response.json()) };
}

function compare(original, updated) {
  assert.deepEqual(get(updated, sibling), get(original, sibling));
  for (const [i, id] of ids.entries()) {
    const s = section(updated, id), prior = section(original, id);
    for (const key of validFields) assert.deepEqual(s[key], prior[key], key);
    for (const key of ["hours", "poolMeasurements", "facts", "directory"]) assert.deepEqual(s.sources[key], prior.sources[key], key);
    assert.deepEqual(s.pools, [{ ...prior.pools[0], temperature: [i === 0 ? 28 : 26.9, i === 0 ? 28 : 26.9],
      temperatureSource: s.pools[0].temperatureSource }]);
    assert.equal(s.pools[0].temperatureSource.url, sourceUrls[i]);
    assert.equal(s.pools[0].lanes, 6);
    for (const key of ["sauna", "cafe", "gym"]) assert.equal(s.amenities[key].available, true, key);
    for (const key of ["accessible", "hotTub", "divingTower"]) assert.deepEqual(s.amenities[key], prior.amenities[key], key);
    assert.equal(s.admission, undefined);
    assert.ok(s.visit.notes.some(note => note.includes(i === 0 ? "voksen 50 kr." : "fra 15 år 45 kr.")));
    assert.ok(s.visit.notes.some(note => note.includes(i === 0 ? "31 °C" : "33,4 °C")));
    assert.ok(s.visit.links.some(link => link.url === sourceUrls[i]));
  }
}

test("Funen reviewed visitor facts preserve hours, covers, and compatible non-photo records", async () => {
  const seed = withSibling(JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8")));
  const fresh = await runFacts(seed);
  compare(seed, fresh);
  assert.deepEqual(await runFacts(fresh), fresh);
  assert.deepEqual(await runFacts(seed, beforeReview), seed);

  for (const [i, id] of ids.entries()) {
    for (const mutate of [
      f => { f.operator = "Other"; },
      (_f, s) => { s.website += "different/"; },
      (_f, s) => { s.pools[0].length = 12; },
    ]) {
      const wrong = structuredClone(seed);
      mutate(get(wrong, id), section(wrong, id));
      const retained = await runFacts(wrong);
      assert.deepEqual(get(retained, id), get(wrong, id));
      assert.equal(section(retained, ids[1 - i]).amenities.sauna.available, true);
    }
    const newer = structuredClone(seed), s = section(newer, id);
    s.pools[0].temperature = [24, 24];
    s.pools[0].temperatureSource = { url: "https://example.com/independent-temperature", checkedAt: now.toISOString() };
    s.amenities.sauna = { available: false, source: { url: "https://example.com/independent-sauna", checkedAt: now.toISOString() } };
    s.sources.visit = { url: "https://example.com/independent-policy", checkedAt: now.toISOString() };
    const kept = section(await runFacts(newer), id);
    assert.deepEqual(kept.pools, s.pools);
    assert.deepEqual(kept.amenities.sauna, s.amenities.sauna);
    assert.deepEqual(kept.visit, s.visit);
  }
  assert.equal(applyFunenVisitorFacts({ ...seed, market: "fi" }, now), false);
});

test("Funen live filters publish operator measurements and keep baby swim inside the stated season", async () => {
  const raw = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const seed = { ...raw, cardThumbnails: undefined, facilities: ids.map(id => get(raw, id)) };
  const page = (url, heading, body) => `<head><link rel="canonical" href="${url}"></head><h1>${heading}</h1>${body}`;
  const facts = new Map([
    [sourceUrls[0], page(sourceUrls[0], "En svømmehal for alle", `
      <p>25 m med 6 baner, dybde 120 til 180 cm. temperatur 28,5 C°.</p><p>Billet til svømmehallen købes i caféen.</p>
      <p>Gældende åbningstider - fra mandag d. 10/8 til søndag d. 20/12-2026</p><p>09.30 - 11.30 ** Baby svømning</p>`)],
    [sourceUrls[1], page(sourceUrls[1], "Svømmehal", `
      <p>Munkebo idrætscenters svømmehal tilbyder et stort bassin på 26,9 °C og et mindre børnebassin.</p>
      <p>Det store bassin måler 25 x 12,5 meter.</p><p>Hos Kerteminde Sport og Fritid tilbyder vi aquafitness hver mandag.</p>`)],
  ]);
  const run = at => refreshNordicCatalogue(seed, { now: at, report() {},
    download: async url => facts.get(url), fetchImpl: async () => { throw new Error("Hours fixture intentionally unavailable"); } });
  const refreshed = await run(now);
  const [haarby, munkebo] = refreshed.facilities;
  assert.deepEqual(haarby.babysim, { url: sourceUrls[0], checkedAt: now.toISOString(), validTo: "2026-12-20" });
  assert.deepEqual(haarby.sections[0].pools[0].temperature, [28.5, 28.5]);
  assert.equal(haarby.sections[0].amenities.cafe.source.checkedAt, now.toISOString());
  assert.equal(munkebo.sections[0].amenities.classes.source.checkedAt, now.toISOString());
  assert.deepEqual(munkebo.sections[0].hours, seed.facilities[1].sections[0].hours);
  assert.equal((await run(new Date("2026-12-21T11:00:00Z"))).facilities[0].babysim, undefined);
});

test("Actual operator evidence and immutable DK visitor catalogue replay", { skip: !process.env.FUNEN_VISITOR_LIVE }, async () => {
  const { release, catalogue } = await live();
  const documents = [...sourceUrls, "https://www.kertemindesport.dk/aabningstider/", "https://www.kertemindesport.dk/nyhed-2/"];
  const expected = [
    [/25 m med 6 baner, dybde 120 til 180 cm\. temperatur 28 C°/iu, /6 x 8 m, dybde fra 80 til 105 cm\. Temperatur 31 C°/iu,
      /4 X 6 m, dybde 130 cm\. Temperatur 34 C°/iu, /2 til 3 baner er forbeholdt til banesvømning/iu,
      /Voksen\s*50,00 kr\./iu, /enkelt billet i automat, hvor der skal betales med betalingskort/iu,
      /boernebassin_124\.png/u, /varmvands_130\.png/u],
    [/26,9 °C og et mindre børnebassin på 33,4 °C/iu, /25 x 12,5 meter/iu, /6 x 12,5 meter og er 90/iu,
      /En billet gælder for begge\s*bassiner inkl\. bad og omklædning/iu, /Billetsalget slutter 35 minutter før lukketid/iu],
    [/Voksne \(fra 15 år\) per tur\s*Kr\. 45/iu, /Barn \(0-14 år\) per tur\s*Kr\. 30/iu, /Pensionist per tur\s*Kr\. 35/iu],
    [/nye omklædningsrum, indgangspartiet og billetsystemet/iu],
  ];
  for (const [i, url] of documents.entries()) {
    const response = await real(url);
    assert.equal(response.url, url);
    assert.equal(response.status, 200);
    const $ = load(await response.text());
    $("script,style").remove();
    const text = $("body").text().replace(/\s+/gu, " ");
    for (const pattern of expected[i]) assert.match(text, pattern);
  }
  compare(catalogue, await runFacts(catalogue));
  console.log("Funen visitor immutable DK release:", release);
});

test("Funen hours and visitor overlay commute on exact public records", { skip: !process.env.FUNEN_FACTS_HOURS_COMPAT }, async () => {
  for (const id of ids) assert.ok(danishPools.some(pool => pool.id === id), "Compose with the reviewed #97 Funen adapters first");
  const { catalogue } = await live();
  const runHours = (snapshot, stamp) => refreshNordicCatalogue(snapshot, { now: stamp, fetchImpl: real, report() {} });
  const hourOnly = await runHours(catalogue, beforeReview);
  assert.ok(ids.every(id => section(hourOnly, id).hours.length === 2));
  assert.ok(ids.every(id => section(hourOnly, id).pools[0].temperature === undefined));
  const laterFacts = await runFacts(hourOnly);
  for (const id of ids) for (const field of validFields) assert.deepEqual(section(laterFacts, id)[field], section(hourOnly, id)[field]);
  const factOnly = await runFacts(catalogue);
  compare(catalogue, factOnly);
  const latestHoursCheck = Math.max(now.getTime(), ...ids.map(id => Date.parse(section(catalogue, id).sources.hours.checkedAt)));
  const replayAt = new Date(latestHoursCheck + 60_000);
  const laterHours = await runHours(factOnly, replayAt);
  const refreshed = await runHours(laterFacts, replayAt);
  for (const id of ids) {
    assert.equal(section(laterHours, id).sources.hours.checkedAt, replayAt.toISOString());
    assert.deepEqual(get(laterHours, id), get(refreshed, id));
  }
});
