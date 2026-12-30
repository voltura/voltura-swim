import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hoersholmPool, hoersholmWebsite } from "../scripts/hoersholm-pool.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { sourceTexts } from "../scripts/source-text.mjs";
import { danishListingCopy } from "../src/danish-listing-copy.ts";
import { languages } from "../src/i18n.ts";

const catalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const venue = catalogue.facilities.find(facility => facility.id === hoersholmPool.id);
const snapshot = { ...catalogue, cardThumbnails: undefined, facilities: [venue] };
const now = new Date("2026-12-11T12:00:00Z");
const poolsUrl = hoersholmWebsite + "/svoemmebaneoversigt";
const guideUrl = hoersholmWebsite + "/din-guide-til-hoersholm-svoemmehal";
const page = (url, title, body) => `<link rel="canonical" href="${url}"><main><h1>${title}</h1>
  <div class="richtext">${body}</div></main>`;
const rows = [
  ["Mandag", "06.00 - 16.00"], ["Tirsdag", "07.00 - 20.00"], ["Onsdag", "06.00 - 16.00"],
  ["Torsdag", "07.00 - 20.00"], ["Fredag", "06.00 - 16.00"], ["Lørdag", "11.00 - 15.00"],
  ["Søndag", "08.00 - 15.00"],
].map(([day, hours]) => `<tr><th>${day}</th><td>Kl. ${hours}</td></tr>`).join("");
const pages = new Map([
  [hoersholmPool.url, page(hoersholmPool.url, "Svømmehallens åbningstider", `
    <p>Åbningstider julen 2026</p>
    <p>D. 24. december kl. 08.00 - 14.00</p><p>D 25. december kl. 08.00 - 14.00</p>
    <p>D. 26. december kl. 08.00 - 14.00</p><p>D. 31. december kl. 08.00 - 14.00.</p>
    <p>D. 1. januar 2027 LUKKET.</p><p>Øvrige dage alm. åbningstider.</p>
    <p>Billetsalg stopper 1 time før lukketid. Opkald af bassin 30 minutter før lukketid.</p>
    <table><caption>Åbningstider i svømmehallen</caption>${rows}</table>`)],
  [poolsUrl, page(poolsUrl, "Svømmebaneoversigt", `
    <p>25-meterbassin: Temperatur: 26,8 grader.</p>
    <p>50-meterbassin: Alle hverdage fra åbningstid til kl. 8.50.</p>
    <p>Udspringsbassin: 5-meter-vippe. 26,8 grader.</p>
    <p>Børnebassin: 26,8 grader.</p><p>Babybassin: 33 grader.</p>`)],
  [guideUrl, page(guideUrl, "Din guide til Hørsholm Svømmehal", `
    <li>Sauna</li><p>restaurant Hallernes Spisested</p><p>Klubben står for svømmeundervisningen.</p>`)],
]);

test("Hørsholm refresh uses the hall's official hours and filter evidence", async () => {
  const input = structuredClone(snapshot);
  delete input.facilities[0].sections[0].amenities.divingTower;
  const refreshed = await refreshNordicCatalogue(input, { now,
    fetchImpl: async url => new Response(pages.get(url), { status: pages.has(url) ? 200 : 404 }),
    report: assert.fail,
  });
  const [facility] = refreshed.facilities;
  const [section] = facility.sections;
  assert.equal(facility.directory, hoersholmWebsite);
  assert.equal(section.website, hoersholmWebsite);
  assert.deepEqual(section.hours[0].week, [[360, 960], [420, 1200], [360, 960], [420, 1200],
    [360, 960], [660, 900], [480, 900]].map(([start, end]) => [{ start, end }]));
  assert.match(section.hours[0].notes[0], /60 minutter.*30 minutter/u);
  assert.deepEqual(section.exceptions.map(({ from, intervals }) => [from, intervals]), [
    ...["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31"].map(date => [date, [{ start: 480, end: 840 }]]),
    ["2027-01-01", []],
  ]);
  assert.deepEqual(section.pools.filter(pool => pool.kind === "lap").map(pool => pool.length), [25, 50]);
  assert.equal(section.pools.find(pool => pool.name === "Babybassin").temperature[0], 33);
  assert.match(section.visit.notes.join(" "), /hverdage.*8\.50/u);
  for (const key of ["sauna", "cafe", "classes"]) assert.equal(section.amenities[key].available, true);
  assert.equal(section.amenities.divingTower, undefined);
  assert.equal(section.amenities.babysim?.available, undefined);
});

test("Hørsholm refresh retains its previous data if the source is incomplete", async () => {
  const messages = [];
  const refreshed = await refreshNordicCatalogue(snapshot, { now,
    fetchImpl: async url => new Response(url === hoersholmPool.url
      ? pages.get(url).replace("Søndag", "Mandag") : pages.get(url)),
    report: message => messages.push(message),
  });
  assert.deepEqual(refreshed.facilities, snapshot.facilities);
  assert.ok(messages.some(text => text.includes(hoersholmPool.url) && text.includes("Incomplete Hørsholm weekly timetable")));
});

test("Hørsholm and Lyngby listing text is available in every app language", () => {
  const facilities = [venue, catalogue.facilities.find(entry => entry.id === "dk-lyngby-svoemmehal")];
  for (const [source] of sourceTexts({ facilities })) {
    for (const locale of Object.keys(languages)) {
      const localized = danishListingCopy(source, locale);
      assert.ok(localized, `${locale}: ${source}`);
      assert.doesNotMatch(localized, /\{\d+\}/u);
    }
  }
  assert.equal(danishListingCopy(
    "Billetsalget slutter 45 minutter før lukketid. Bassinerne forlades 20 minutter før lukketid.", "en"),
  "Ticket sales end 45 minutes before closing. Swimmers must leave the water 20 minutes before closing.");
});
