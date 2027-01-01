import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { kaiHoursUrl, kaiPoolId, kaiStatusUrl, parseCopenhagenPool, parseOebroSpa, oebroSpaUrl } from "../scripts/copenhagen-pool.mjs";
import { parseGodby } from "../scripts/godby-pool.mjs";
import { availability, hoursFor } from "../src/availability.ts";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { publishMarketPages } from "../scripts/market-pages.mjs";
import { staticNordicHours } from "../scripts/static-visitor-facts.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { parseMariebad } from "../scripts/mariebad.mjs";
import { parseOsloPool } from "../scripts/oslo-pool.mjs";
import { parseOdensePool } from "../scripts/odense-pool.mjs";
import { bergenHoursUrl, parseAarhusPool, parseBergenPool, parseStavangerPool } from "../scripts/nordic-public-hours.mjs";
import { isBrowserFallbackError, norwegianBrowserSource, norwegianBrowserUrls } from "../scripts/norwegian-browser-source.mjs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { drammenPools } from "../scripts/norwegian-drammen-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { ouluDirectoryUrl, parseFinnishCityPool, parseHafnarfjordurPool, parseKopavogurPool, parseOuluPool, parseReykjavikPool,
  reykjavikHoursUrl } from "../scripts/finnish-icelandic-pool-hours.mjs";
import { geographyForMarket } from "../src/market-geography.ts";
import { suggestMarket } from "../src/market-location.ts";
import { marketLanguage, marketRoute } from "../src/markets.ts";

const pilot = async code => JSON.parse(await readFile(new URL(`../public/pilots/${code}/catalog.v1.json`, import.meta.url), "utf8"));

test("KAI refreshes both public swim sections and preserves booking-only wellness", async () => {
  const seed = await pilot("dk");
  const facility = seed.facilities.find(item => item.id === kaiPoolId);
  const now = new Date("2026-12-08T14:30:00Z");
  const regular = `<main><p>KAIs svømmehal har åbnet hver dag kl. 6-20.30, med undtagelse af særlige åbningstider</p>
    <h4>Ændrede åbningstider over julen</h4><ul><li>24.12.2026 kl. 08-12</li><li>25.12.2026 kl. 09-15</li>
      <li>26.12.2026 kl. 09-15</li><li>31.12.2026 kl. 08-12</li><li>01.01.2027 Lukket</li></ul></main>`;
  const status = `<main><h2>Driftsinfo</h2><div><p>Normal drift</p></div><ul><li>Tirsdage åbner motionsbassinet først kl. 08</li>
    <li>Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14</li></ul></main>`;
  const download = async url => new Map([[kaiHoursUrl, regular], [kaiStatusUrl, status]]).get(url);
  assert.equal(availability(facility, now, true).kind, "unconfirmed");
  const { facilities: [refreshed] } = await refreshNordicCatalogue({ ...seed, facilities: [facility] }, { now, download });
  const [lap, warm, wellness] = refreshed.sections;
  assert.equal(availability(refreshed, now, true).kind, "open");
  assert.equal(lap.hours[0].poolLength, 25);
  assert.deepEqual(hoursFor(lap, lap.hours[0], "2026-12-08"), [{ start: 480, end: 1230 }]);
  assert.deepEqual(hoursFor(warm, warm.hours[0], "2026-12-09"), [{ start: 360, end: 600 }, { start: 840, end: 1230 }]);
  assert.deepEqual(hoursFor(warm, warm.hours[0], "2026-12-24"), [{ start: 480, end: 720 }]);
  assert.deepEqual(hoursFor(lap, lap.hours[0], "2027-01-01"), []);
  assert.deepEqual(wellness, facility.sections[2]);
  const closed = await refreshNordicCatalogue({ ...seed, facilities: [refreshed] }, { now,
    download: async url => url === kaiStatusUrl
      ? status.replace("Normal drift", "Onsen-badet er desværre lukket pga. tekniske problemer")
      : regular.replace("</main>", '<p><a href="https://computicket.dk/kai/booking">booke timeslot til KAI Wellness</a></p></main>') });
  const [, warmWithoutOnsen, bookedWellness] = closed.facilities[0].sections;
  assert.ok(warmWithoutOnsen.hours.some(group => group.poolName === "Dalbassin"));
  assert.ok(!warmWithoutOnsen.hours.some(group => group.poolName === "Onsen-bad"));
  assert.deepEqual(bookedWellness.sources.booking, { url: kaiHoursUrl, checkedAt: now.toISOString() });
});

test("Copenhagen refresh verifies the separate Øbro spa booking timetable", async () => {
  const seed = await pilot("dk");
  const venue = seed.facilities.find(item => item.id === "dk-oebro-hallen");
  const [swim, spa] = venue.sections;
  const now = new Date("2026-12-11T12:00:00Z");
  const weekdayNames = ["Man-dag", "Tirs-dag", "Ons-dag", "Tors-dag", "Fre-dag", "Lør-dag", "Søn-dag"];
  const spaUrl = spa.website;
  const spaHtml = `<link rel="canonical" href="${spaUrl}"><main><h1>Øbro-Hallens Kurbad</h1>
    <p>Book og betal for et aktuelt timeslot.</p><a href="https://computicket.dk/kbhswc/booking">booking</a>
    <table>${weekdayNames.map(day => `<tr><th>${day}</th><td>12:00-14:00</td>
      <td>14:20-16:20</td><td></td><td></td><td></td><td></td></tr>`).join("")}</table></main>`;
  const download = async url => {
    assert.equal(url, swim.website);
    return `<head><link rel="canonical" href="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oebro-hallen"></head>
      <main><h1>Øbro-Hallen</h1>
      <table><tr><th>Dag</th><th>Åbningstider</th></tr><tr><td>Mandag - Søndag</td><td>06:00-20:30</td></tr></table>
      <table><tr><th>Bassin</th><th>Mål</th><th>M²</th><th>Dybde</th><th>°C</th></tr>
      <tr><td>25m med 6 baner</td><td>25x12,5m</td><td>162</td><td>1,3-4,9m</td><td>26,5</td></tr>
      <tr><td>Undervisning</td><td>8x6m</td><td>48</td><td>0,9m</td><td>30</td></tr>
      <tr><td>Babybassin</td><td>5,4x3m</td><td>16</td><td>0,9m</td><td>33</td></tr></table></main>`;
  };
  const snapshot = { ...seed, cardThumbnails: undefined, facilities: [venue] };
  const { facilities: [refreshed] } = await refreshNordicCatalogue(snapshot, { now, download, report: assert.fail,
    fetchImpl: async url => { assert.equal(url, spaUrl); return new Response(spaHtml); } });
  const [publicSwim, kurbad] = refreshed.sections;
  assert.equal(availability(refreshed, now, true, [publicSwim]).kind, "open");
  assert.equal(availability(refreshed, now, true, [kurbad]).kind, "booking");
  assert.equal(kurbad.sources.hours.url, spaUrl);
  assert.deepEqual(kurbad.sources.booking, { url: spaUrl, checkedAt: now.toISOString() });
  assert.equal(publicSwim.sources.poolMeasurements.checkedAt, now.toISOString());
  assert.equal(hoursFor(kurbad, kurbad.hours[0], "2026-12-25"), null);
});

test("Øbro Kurbad accepts its exact Danish canonical while keeping holiday booking unconfirmed", () => {
  const canonical = "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/oebro-hallen/kurbad";
  const weekdayNames = ["Man-dag", "Tirs-dag", "Ons-dag", "Tors -dag", "Fre-dag", "Lør-dag", "Søn-dag"];
  const daytime = ["12:00-14:00", "14:20-16:20", "16:40-18:40", "19:00-21:00"];
  const morning = ["7:10-9:10", "9:45-11:45"];
  const weekend = ["9:10-11:10", "11:30-13:30", "13:45-15:45"];
  const slots = [daytime, [...morning, ...daytime], [morning[1], ...daytime], daytime,
    [...morning, ...daytime], weekend, weekend];
  const html = '<head><title>Kurbad | SvømKBH</title><link rel="canonical" href="' + canonical + '"></head><main><h1>Kurbad</h1>' +
    '<p>Øbro-Hallens Kurbad Gunnar Nu Hansens Plads 3 • 2100 København Ø</p><p>Minimumsalder 15 år.</p>' +
    '<p>Book og betal for et aktuelt timeslot.</p><a href="https://computicket.dk/kbhswc/booking">booking</a><table>' +
    weekdayNames.map((day, i) => '<tr><th>' + day + '</th>' + Array.from({length:6}, (_, j) => '<td>' + (slots[i][j] ?? "") + '</td>').join("") + '</tr>').join("") + '</table></main>';
  const source = {url:oebroSpaUrl,checkedAt:"2026-12-31T05:55:00Z"};
  const parsed = parseOebroSpa(html, source);
  assert.equal(parsed.reservationOnly, true);
  assert.deepEqual(parsed.hours[0].week.map(row => row.length), [4,6,5,4,6,3,3]);
  assert.equal(parsed.hours[0].week[1][0].publicBookable, true);
  assert.equal(hoursFor({ exceptions:parsed.exceptions, holidays:[] }, parsed.hours[0], "2026-12-31", "dk"), null);
  assert.throws(() => parseOebroSpa(html.replace("/kurbad", "/other-spa"), source), /slot timetable/u);
  assert.throws(() => parseOebroSpa(html.replace("Gunnar Nu Hansens Plads 3", "Wrong street"), source), /slot timetable/u);
  assert.throws(() => parseOebroSpa(html.replace("<table>", "<table hidden>"), source), /slot timetable/u);
});

test("Nordic refresh publishes newer reviewed hours without replacing a newer live timetable", async () => {
  const reviewedSeed = await pilot("dk");
  reviewedSeed.facilities = reviewedSeed.facilities.filter(facility =>
    ["dk-alhede-hallernes-svoemmehal", "dk-hedenstedcentret"].includes(facility.id));
  const snapshot = structuredClone(reviewedSeed);
  const [alhede, hedensted] = snapshot.facilities.map(facility => facility.sections[0]);
  alhede.hours = [];
  alhede.exceptions = [];
  alhede.sources.hours.checkedAt = "";
  hedensted.sources.hours.checkedAt = "2026-12-09T10:00:00Z";
  hedensted.hours[0].week[0] = [{ start: 480, end: 540 }];
  const candidate = await refreshNordicCatalogue(snapshot, { reviewedSeed, now: new Date("2026-12-09T10:30:00Z") });
  assert.deepEqual(candidate.facilities[0].sections[0].hours, reviewedSeed.facilities[0].sections[0].hours);
  assert.deepEqual(candidate.facilities[0].sections[0].exceptions, reviewedSeed.facilities[0].sections[0].exceptions);
  assert.deepEqual(candidate.facilities[1].sections[0].hours, hedensted.hours);
});

test("Nordic refresh can publish approved additions from the seed", async () => {
  const reviewedSeed = await pilot("dk");
  const snapshot = structuredClone(reviewedSeed);
  const additions = snapshot.facilities.splice(-3);
  const offline = () => { throw new Error("Offline fixture"); };
  // Compare the seed edition at its own publication time. Later observations
  // are applied to a newly added venue on the same pass as the addition.
  const refresh = now => refreshNordicCatalogue(snapshot, { reviewedSeed, now,
    download: offline, fetchImpl: offline, report: () => {} });
  const candidate = await refresh(new Date(reviewedSeed.generatedAt));
  applyReviewedPhotos(additions);
  assert.deepEqual(candidate.facilities.slice(-3), additions);
  assert.doesNotThrow(() => validateMarketCatalogue("dk", candidate, true));

  const updated = await refresh(new Date("2026-12-30T12:00:00Z"));
  const arndal = updated.facilities.find(f => f.id === "dk-arndal-spa").sections[0];
  assert.equal(arndal.contact.email, "info@arndalspa.dk");
  assert.equal(arndal.contact.phone, "33 33 02 42");
  assert.equal(arndal.contact.emailSource, arndal.website);
  assert.equal(arndal.contact.phoneSource, arndal.website);
  assert.equal(arndal.sources.contact.checkedAt, "2026-12-30T04:22:02.975Z");
  assert.doesNotThrow(() => validateMarketCatalogue("dk", updated, true));

  snapshot.facilities[0].sections[0].id = "dk-changed-section";
  await assert.rejects(refreshNordicCatalogue(snapshot, { reviewedSeed }), /require a reseed/u);
});

test("market guides have unique canonicals and only published pages have hreflang and sitemap entries", async () => {
  const directory = await mkdtemp(join(tmpdir(), "swim-market-pages-"));
  const dist = pathToFileURL(directory + "/");
  const site = "https://swim.voltura.se";
  const locations = [];
  const template = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const catalogue = { facilities: [{ id: "swedish-fixture" }] };
  const ax = await pilot("ax");
  const is = await pilot("is");
  try {
    await publishMarketPages({ dist, template, base: "/", site, revision: "test", catalogue, locations, production: true,
      catalogues: [{ market: "ax", snapshot: ax, pilot: false }, { market: "is", snapshot: is, pilot: true }] });
    const read = path => readFile(new URL(path + "index.html", dist), "utf8");
    const chooser = await read("");
    assert.match(chooser, /property="og:title" content="Voltura Swim"/u);
    assert.match(chooser, /property="og:description" content="[^"]*across the Nordics/u);
    assert.match(chooser, /property="og:image:alt" content="[^"]*across the Nordics/u);
    assert.match(chooser, /name="twitter:image:alt" content="[^"]*across the Nordics/u);
    assert.match(chooser, /<h1>Choose a country or region<\/h1>/u);
    assert.match(chooser, /href="\/se\/"[^]*?class="coverage-count">1 listed pool</u);
    assert.match(chooser, new RegExp(`href="/ax/"[^]*?class="coverage-count">${ax.facilities.length} listed pools<`, "u"));
    assert(!chooser.includes('href="/is/"'));
    const en = "ax/municipalities/478/";
    const sv = "ax/sv/municipalities/478/";
    for (const path of [en, sv]) {
      const page = await read(path);
      assert(page.includes(`rel="canonical" href="${site}/${path}"`));
      assert(page.includes(`hreflang="en" href="${site}/${en}"`));
      assert(page.includes(`hreflang="sv" href="${site}/${sv}"`));
      assert(page.includes(`hreflang="x-default" href="${site}/${en}"`));
      assert(page.includes("Mariebad"));
      assert(locations.includes(`${site}/${path}`));
    }
    const preview = await read("is/municipalities/0000/");
    assert(preview.includes('name="robots" content="noindex"'));
    assert(!preview.includes('rel="alternate"'));
    const alandSpas = await read("ax/spas/");
    assert(alandSpas.includes("Day spas in the Åland Islands"));
    assert(alandSpas.includes("5 spas"));
    assert(alandSpas.includes("Havsviddens poolhus"));
    assert(alandSpas.includes("/ax/bad/brudhall/"));
    assert(alandSpas.includes("/ax/bad/eckero-camping-stugor/"));
    assert(alandSpas.includes("/ax/bad/grelsby-strand/"));
    assert((await read("ax/municipalities/318/")).includes("Brudhäll"));
    assert(!alandSpas.includes("/ax/spas/regions/"));
    assert(locations.includes(site + "/ax/spas/"));
    assert((await read("is/spas/regions/")).includes('name="robots" content="noindex"'));
    assert(locations.every(url => !url.startsWith(site + "/is/")));
    assert.equal(new Set(locations).size, locations.length);
    assert(chooser.includes('name="google-site-verification"'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test("Nordic venue initial markup includes only sourced visitor information", async t => {
  const directory = await mkdtemp(join(tmpdir(), "swim-nordic-venue-html-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const dist = pathToFileURL(directory + "/");
  const now = new Date("2026-12-12T23:30:00Z");
  const fi = await pilot("fi");
  const no = await pilot("no");
  fi.facilities = fi.facilities.filter(facility => facility.id === "fi-wintterin-uimahalli");
  no.facilities = no.facilities.filter(facility => facility.id === "no-tronderhallen");
  assert.equal(fi.facilities.length, 1);
  assert.equal(no.facilities.length, 1);
  const section = fi.facilities[0].sections[0];
  const [swim] = section.hours;
  section.exceptions.push({ from: "2026-12-14", to: "2026-12-14", kind: "swim", unconfirmed: true });
  section.hours.push({ ...swim, label: "Expired test edition", validTo: "2026-12-12" },
    { ...swim, label: "Stale undated timetable", validFrom: undefined, validTo: undefined });
  section.admission.push({ ...section.admission[0], title: "Older source", url: "https://example.test/older",
    checkedAt: "2026-12-01T10:00:00Z", prices: ["Not a current tariff: 99 EUR"] });
  await publishMarketPages({ dist, template: await readFile(new URL("../index.html", import.meta.url), "utf8"),
    base: "/", site: "https://swim.voltura.se", revision: "test", catalogue: { facilities: [] }, locations: [],
    production: true, now, catalogues: [{ market: "fi", snapshot: fi, pilot: false }, { market: "no", snapshot: no, pilot: false }] });
  const main = async path => (await readFile(new URL(path + "index.html", dist), "utf8")).match(/<main[^>]*>[^]*?<\/main>/u)[0];
  const venue = fi.facilities.find(item => item.id === "fi-wintterin-uimahalli");
  for (const [prefix, separator] of [["", " in "], ["fi/", " · "], ["sv/", " i "]]) {
    const page = await readFile(new URL("fi/" + prefix + "bad/wintterin-uimahalli/index.html", dist), "utf8");
    const title = venue.name + separator + venue.municipality + " · Voltura Swim";
    assert.ok(page.includes("<title>" + title + "</title>"));
    assert.ok(page.includes('property="og:title" content="' + title + '"'));
    assert.ok(page.includes("<h1>" + venue.name + "</h1>"));
  }
  const wintterin = await main("fi/bad/wintterin-uimahalli/");
  assert.ok(wintterin.includes(section.visit.notes[0]));
  assert.match(wintterin, /href="tel:\+358504205203"/u);
  assert.ok(wintterin.includes('href="mailto:' + section.contact.email + '"'));
  assert.match(wintterin, /maps[.]google|www[.]google[.]com\/maps\/dir/u);
  const city = await main(`fi/municipalities/${fi.facilities[0].municipalityCode}/`);
  assert.match(city, /Wintterin uimahalli.*Indoor/u);
  assert.match(city, /href="\/fi\/regions\/\d+\/"/u);
  assert.match(wintterin, /datetime="2026-12-13"[^]*?12:00–17:00/u);
  assert.doesNotMatch(wintterin, /datetime="2026-12-12"|datetime="2026-12-14"|Expired test edition|Stale undated timetable/u);
  assert.match(wintterin, /Aikuiset 7,00 €/u);
  assert.match(wintterin, /Last checked Dec 12, 2026/u);
  assert.match(wintterin, /href="https:\/\/example\.test\/older"/u);
  assert.doesNotMatch(wintterin, /Not a current tariff/u);
  const finnish = await main("fi/fi/bad/wintterin-uimahalli/");
  assert.match(finnish, /Aikuiset 7,00 €/u);
  assert.doesNotMatch(finnish, /Last checked/u);
  const tronderhallen = await main("no/bad/tronderhallen/");
  assert.match(tronderhallen, /Voksen fra 18 år 170 NOK/u);
  assert.doesNotMatch(tronderhallen, /<table>|Booking required/u);
});

test("Nordic static hours retain basin scope and reject disagreeing equal-specificity overrides", async () => {
  const dk = await pilot("dk");
  const section = id => dk.facilities.find(venue => venue.id === id).sections[0];
  const options = { locale: "da", market: "dk", now: new Date("2026-12-20T23:30:00Z") };
  const aqua = structuredClone(section("dk-aqua-forum"));
  assert.match(staticNordicHours(aqua, options), /<h4>[^<]*Aqua Forum · Motionsbassin<\/h4>/u);
  const known = aqua.exceptions.find(rule => rule.label === "Aqua Forum" && rule.from === "2026-12-21");
  aqua.exceptions.push({ ...known, intervals: [{ start: 600, end: 660 }] });
  const exercise = staticNordicHours(aqua, options).match(/Aqua Forum · Motionsbassin<\/h4>[^]*?<\/table>/u)[0];
  assert.doesNotMatch(exercise, /datetime="2026-12-21"|10:00–11:00/u);
  assert.match(exercise, /datetime="2026-12-22"/u);

  const bjerringbro = structuredClone(section("dk-bjerringbro-svoemmehal"));
  // Reverse source order to ensure a broad public period never re-opens the
  // separately closed 15+ programme.
  bjerringbro.exceptions.reverse();
  const rendered = staticNordicHours(bjerringbro, { ...options, locale: "en" });
  const quiet = rendered.match(/Stillesvømning \(\+15 år\)<\/h4>[^]*?<\/table>/u)[0];
  assert.match(quiet, /datetime="2026-12-22"[^<]*>[^<]*<\/time><\/th><td>Closed<\/td>/u);
  const publicSwim = rendered.match(/Offentlig svømning<\/h4>[^]*?<\/table>/u)[0];
  assert.match(publicSwim, /datetime="2026-12-22"[^<]*>[^<]*<\/time><\/th><td>06:00–11:45<\/td>/u);
});
test("Espoo distinguishes the ticket gate, pool exit and unconfirmed holiday dates", () => {
  const html = `<main><p>Kassan aukioloajat:<br>– ma-pe 7.00-20.00<br>– la-su 9.00-19.00<br>
    Jouluaatto: 24.12.2026 - 6.00-11.00<br>Joulupäivä: 25.12.2026 suljettu</p>
    <p>Uintiaika päättyy 40 minuuttia kassan sulkemisen jälkeen.</p></main>`;
  const source = { url: "https://example.test/leppavaaran-uimahalli", checkedAt: "2026-12-08T17:00:00Z" };
  const { hours: [swim, entry], exceptions } = parseFinnishCityPool(html, source, "fi-leppavaaran-uimahalli");
  const section = { exceptions, holidays: [] };
  assert.deepEqual(hoursFor(section, swim, "2026-12-07"), [{ start: 420, end: 1240 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), [{ start: 360, end: 700 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-24"), [{ start: 360, end: 660 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-25"), []);
  assert.equal(hoursFor(section, swim, "2027-01-01"), null);
});

test("Oulu applies dated Christmas hours and keeps checks unchanged when a required page goes blank", async () => {
  const html = `<div><h3>Aukioloajat:</h3><table>
    ${["ma", "ti", "ke", "to", "pe", "la", "su"].map(day =>
      `<tr><td>${day}</td><td>klo 6.15 - 22.00</td><td>${day === "su" ? "suljettu" : ""}</td></tr>`).join("")}</table>
    <p>ti-pe 22. - 25.12.2026 suljettu<br>la 26.12. ja su 27.12. avoinna klo 8.00 - 15.15<br>
    to 31.12.2026 avoinna klo 6.15 - 15.00<br>pe 1.1.2027 suljettu</p>
    <p>Palvelupiste suljetaan ja sisäänpääsy päättyy tuntia ennen hallin sulkeutumista. Uinti- ja kuntoiluaika päättyy 30 minuuttia ennen hallin sulkemista.</p></div>`;
  const source = { url: "https://example.test/oulu", checkedAt: "2026-12-08T17:00:00Z" };
  const { hours: [swim, entry], exceptions } = parseOuluPool(html, source);
  const section = { exceptions, holidays: [] };
  assert.deepEqual(hoursFor(section, swim, "2026-12-07"), [{ start: 375, end: 1290 }]);
  assert.equal(hoursFor(section, swim, "2026-12-13"), null);
  assert.deepEqual(hoursFor(section, swim, "2026-12-22"), []);
  assert.deepEqual(hoursFor(section, swim, "2026-12-27"), [{ start: 480, end: 885 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-27"), [{ start: 480, end: 855 }]);
  assert.equal(hoursFor(section, swim, "2027-01-06"), null);
  const directory = `<div class="service-hours-item"><div>lauantai-sunnuntai 6.15–22.00</div></div>
    <div class="service-hours-item"><span class="service-hours-item-title"><span>6.1.2027</span>
    <span>loppiainen</span></span><div>7.00–15.30</div></div>`;
  const verified = parseOuluPool(html, source, directory);
  const verifiedSection = { exceptions: verified.exceptions, holidays: [] };
  assert.deepEqual(hoursFor(verifiedSection, swim, "2026-12-13"), [{ start: 375, end: 1290 }]);
  assert.deepEqual(hoursFor(verifiedSection, entry, "2027-01-06"), [{ start: 420, end: 870 }]);
  const snapshot = await pilot("fi");
  snapshot.facilities = snapshot.facilities.filter(({ id }) => id === "fi-linnanmaan-uimahalli");
  const secondary = ouluDirectoryUrl(snapshot.facilities[0].id);
  const known = await refreshNordicCatalogue(snapshot, { now: new Date("2026-12-09T18:00:00Z"),
    download: async url => url === secondary ? directory : html });
  const [knownSection] = known.facilities[0].sections;
  assert.deepEqual(hoursFor(knownSection, knownSection.hours[0], "2027-01-06"), [{ start: 420, end: 900 }]);
  assert.equal(knownSection.sources.hours.checkedAt, "2026-12-09T18:00:00.000Z");
  const reports = [];
  const missing = await refreshNordicCatalogue(known, { now: new Date("2026-12-10T18:00:00Z"),
    download: async url => url === secondary ? "" : html, report: message => reports.push(message) });
  assert.equal(missing.generatedAt, known.generatedAt);
  assert.deepEqual(missing.facilities, known.facilities);
  assert.ok(reports.some(message => /Missing required official source page/u.test(message)),
    "blank required page is reported alongside any filter-source failure");

});

test("Hafnarfjörður reads each pool's holiday table independently of its regular week", () => {
  const html = `<main><ul>${[["Mánudaga - föstudaga", "06:30 – 21:00"], ["Laugardag - sunnudag", "Lokað"]]
    .map(([days, time]) => `<li><span class="days">${days}</span><span class="time">${time}</span></li>`).join("")}</ul>
    <table><tr><th>Frídagar</th><th>Opnunartímar</th></tr>
    ${["Þorláksmessa", "Aðfangadagur jóla", "Jóladagur", "Annar í jólum", "Gamlársdagur", "Nýársdagur"]
    .map((day, i) => `<tr><td>${day}</td><td>${i % 3 === 2 ? "Lokað" : "06:30–11.00"}</td></tr>`).join("")}</table></main>`;
  const source = { url: "https://example.test/pool", checkedAt: "2026-12-08T17:00:00Z" };
  const { hours: [swim], exceptions } = parseHafnarfjordurPool(html, source, "is-sundholl-hafnarfjardar");
  const section = { exceptions, holidays: [] };
  assert.deepEqual(hoursFor(section, swim, "2026-12-07"), [{ start: 390, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-19"), []);
  assert.deepEqual(hoursFor(section, swim, "2026-12-26"), [{ start: 390, end: 660 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-25"), []);
  assert.throws(() => parseHafnarfjordurPool(html.replace("Jóladagur", "Páskadagur"), source, "is-sundholl-hafnarfjardar"),
    /Missing Hafnarfjörður holiday/);
});

test("Reykjavík matches independent holiday columns and refuses missing holiday evidence", () => {
  const columns = ["Árbæjarl.", "Breiðholtsl.", "Dalslaug", "Grafarvogsl.", "Klébergslaug", "Laugardalsl.", "Sundhöll", "Vesturbæjarl."];
  const row = cells => "<tr>" + cells.map(cell => `<td>${cell}</td>`).join("") + "</tr>";
  const html = `<div role="main"><h2>Afgreiðslutímar á almennum frídögum 2026</h2>
    <table>${row(["", ...columns])}
    ${["Mán.", "Þri.", "Mið.", "Fim.", "Fös.", "Lau.", "Sun."].map(d => row([d, ...columns.map(() => "06:30–22:00")])).join("")}</table>
    <table>${row(["Frídagur", ...columns.slice().reverse()])}
    ${["23. desember", "24. desember", "25. desember", "26. desember", "31. desember", "1. janúar"].map(d =>
      row([d + " - frídagur 2027", ...columns.map((_, i) => i === 1 ? "Lokað" : "08:00–13:00")])).join("")}</table></div>`;
  const source = { url: reykjavikHoursUrl, checkedAt: "2026-12-08T17:00:00Z" };
  const { hours, exceptions } = parseReykjavikPool(html, source, "is-sundholl-reykjavikur");
  assert.deepEqual(hoursFor({ exceptions, holidays: [] }, hours[0], "2026-12-07"), [{ start: 390, end: 1320 }]);
  assert.deepEqual(hoursFor({ exceptions, holidays: [] }, hours[0], "2026-12-25"), []);
  assert.throws(() => parseReykjavikPool(html.replace("25. desember", "27. desember"), source, "is-sundholl-reykjavikur"),
    /Missing exact Reykjavík holiday/);
});

test("Kópavogur marks Christmas Day unconfirmed when the pool's table omits it", () => {
  const html = `<main><p>Vetrartími (1. október til 30. apríl)<br>Mánudaga til föstudaga kl. 06:30 til 22:00<br>
    Laugar- og sunnudaga kl. 08:00 til 18:00</p><table><tr><th>Dagsetning</th><th>Opnunartími</th></tr>
    ${["Þorláksmessa","Aðfangadagur","Annar í jólum","Gamlársdagur","Nýársdagur"].map(n => `<tr><td>${n}</td><td>08:00–12:00</td></tr>`).join("")}
    </table></main>`;
  const { hours, exceptions } = parseKopavogurPool(html, { url: "https://example.test", checkedAt: "2026-12-08T17:00:00Z" });
  assert.deepEqual(hoursFor({ exceptions, holidays: [] }, hours[0], "2026-12-07"), [{ start: 390, end: 1320 }]);
  assert.equal(hoursFor({ exceptions, holidays: [] }, hours[0], "2026-12-25"), null);
});

test("Bergen publishes separate Ortun hours and keeps the previous check when a venue disappears", async () => {
  const now = new Date("2026-12-08T17:00:00Z");
  const source = { url: bergenHoursUrl, checkedAt: now.toISOString() };
  const html = `<div class="accordion__item"><h2>Ortun svømmehall</h2>
    <p>Treningsbasseng - temperatur: 27 grader</p>
    <p>Onsdag: Klokken 18.00–21.30<br>Lørdag: Klokken 09.00–14.30<br>Søndag: Klokken 10.00–14.30</p>
    <p>Opplæringsbasseng - temperatur: over 30 grader</p>
    <p>Mandag: Klokken 14.30–17.30<br>Lørdag: Klokken 09.00–14.30<br>Søndag: Klokken 10.00–14.30</p></div>`;
  const { hours } = parseBergenPool(html, source, "no-ortun");
  assert.deepEqual(hoursFor({ exceptions: [], holidays: [] }, hours[0], "2026-12-07"), []);
  assert.deepEqual(hoursFor({ exceptions: [], holidays: [] }, hours[1], "2026-12-07"), [{ start: 870, end: 1050 }]);
  assert.equal(hours[0].poolLength, 25);
  assert.deepEqual(hours[0].week[0], []);
  assert.deepEqual(hours[1].week[0], [{ start: 870, end: 1050 }]);
  const snapshot = await pilot("no");
  const facility = snapshot.facilities.find(item => item.id === "no-ortun");
  applyReviewedPhotos([facility]);
  const messages = [];
  const result = await refreshNordicCatalogue({ ...snapshot, facilities: [facility] }, {
    now, download: async () => "<h2>Another pool</h2>", report: message => messages.push(message),
  });
  assert.deepEqual(result.facilities[0], facility);
  assert.match(messages[0], /Ortun.*Missing named Bergen pool/);
});

test("Stavanger distinguishes pool exit and last admission and rejects a stale calendar", () => {
  const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
  const rows = days.map((day, i) => `<dt>${day}</dt>${i
    ? '<dd class="openinghours__hours--closed">Stengt</dd>' : '<dd>16.00 – 21.00</dd>'}`).join("");
  const html = `<main><div class="openinghours"><h2>Åpningstider</h2>
    ${[50, 51, 52].map((week, i) => `<dl id="openinghours-week-${week}" class="openinghours__list ${i ? "" : "active"}">${rows}</dl>`).join("")}
    <p class="openinghours__after">Billettsalget stenger en time før stengetid!</p>
    <p>Alle må ut 30 minutter før hallen stenger.</p></div></main>`;
  const source = { url: "https://example.test/hetlandshallen", checkedAt: "2026-12-07T17:00:00Z" };
  const [swim, entry] = parseStavangerPool(html, source);
  assert.deepEqual(swim.week[0], [{ start: 960, end: 1230 }]);
  assert.deepEqual(entry.week[0], [{ start: 960, end: 1200 }]);
  assert.throws(() => parseStavangerPool(html, { ...source, checkedAt: "2026-12-14T17:00:00Z" }), /out of date/);
});

test("Aarhus preserves the adult-only switch and applies exact holiday closures", () => {
  const html = `<main><p>Billetsalget lukker 45 min. før lukketid. Vi kalder dig op af bassinerne 20 min.</p>
    <h3>Åbningstider</h3><p>Mandag kl. 06.00-12.00<br>Tirsdag LUKKET<br>Onsdag kl. 06.00-12.00 + 15.00-18.00<br>
    Torsdag kl. 15.00-18.00<br>Fredag kl. 06.00-12.00 + 15.00-18.00<br>
    Lørdag kl. 10.00-15.00 + voksensvømning 15-18<br>Søndag kl. 10.00-15.00</p>
    <h3>Juleåbningstider</h3><ul><li>21.-23. december kl. 10.00-15.00</li><li>24., 25. og 26. december LUKKET</li>
    <li>27.-30. december kl. 10.00-15.00</li><li>31. december LUKKET</li><li>1. januar LUKKET</li></ul></main>`;
  const source = { url: "https://example.test/gellerupbadet", checkedAt: "2026-12-08T17:00:00Z" };
  const { hours, exceptions } = parseAarhusPool(html, source, "dk-gellerupbadet");
  assert.deepEqual(hoursFor({ exceptions, holidays: [] }, hours[0], "2026-12-07"), [{ start: 360, end: 700 }]);
  assert.deepEqual(hours[1].week[5], [{ start: 600, end: 900 }, {
    start: 900, end: 1035, restricted: true, note: "Voksensvømning",
  }]);
  assert.deepEqual(hoursFor({ exceptions, holidays: [] }, hours[0], "2026-12-24"), []);
});

test("Denmark includes fallback-verified venues and preserves access and image safeguards", async () => {
  const snapshot = await pilot("dk");
  const section = id => snapshot.facilities.find(facility => facility.id === id).sections[0];
  const vorbasse = section("dk-vorbasse-svoemmehal");
  assert.equal(vorbasse.website, "https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal.html");
  assert.equal(section("dk-islevbadet").memberSwimming, true);
  assert.equal(section("dk-jyllinge-svoemmehal").closure.ongoing, true);
  assert.doesNotThrow(() => validateMarketCatalogue("dk", snapshot));
  vorbasse.photos = [{ url: "http://example.test/venue.jpg", source: vorbasse.website, caption: "Pool" }];
  assert.throws(() => validateMarketCatalogue("dk", snapshot), /Invalid Swim catalogue/u);
  vorbasse.photos[0].url = "https://example.test/venue.jpg";
  vorbasse.photos[0].preview = "http://example.test/thumbnail.jpg";
  assert.throws(() => validateMarketCatalogue("dk", snapshot), /Invalid Swim catalogue/u);
});

test("Copenhagen swim hours preserve split shifts and distinguish Tingbjerg's public weekends", () => {
  const copenhagen = "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/";
  const source = { url: copenhagen + "tingbjerg", checkedAt: "2026-12-06T23:10:00Z" };
  const page = (rows) => `<main><table><tr><th></th><th>Åbningstider</th></tr>${rows}</table></main>`;
  const weekend = "<tr><td>Lørdag - Søndag</td><td>12:00 - 16:00</td></tr>";
  const [hours] = parseCopenhagenPool(page(weekend), source);
  assert.equal(hours.validFrom, "2026-12-07");
  assert.equal(hours.validTo, "2026-12-13");
  assert.deepEqual(hours.week[4], []);
  assert.deepEqual(hours.week[6], [{ start: 720, end: 960 }]);
  const solstice = { ...source, url: copenhagen + "bellahoej-svoemmestadion" };
  assert.throws(() => parseCopenhagenPool(page(weekend), solstice), /Incomplete/u);
  const weekdays = "<tr><td>Mandag - Fredag</td><td>06:00 - 09:00<br>13:00 - 15:30</td></tr>";
  assert.deepEqual(parseCopenhagenPool(page(weekdays + weekend), solstice)[0].week[0],
    [{ start: 360, end: 540 }, { start: 780, end: 930 }]);
});

test("Copenhagen midweek refresh retains Emdrup Bad's published Monday hours", () => {
  const source = {
    url: "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/emdrup-bad",
    checkedAt: "2026-12-07T23:15:00Z",
  };
  const rows = [
    ["Mandag", "06:00 - 16:00"], ["Tirsdag", "10:00 - 16:00"],
    ["Onsdag - Torsdag", "06:00 - 16:00"], ["Fredag", "07:00 - 16:00"],
    ["Lørdag - Søndag", "09:00 - 15:00"],
  ].map(([day, hours]) => `<tr><td>${day}</td><td>${hours}</td></tr>`).join("");
  const [hours] = parseCopenhagenPool(`<main><table><tr><th></th><th>Åbningstider</th></tr>${rows}</table></main>`, source);
  const section = { exceptions: [], holidays: [] };
  assert.equal(hours.validFrom, "2026-12-07");
  assert.equal(hours.validTo, "2026-12-13");
  assert.deepEqual(hoursFor(section, hours, "2026-12-07"), [{ start: 360, end: 960 }]);
  assert.equal(hoursFor(section, hours, "2026-12-14"), null);
});

test("Odense swim calendars preserve closures and date each visible week across the year boundary", () => {
  const days = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
  const panel = (dates, active = "") => `<div class="item ${active}"><ul class="opening-hours">${dates.map((day, index) =>
    `<li class="open-hours-day">${days[index]} <small>(${day})</small><span class="pull-right">${index ? "06:30 - 19:30" : "Lukket"}</span></li>`).join("")}</ul></div>`;
  const weeks = panel(["28/12", "29/12", "30/12", "31/12", "01/01", "02/01", "03/01"], "active") +
    panel(["04/01", "05/01", "06/01", "07/01", "08/01", "09/01", "10/01"]);
  const html = `<div id="openinghour"><div id="week-carousel"><div class="carousel-inner">${weeks}</div></div></div>`;
  const source = { url: "https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-bolbro", checkedAt: "2026-12-31T12:00:00Z" };
  const [first, second] = parseOdensePool(html, source);
  assert.equal(first.validFrom, "2026-12-28");
  assert.equal(first.validTo, "2027-01-03");
  assert.equal(second.validFrom, "2027-01-04");
  assert.deepEqual(first.week[0], []);
  assert.deepEqual(first.week[1], [{ start: 390, end: 1170 }]);
  assert.throws(() => parseOdensePool(html.replace("01/01", "02/01"), source), /Unexpected date/u);
});

test("market routes preserve Swedish paths and keep language inside each route", () => {
  assert.deepEqual(marketRoute("/sv/bad/eriksdalsbadet/"), { market: "se", explicit: false, path: "sv/bad/eriksdalsbadet/" });
  assert.deepEqual(marketRoute("/ax/sv/bad/mariebad/"), { market: "ax", explicit: true, path: "sv/bad/mariebad/" });
  assert.equal(marketLanguage("sv/bad/yrjonkatu/", "fi"), "sv");
  assert.equal(marketLanguage("map/", "is"), undefined);
});

test("official municipality codes have unique parents and Åland stands apart from mainland Finland", () => {
  for (const [market, count] of [["no", 357], ["ax", 16], ["fi", 292], ["dk", 98], ["is", 61]]) {
    const { regions, municipalities } = geographyForMarket(market);
    const parents = new Set(regions.map(([code]) => code));
    assert.equal(new Set(municipalities.map(([code]) => code)).size, count);
    assert.ok(municipalities.every(([, , code]) => parents.has(code)), market);
  }
  assert.ok(geographyForMarket("ax").municipalities.some(([code, name]) => code === "478" && name === "Mariehamn"));
  assert.ok(!geographyForMarket("fi").municipalities.some(([code]) => code === "478"));
  assert.equal(geographyForMarket("dk", new Date("2026-12-31T22:59Z")).municipalities.find(([code]) => code === "101")[2], "084");
  assert.equal(geographyForMarket("dk", new Date("2026-12-31T23:00Z")).municipalities.find(([code]) => code === "101")[2], "086");
});

test("country suggestions allow coastal fixes and decline ambiguous borders and offshore fixes", async () => {
  for (const [market, latitude, longitude] of [["ax", 60.1087, 19.9444], ["se", 59.33, 18.06], ["no", 59.91, 10.75],
    ["fi", 60.17, 24.94], ["dk", 55.68, 12.57], ["is", 64.15, -21.94]]) {
    assert.equal(await suggestMarket({ latitude, longitude, accuracy: 10 }), market);
  }
  assert.equal(await suggestMarket({ latitude: 59.1, longitude: 20.0, accuracy: 10 }), undefined);
  assert.equal(suggestMarket({ latitude: 59.3293, longitude: 18.0686, accuracy: 50_000 }), "se");
  assert.equal(suggestMarket({ latitude: 60.1087, longitude: 19.9444, accuracy: 12_000 }), "ax");
  assert.equal(suggestMarket({ latitude: 59.3293, longitude: 18.0686, accuracy: 1_000_000 }), undefined);
  assert.equal(await suggestMarket({ latitude: 65.84, longitude: 24.14, accuracy: 3000 }), undefined);
});

test("unreviewed pilots cannot be published, and failed refreshes keep original timestamps", async () => {
  const snapshot = await pilot("ax");
  assert.throws(() => validateMarketCatalogue("no", snapshot), /Invalid Swim catalogue/u);
  const unreviewed = { ...snapshot, coverage: snapshot.coverage.filter(entry => entry.municipalityCode !== "478") };
  assert.throws(() => validateMarketCatalogue("ax", unreviewed, true), /coverage review/u);
  const reported = [];
  const result = await refreshNordicCatalogue(snapshot, { download: () => { throw new Error("HTTP 503"); }, report: message => reported.push(message) });
  assert.deepEqual(result, snapshot);
  assert.match(reported.join("\n"), /Mariebad.*mariehamn\.ax.*HTTP 503/u);
  assert.match(reported.join("\n"), /Mariebad.*filters.*motion\.ax.*HTTP 503/u);
});

test("the national launch review covers the recorded inventory and permits timetable refreshes", async () => {
  for (const market of ["ax", "dk", "fi", "is", "no"]) {
    const snapshot = await pilot(market);
    validateMarketCatalogue(market, snapshot, true);
  }
  const snapshot = await pilot("no");
  snapshot.generatedAt = "2026-12-09T08:00:00.000Z";
  snapshot.facilities.reverse();
  const facility = snapshot.facilities.find(entry => entry.id === "no-badeparken-i-langesund");
  facility.sections[0].sources.hours.checkedAt = snapshot.generatedAt;
  validateMarketCatalogue("no", snapshot, true);

  const section = facility.sections[0];
  const checkedAt = section.sources.facts.checkedAt;
  section.sources.facts.checkedAt = "";
  assert.throws(() => validateMarketCatalogue("no", snapshot, true), /Missing dated source/u);
  section.sources.facts.checkedAt = checkedAt;

  facility.municipalityCode = "0301";
  validateMarketCatalogue("no", snapshot);
  assert.throws(() => validateMarketCatalogue("no", snapshot, true), /national review/u);
});

test("Mariebad separates last admission, timed exceptions and advance-ticket sessions", () => {
  const days = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
  const regular = `<main><h1>Badhuset Mariebad</h1>
    <p>Kassan stänger 1 timme före Mariebad stänger, och bassängerna 30 minuter innan stängning.
    För morgonsimningen kl. 6.30-8.30 krävs förköpta biljetter.</p>
    ${days.map((day, i) => `<div class="office-hours__item"><span class="office-hours__item-label">${day}:</span>
      <span class="office-hours__item-slots">${i === 2 ? "06:30-08:30, " : ""}10:00-21:00</span></div>`).join("")}</main>`;
  const holidays = `<main><h1>Avvikande öppettider för Mariebad</h1><table><tbody>
    ${[20, 21, 22, 23, 24, 25].map(day => `<tr><td>${day}.12.26</td><td>Helgtid</td><td>${day === 24 ? "Stängt" : "10.00-18.00"}</td></tr>`).join("")}
    </tbody></table></main>`;
  const result = parseMariebad(regular, holidays, "2026-12-07T08:00:00Z");
  assert.deepEqual(result.hours[0].week[0], [{ start: 600, end: 1230 }]);
  assert.deepEqual(result.hours[1].week[0], [{ start: 600, end: 1200 }]);
  assert.equal(result.hours[0].week[2][0].restricted, true);
  assert.deepEqual(result.exceptions.find(item => item.kind === "swim" && item.from === "2026-12-24").intervals, []);
});

test("Oslo public swim windows end after ticket sales and expire at the end of each published week", async () => {
  const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
  const html = `<main><section><h2 class="io-openinghours__title">Åpningstid—billettsalg</h2>
    ${["07.12.2026–13.12.2026", "14.12.2026–20.12.2026", "21.12.2026–27.12.2026"].map(range => `<div role="tabpanel">
      <div class="io-openinghours__datespan">${range}</div>
      ${days.map(day => `<div class="io-openinghours__day"><span class="io-openinghours__day_title">${day}</span>
        ${day === "Søndag" ? "Stengt" : '<time data-ods-dat-from="2026-12-07T07:30:00Z" data-ods-dat-to="2026-12-07T18:30:00Z"></time>'}
        </div>`).join("")}</div>`).join("")}
    <p>Bassenget stenger 30 minutter etter billettsalget.</p></section></main>`;
  const hours = parseOsloPool(html, { url: "https://example.test/", checkedAt: "2026-12-07T08:00:00Z" });
  assert.equal(hours.length, 6);
  assert.equal(hours[1].validTo, "2026-12-13");
  assert.deepEqual(hours[0].week[0], [{ start: 510, end: 1170 }]);
  assert.deepEqual(hours[1].week[0], [{ start: 510, end: 1200 }]);
  assert.deepEqual(hours[1].week[6], []);
  const undifferentiated = html.replace("Åpningstid—billettsalg", "Åpningstid");
  assert.throws(() => parseOsloPool(undifferentiated, hours[0].source), /missing ticket and swim closing terms/);
  const closed = parseOsloPool(undifferentiated.replace(/<time [^>]+><\/time>/gu, "Stengt"), hours[0].source);
  assert.deepEqual(closed.map(group => [group.kind, group.validTo]), [
    ["swim", "2026-12-13"], ["swim", "2026-12-20"], ["swim", "2026-12-27"],
  ]);
  assert.deepEqual(closed[0].week, Array.from({ length: 7 }, () => []));
  const seed = await pilot("no");
  const frogner = seed.facilities.find(item => item.id === "no-frognerbadet");
  const now = new Date(hours[0].source.checkedAt);
  const [section] = frogner.sections;
  section.hours = closed;
  section.sources.hours = hours[0].source;
  assert.equal(availability(frogner, now, true).kind, "closed");
  assert.equal(availability(frogner, new Date("2026-12-07T12:00:00Z"), true).kind, "unconfirmed");
});


test("the Åland audit covers each municipality and preserves access scope", async () => {
  const snapshot = await pilot("ax");
  assert.deepEqual(snapshot.coverage.map(({ municipalityCode }) => municipalityCode).sort(),
    geographyForMarket("ax").municipalities.map(([code]) => code).sort());
  assert.equal(snapshot.coverage.find(({ municipalityCode }) => municipalityCode === "043").status, "coverage verified");
  assert.equal(snapshot.coverage.find(({ municipalityCode }) => municipalityCode === "318").status, "coverage verified");
  assert.equal(snapshot.coverage.find(({ municipalityCode }) => municipalityCode === "478").status, "coverage verified");
  validateMarketCatalogue("ax", snapshot, true);
  for (const id of [
    "folkhalsans-allaktivitetshus", "havsvidden-poolhus", "hotell-adlon", "hotell-savoy",
    "karingsund-resort", "brudhall", "eckero-camping-stugor", "grelsby-strand",
  ]) {
    const section = snapshot.facilities.find(facility => facility.id === "ax-" + id).sections[0];
    assert.equal(section.reservationOnly, true);
    if (id === "havsvidden-poolhus") {
      assert.deepEqual(section.hours.map(({ kind }) => kind), ["entry"]);
      assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-11"), [{ start: 900, end: 1200 }]);
    } else {
      assert.deepEqual(section.hours, []);
    }
    assert.ok(section.booking.length > 0);
  }
  assert.ok(snapshot.facilities.every(facility => facility.sections.some(section => section.location)));
});

test("Godby's lap-swim hours use holiday exceptions and decline an unverified summer edition", () => {
  const html = `<h2>MÅNDAG, ONSDAG, TORSDAG 9.00 – 21.00</h2>
    <h2>TISDAG, FREDAG 6.00 – 21.00</h2><h2>LÖRDAG, SÖNDAG 10.00 – 15.30</h2>`;
  const notices = `<div><h1>Avvikande öppettider</h1>
    <p>SIMHALLEN &amp; KASSAN stänger alltid 30 minuter före anläggningen</p>
    <p>ÖPPETTIDER VINTERTID (1.9 – 24.5) Vardagar 09:00 – 21:30 Helg 10:00 – 16:00</p>
    <p>Långfredagen STÄNGT Påskafton 10.00-16.00 Påskdagen 10.00-16.00 Annandag påsk 10.00-16.00
    Valborgsmässoafton 09.00-17.00 Första maj STÄNGT Kristi himmelsfärd 10.00-16.00</p>
    <p>JUL/NYÅR</p><p>23/12 09:00 – 16:00 24/12 – 27/12 STÄNGT 31/12 – 1/1 STÄNGT 6/1 10:00 – 16:00</p></div>`;
  const result = parseGodby(html, notices, "2026-12-07T08:00:00Z");
  const [hours] = result.hours;
  assert.deepEqual(hoursFor(result, hours, "2026-12-08"), [{ start: 360, end: 1260 }]);
  assert.deepEqual(hoursFor(result, hours, "2026-12-23"), [{ start: 540, end: 930 }]);
  assert.deepEqual(hoursFor(result, hours, "2026-12-27"), []);
  assert.deepEqual(hoursFor(result, hours, "2027-03-26"), []);
  assert.equal(hoursFor(result, hours, "2027-05-25"), null);
  assert.throws(() => parseGodby(html, notices, "2027-05-25T08:00:00Z"), /summer opening hours/u);
});

// --- Norwegian wiring (prepare-nordic-catalogue.mjs + norwegianPools) ------
// Fixtures below are the real raw-HTML shapes from
// tests/norwegian-municipal-pool-hours.test.mjs (validated against live
// pages 2026-12-08/09), trimmed to the blocks the parsers read.
const norwegianTromsoHtml = await readFile(new URL("./fixtures/tromso-christmas-ordinary.html", import.meta.url), "utf8");
const norwegianTromsoHolidayHtml = await readFile(new URL("./fixtures/tromso-christmas-christmas.html", import.meta.url), "utf8");
const norwegianMoldeHtml = `<main><h1>Åpningstider Moldebadet</h1>
<section><h3><strong>Ordinære åpningstider:</strong></h3>
<p><strong>Mandag:</strong> kl. 14.00–20.00<br><strong>Tirsdag–fredag:</strong> kl. 11.00–20.00<br><strong>Lørdag–søndag:</strong> kl. 11.00–17.00</p></section>
<section><h2>Ferie og røde dager</h2>
<p>Morgensvømming hver tirsdag og torsdag kl. 06.30 - 09.00 (ingen svømming i skoleferier).</p></section></main>`;
const norwegianKippermoenHtml = `<main><h1>Våre åpningstider i julen</h1>
<h2>Åpningstider Kippermoen idrettssenter:</h2>
<ul>
<li>23. desember: 10:00 – 16:00 (Basseng 11:00 – 15:00)</li>
<li>Julaften: Stengt</li>
<li>25. og 26. desember: Stengt</li>
<li>Søndag 27. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Mandag 28. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Tirsdag 29. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Onsdag 30. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)</li>
<li>Nyttårsaften: Stengt</li>
<li>1. januar: Stengt</li>
<li>2. januar: Vanlige åpningstider</li>
<li>3. januar: Vanlige åpningstider</li>
<li>4. januar: Stengt for planleggingsdager</li>
<li>5. januar: Stengt for planleggingsdager</li>
</ul></main>`;
const norwegianAskerHtml = `<main><h1>Avvikende åpningstider Askerbadene</h1>
<h2>Skolens juleferie, uke 52-53</h2>
<h3>Risenga svømmehall</h3>
<ul>
<li>21. des kl. 09:00-17:30</li>
<li>22. des kl. 09:00-17:30</li>
<li>23. des kl. 09:00-17:30 (Lille julaften)</li>
<li>24. des Stengt (Julaften)</li>
<li>25. des Stengt (1. juledag)</li>
<li>26. des kl. 09:00-17:30 (2. juledag)</li>
<li>27. des kl. 09:00-17:30</li>
<li>28. des kl. 09:00-17:30</li>
<li>29. des kl. 09:00-17:30</li>
<li>30. des kl. 09:00-17:30</li>
<li>31. des kl. 09:00-15:30 (Nyttårsaften)</li>
<li>01. jan Stengt (1. nyttårsdag)</li>
</ul>
<h3>Holmen svømmehall</h3>
<ul>
<li>21. des kl. 06:00-20:45</li>
<li>22. des kl. 06:00-20:45</li>
<li>23. des kl. 06:00-17:45 (Lille julaften)</li>
<li>24. des Stengt (Julaften)</li>
<li>25. des Stengt (1. juledag)</li>
<li>26. des Stengt (2. juledag)</li>
<li>27. des kl. 09:00-17:45</li>
<li>28. des kl. 09:00-17:45</li>
<li>29. des kl. 09:00-17:45</li>
<li>30. des kl. 09:00-17:45</li>
<li>31. des kl. 09:00-15:45 (Nyttårsaften)</li>
<li>01. jan Stengt (1. nyttårsdag)</li>
</ul></main>`;

// Minimal fetch stub for fetchNordicSource: pages maps URL -> HTML; any
// other URL throws a plain (non-transient) fetch error, so no retries.
const norwegianFetch = pages => async url => {
  if (!Object.hasOwn(pages, url)) throw new Error(`fetch failed for ${url}`);
  return { ok: true, status: 200, headers: { get: () => null }, text: async () => pages[url] };
};
const norwegianPages = {
  "https://www.moldebadet.no/bassengene-vare/velvarebassenget/": "<title>Velværebassenget - Moldebadet</title><p>Velværebassenget er laget for ro, avslapning og velvære.</p>",
  "https://www.moldebadet.no/bassengene-vare/boblebadet/": "<title>Boblebadet - Moldebadet</title><p>nyt det varme vannet i vårt boblebad.</p>",
  "https://www.moldebadet.no/bassengene-vare/torrbadstue/": "<title>Tørrbadstue - Moldebadet</title><p>Vi tilbyr badstuer både i dame- og herregarderobene.</p>",
  "https://www.moldebadet.no/bassengene-vare/idrettsbassenget/": "<title>Idrettsbassenget - Moldebadet</title><p>flere svømmebaner og stupetårn</p>",
  "https://www.moldebadet.no/bassengene-vare/tilpasset-garderobe/": "<title>Tilpasset garderobe - Moldebadet</title><p>tilrettelagte garderobefasiliteter</p>",
  "https://www.tromsobadet.no/": `<title>Tromsøbadet – badeland, svømmehall og utebasseng i Tromsø</title>
    <main><h1>Badeland, svømmehall og badstue i Tromsø</h1><p>Svømmekurs med ledige plasser Påmeldingen er åpen</p></main>`,
  "https://www.moldebadet.no/": "<title>Moldebadet</title><p>Moldebadet Café</p>",
  "https://www.tromsobadet.no/apningstider": norwegianTromsoHtml,
  "https://www.tromsobadet.no/hva-skjer/hoytid": norwegianTromsoHolidayHtml,
  "https://www.moldebadet.no/apningstider/": norwegianMoldeHtml,
  "https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-01-vare-apningstider-i-julen": norwegianKippermoenHtml,
  "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/": norwegianAskerHtml,
};
const norwegianNow = new Date("2026-12-08T17:00:00Z");

test("Norwegian wiring registry covers reviewed venues with scoped browser fallbacks", async () => {
  const snapshot = await pilot("no");
  const ids = new Set(snapshot.facilities.map(facility => facility.id));
  assert.ok(norwegianPools.length >= 59, "Norwegian registry lost reviewed coverage");
  assert.equal(new Set(norwegianPools.map(entry => entry.id)).size, norwegianPools.length);
  for (const entry of norwegianPools) {
    assert.ok(ids.has(entry.id), entry.id);
    assert.equal(typeof entry.url, "function");
    if (entry.id === "no-grottebadet") {
      // The exact dated poster must be fetched and verified as binary;
      // the normal HTML-only parse route must not be used.
      assert.equal(typeof entry.collectTimetable, "function");
      assert.equal(entry.parse, undefined);
      assert.equal(entry.extraUrl, "https://grottebadet.no/wp-content/uploads/2026/11/Apningstider-Jul-2026_1080x1350.png");
    } else {
      assert.equal(typeof entry.parse, "function");
      assert.equal(entry.collectTimetable, undefined);
    }
    assert.match(entry.url(entry.id), /^https:\/\//u);
    assert.equal(entry.url("no-not-a-pool"), undefined);
  }
  // JavaScript-only venues and the reviewed Langevåg timeout have
  // browser fallbacks. Other venues refresh by ordinary fetch only.
  const browserIds = ["no-jessheimbadet", "no-orklandbadet", "no-ringeriksbadet", "no-hoyangerbadet", "no-rjukanbadet", "no-langevag-rode-kors-basseng"];
  for (const id of browserIds) {
    const entry = norwegianPools.find(item => item.id === id);
    assert.ok(entry, id);
    assert.equal(entry.browser, true);
    assert.ok(norwegianBrowserUrls.includes(entry.url(id)), entry.url(id));
  }
  for (const entry of norwegianPools.filter(item => !item.browser)) {
    assert.equal(entry.browser, undefined);
  }
  assert.equal(norwegianPools.filter(entry => entry.browser).length, browserIds.length);
  assert.equal(norwegianBrowserUrls.length, browserIds.length);
});

test("Norwegian municipal and Drammen registries wire each venue only once", async () => {
  const snapshot = await pilot("no");
  const catalogueIds = new Set(snapshot.facilities.map(facility => facility.id));
  const adapterIds = [...norwegianPools.map(entry => entry.id), ...drammenPools.keys()];
  assert.equal(adapterIds.length, new Set(adapterIds).size);
  for (const id of adapterIds) assert.ok(catalogueIds.has(id), id);
});

test("Norwegian refresh publishes the Tromsø and Moldebadet weeks and stamps the check", async () => {
  const snapshot = await pilot("no");
  const facilities = snapshot.facilities.filter(facility => ["no-tromsobadet", "no-moldebadet"].includes(facility.id));
  assert.equal(facilities.length, 2);
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: norwegianNow, fetchImpl: norwegianFetch(norwegianPages), report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  const tromso = byId.get("no-tromsobadet");
  const molde = byId.get("no-moldebadet");
  assert.equal(tromso.hours[0].week[0][0].start, 375);
  assert.equal(tromso.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  assert.equal(molde.hours[0].week[0][0].start, 840);
  assert.equal(molde.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
});

test("Norwegian refresh keeps last-good hours when one venue fails and publishes exceptions-only venues", async () => {
  const snapshot = await pilot("no");
  const ids = ["no-tromsobadet", "no-moldebadet", "no-kippermoen-idrettssenter"];
  const facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  assert.equal(facilities.length, 3);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const messages = [];
  // Moldebadet's fetch fails; the other two must still refresh.
  const fetchImpl = async url => {
    if (url.includes("moldebadet")) throw new Error("fetch failed");
    return norwegianFetch(norwegianPages)(url);
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: norwegianNow, fetchImpl, report: message => messages.push(message),
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.equal(byId.get("no-tromsobadet").hours[0].week[0][0].start, 375);
  assert.deepEqual(byId.get("no-moldebadet"), prior.get("no-moldebadet"));
  assert.equal(byId.get("no-moldebadet").sources.hours.checkedAt, prior.get("no-moldebadet").sources.hours.checkedAt);
  // The actual seed has no ordinary schedule. The date-only group gives
  // availability something to resolve without inventing weekly opening.
  for (const id of ["no-kippermoen-idrettssenter"]) {
    const section = byId.get(id);
    assert.deepEqual(prior.get(id).hours, []);
    assert.deepEqual(section.hours[0].week, Array(7).fill(null));
    assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
    assert.equal(hoursFor(section, section.hours[0], "2026-12-13"), null);
    assert.equal(section.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
    const facility = result.facilities.find(entry => entry.id === id);
    assert.equal(availability(facility, norwegianNow, true, [section],
      { date: "2026-12-27", minute: 12 * 60 }).kind, "open");
    assert.notEqual(availability(facility, norwegianNow, true, [section],
      { date: "2026-12-24", minute: 12 * 60 }).kind, "open");
  }
  assert.equal(byId.get("no-tromsobadet").amenities.classes.available, true);
  assert.equal(messages.length, 7);
  for (const warning of messages.slice(0, 6)) assert.match(warning, /Moldebadet.*filters.*fetch failed/u);
  assert.match(messages[6], /Moldebadet.*apningstider.*fetch failed/u);
});

test("Asker holiday source alone never certifies stale ordinary swimming hours", async () => {
  const snapshot = await pilot("no");
  const facility = snapshot.facilities.find(entry => entry.id === "no-risenga-svommehall");
  const priorSource = { url: facility.sections[0].website, checkedAt: "2026-12-07T09:00:00.000Z" };
  facility.sections[0].sources.hours = priorSource;
  facility.sections[0].hours = [{
    label: "Svømmehall", kind: "swim", week: Array.from({ length: 7 }, () => [{ start: 540, end: 1000 }]),
    notes: [], source: priorSource,
  }];
  const { facilities: [refreshed] } = await refreshNordicCatalogue({ ...snapshot, facilities: [facility] }, {
    now: norwegianNow, fetchImpl: norwegianFetch(norwegianPages), report: () => {},
  });
  const [section] = refreshed.sections;
  assert.deepEqual(section.hours, facility.sections[0].hours);
  assert.deepEqual(section.sources.hours, priorSource);
  assert.deepEqual(section.exceptions, facility.sections[0].exceptions);
  assert.equal(availability(refreshed, norwegianNow, true, [section],
    { date: "2026-12-13", minute: 12 * 60 }).kind, "unconfirmed");
});

test("Norwegian refresh publishes a low-coverage run: the refreshed venue updates, failed venues keep last-good hours", async () => {
  const snapshot = await pilot("no");
  const facilities = snapshot.facilities.filter(facility =>
    ["no-tromsobadet", "no-moldebadet", "no-kippermoen-idrettssenter", "no-risenga-svommehall"].includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  // Only Tromsøbadet's fetch succeeds (1 of 4 refreshed): there is no
  // coverage threshold in the live refresh, so the run still returns a
  // candidate — the refreshed venue updates, the failed venues keep
  // their prior sections verbatim with their old checkedAt.
  const fetchImpl = async url => {
    if (url.includes("tromsobadet")) return norwegianFetch(norwegianPages)(url);
    throw new Error("fetch failed");
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: norwegianNow, fetchImpl, report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.equal(byId.get("no-tromsobadet").hours[0].week[0][0].start, 375);
  assert.equal(byId.get("no-tromsobadet").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  for (const id of ["no-moldebadet", "no-kippermoen-idrettssenter", "no-risenga-svommehall"]) {
    assert.deepEqual(byId.get(id), prior.get(id));
    assert.equal(byId.get(id).sources.hours.checkedAt, prior.get(id).sources.hours.checkedAt);
  }
});

// --- Norwegian browser source (Playwright fallback for the 5 JS venues) ---
// The rendered fixture below mirrors the REAL rendered-DOM shape of
// Jessheimbadet (table, no <main> — see
// tests/norwegian-municipal-pool-hours.test.mjs, which also parses the
// full saved live rendered DOM). It proves the wiring: plain shell ->
// browser render -> strict parser -> published hours.
const norwegianJessheimShell = `<main><h1>Åpningstider</h1><div id="app"></div></main>`;
const norwegianJessheimRendered = `<table><tr><th>Standard åpningstider</th><th>Bassengene Stenger</th><th>Dørene stenger</th></tr>
<tr><td>Mandag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Tirsdag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Onsdag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Torsdag</td><td>10:00 - 21:30</td><td>10:00 - 22:00</td></tr>
<tr><td>Fredag</td><td>06:00 - 20:30</td><td>06:00 - 21:00</td></tr>
<tr><td>Lørdag</td><td>09:00 - 16:30</td><td>09:00 - 17:00</td></tr>
<tr><td>Søndag</td><td>09:00 - 16:30</td><td>09:00 - 17:00</td></tr></table>
<table><tr><th>Spesielle åpningstider</th></tr>
<tr><td>Jul! Fra: 24. desember 2026 Til: 26. desember 2026</td><td>STENGT</td></tr>
<tr><td>Romjul Fra: 27. desember 2026 Til: 31. desember 2026</td><td>09:00 - 17:00</td></tr>
<tr><td>Nyttår 1. januar 2027</td><td>STENGT</td></tr></table>`;

test("Norwegian browser source renders only the six verified pages", async () => {
  let reads = 0;
  const read = async url => { reads += 1; return `rendered ${url}`; };
  for (const url of norwegianBrowserUrls) {
    assert.equal(await norwegianBrowserSource(url, "text", "GET", read), `rendered ${url}`);
  }
  assert.equal(reads, 6);
  assert.equal(await norwegianBrowserSource("https://www.jessheimbadet.no/", "text", "GET", read), undefined);
  assert.equal(await norwegianBrowserSource(norwegianBrowserUrls[0], "json", "GET", read), undefined);
  assert.equal(await norwegianBrowserSource(norwegianBrowserUrls[0], "text", "POST", read), undefined);
  assert.equal(reads, 6);
});

test("Norwegian browser fallback refuses edition expiry and allows other failures", () => {
  assert.equal(isBrowserFallbackError(new Error("Norwegian municipal timetable needs review for the next edition (checked 2027-02-01, edition 2026-12-08–2027-01-31)")), false);
  assert.equal(isBrowserFallbackError(new Error("Missing Jessheimbadet timetable page")), true);
  assert.equal(isBrowserFallbackError(new Error("fetch failed")), true);
  assert.equal(isBrowserFallbackError(new Error("HTTP 500 for https://www.jessheimbadet.no/apningstider/")), true);
});

test("Norwegian refresh renders Jessheimbadet in the browser when plain HTML is a JS shell", async () => {
  const snapshot = await pilot("no");
  const facilities = snapshot.facilities.filter(facility =>
    ["no-tromsobadet", "no-moldebadet", "no-jessheimbadet"].includes(facility.id));
  assert.equal(facilities.length, 3);
  const pages = { ...norwegianPages, "https://www.jessheimbadet.no/apningstider/": norwegianJessheimShell };
  const browserCalls = [];
  const browser = async url => { browserCalls.push(url); return norwegianJessheimRendered; };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: norwegianNow, fetchImpl: norwegianFetch(pages), norwegianBrowser: browser, report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(browserCalls, ["https://www.jessheimbadet.no/apningstider/"]);
  const jessheim = byId.get("no-jessheimbadet");
  assert.equal(jessheim.hours[0].week[0][0].start, 360);
  assert.equal(jessheim.hours[0].week[3][0].start, 600);
  assert.equal(jessheim.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  assert.equal(byId.get("no-tromsobadet").hours[0].week[0][0].start, 375);
});

test("Norwegian refresh keeps last-good hours when the browser render fails", async () => {
  const snapshot = await pilot("no");
  const ids = ["no-tromsobadet", "no-moldebadet", "no-kippermoen-idrettssenter", "no-jessheimbadet"];
  const facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const pages = { ...norwegianPages, "https://www.jessheimbadet.no/apningstider/": norwegianJessheimShell };
  const messages = [];
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: norwegianNow, fetchImpl: norwegianFetch(pages),
    norwegianBrowser: async () => { throw new Error("net::ERR_TUNNEL_CONNECTION_FAILED"); },
    report: message => messages.push(message),
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(byId.get("no-jessheimbadet"), prior.get("no-jessheimbadet"));
  assert.equal(byId.get("no-jessheimbadet").sources.hours.checkedAt, prior.get("no-jessheimbadet").sources.hours.checkedAt);
  assert.equal(byId.get("no-tromsobadet").hours[0].week[0][0].start, 375);
  assert.equal(byId.get("no-moldebadet").hours[0].week[0][0].start, 840);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /Jessheim.*ERR_TUNNEL_CONNECTION_FAILED/u);
});

test("Norwegian refresh never launches the browser for an expired edition", async () => {
  const snapshot = await pilot("no");
  const facilities = snapshot.facilities.filter(facility =>
    ["no-tromsobadet", "no-moldebadet", "no-kippermoen-idrettssenter", "no-jessheimbadet"].includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const pages = { ...norwegianPages, "https://www.jessheimbadet.no/apningstider/": norwegianJessheimShell };
  let browserCalls = 0;
  // Timetables have expired. Independent operator evidence may still add
  // amenities without changing any hours or launching the browser.
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: new Date("2027-02-01T17:00:00Z"), fetchImpl: norwegianFetch(pages),
    norwegianBrowser: async () => { browserCalls += 1; return norwegianJessheimRendered; },
    report: () => {},
  });
  assert.equal(browserCalls, 0);
  prior.get("no-tromsobadet").amenities.classes = {
    available: true, source: { url: "https://www.tromsobadet.no/", checkedAt: "2027-02-01T17:00:00.000Z" },
  };
  for (const [field, path] of Object.entries({
    cafe: "", sauna: "bassengene-vare/torrbadstue/", relaxArea: "bassengene-vare/velvarebassenget/",
    divingTower: "bassengene-vare/idrettsbassenget/", accessible: "bassengene-vare/tilpasset-garderobe/",
    hotTub: "bassengene-vare/boblebadet/",
  })) {
    prior.get("no-moldebadet").amenities[field] = {
      available: true, source: { url: "https://www.moldebadet.no/" + path, checkedAt: "2027-02-01T17:00:00.000Z" },
    };
  }
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  for (const id of ["no-tromsobadet", "no-moldebadet", "no-kippermoen-idrettssenter", "no-jessheimbadet"]) {
    assert.deepEqual(byId.get(id), prior.get(id));
  }
});

// --- Icelandic wiring (prepare-nordic-catalogue.mjs + icelandPools) ------
// Fixtures below are the real raw-HTML shapes from
// tests/akureyri-pool-hours.test.mjs and
// tests/laugaskard-pool-hours.test.mjs (validated against live pages
// 2026-12-08/09), copied verbatim.
const icelandCombinedTable = (winterLabel, winter, summerLabel, summer) => `<table>
<tr><th>${winterLabel}</th><th></th></tr>
${winter.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}
<tr><th>${summerLabel}</th><th></th></tr>
${summer.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}
</table>`;

const icelandChristmasTable = rows => `<table>
<tr><th>Afgreiðslutími um jól og áramót / Holiday opening hours</th><th></th><th></th></tr>
${rows.map(([is, en, time]) => `<tr><td>${is}</td><td>${en}</td><td>${time}</td></tr>`).join("")}
</table>`;

const icelandMainChristmas = icelandChristmasTable([
  ["23. des. Þorláksmessa", "23rd December", "6:45 - 18:00"],
  ["24. des. Aðfangadagur jóla", "24th December", "6:45 - 12:00"],
  ["25. des. Jóladagur", "25th December", "LOKAÐ"],
  ["26. des. Annar í jólum", "26th December", "11:00 - 19:00"],
  ["31. des. Gamlársdagur", "31st December", "6:45 - 12:00"],
  ["1. jan. Nýársdagur", "1st January 2027", "LOKAÐ"],
]);

const icelandAkureyriPage = `<main>
<h1>Sundlaug Akureyrar</h1>
<h2>Aðgengi fyrir alla</h2>
<h2>Opnunartímar</h2>
${icelandCombinedTable("Vetraropnun 29. ágúst til 30. maí", [
  ["Mánudaga – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "09:00 – 19:00"],
  ["Sunnudaga:", "09:00 – 19:00"],
], "Sumaropnun 31. maí til 28. ágúst", [
  ["Mánudaga – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "08:00 – 21:00"],
  ["Sunnudaga:", "08:00 – 19:30"],
])}
${icelandMainChristmas}
</main>`;

const icelandGlerarlaugPage = `<main>
<h1>Glerárlaug</h1>
<h2>Aðgengi fyrir öll</h2>
<h2>Opnunartímar</h2>
${icelandCombinedTable("Vetraropnun 24. ágúst til 2. júní", [
  ["Mán. – föstudaga:", "6:45 – 8:00 og 16:00* – 21:00"],
  ["Laugardaga", "09:00 – 14:30"],
  ["Sunnudaga", "09:00 – 14:30"],
], "Sumaropnun 3. júní til 23. ágúst", [
  ["Mán. – föstudaga:", "06:45 – 21:00"],
  ["Laugardaga:", "09:00 – 14:30"],
  ["Sunnudaga:", "09:00 – 14:30"],
])}
<p>*Aðeins opið á útisvæði 16:00-18:00</p>
${icelandChristmasTable([
  ["23. des. Þorláksmessa", "23rd December", "6:45 - 13:00"],
  ["24. des. Aðfangadagur jóla", "24th December", "6:45 - 12:00"],
  ["25. des. Jóladagur", "25th December", "LOKAÐ"],
  ["26. des. Annar í jólum", "26th December", "LOKAÐ"],
  ["28. desember", "28th December", "6:45 - 21:00"],
  ["29. desember", "29th December", "6:45 - 21:00"],
  ["30. desember", "30th December", "6:45 - 21:00"],
  ["31. des. Gamlársdagur", "31st December", "6:45 - 12:00"],
  ["1. jan. Nýársdagur", "1st January 2027", "LOKAÐ"],
])}
</main>`;

const icelandHriseyPage = `<title>Sundlaugin í Hrísey - Akureyrarbær</title><main>
<h1>Sundlaugin í Hrísey</h1>
<h2>Aðgengismál</h2>
<p>Í Hrísey er sérstakur búnings- og sturtuklefi fyrir fatlað fólk með góðu aðgengi út á sundlaugarsvæði fyrir hjólastóla.</p>
<h2>Opnunartímar</h2>
${icelandCombinedTable("Vetraropnun 17. ágúst til 5. júní", [
  ["Mán. – fimmtudaga:", "15:00 - 19:00"],
  ["Föstudaga", "15:00 - 18:00"],
  ["Lau. - sunnudaga", "13:00 - 16:00"],
], "Sumaropnun 6. júní til 16. ágúst", [
  ["Mán. – föstudaga:", "10:30 – 19:00"],
  ["Lau. - sunnudaga", "10:30 – 17:00"],
])}
${icelandChristmasTable([
  ["23. des. Þorláksmessa", "23rd December", "LOKAÐ"],
  ["24. des. Aðfangadagur jóla", "24th December", "LOKAÐ"],
  ["25. des. Jóladagur", "25th December", "LOKAÐ"],
  ["26. des. Annar í jólum", "26th December", "LOKAÐ"],
  ["31. des. Gamlársdagur", "31st December", "LOKAÐ"],
  ["1. jan. Nýársdagur", "1st January 2027", "LOKAÐ"],
])}
</main>`;
const icelandLaugaskardPage = await readFile(new URL("./fixtures/laugaskard-winter.html", import.meta.url), "utf8");

// Minimal fetch stub for fetchNordicSource: pages maps URL -> text; any
// other URL throws a plain (non-transient) fetch error, so no retries.
const icelandFetch = pages => async url => {
  if (!Object.hasOwn(pages, url)) throw new Error(`fetch failed for ${url}`);
  return { ok: true, status: 200, headers: { get: () => null }, text: async () => pages[url] };
};
const icelandEntry = slug => icelandPools.find(entry => entry.slug === slug);
const icelandPages = {
  "https://www.hveragerdi.is/is/mannlif/hvad-er-i-hvergerdi/sundlaugin-laugaskardi":
    "<title>Sundlaugin Laugaskarði | Hveragerði</title><p>heitur pottur með vatnsnuddi og náttúrulegt gufubað.</p>",
  "https://www.ungbarnasund.is/ungbarnasundnamskeid": "<title>Ungbarnasund</title><h1>Listi yfir starfandi ungbarnasundkennara</h1><p>Akureyrarlaug (innilauginni niðri) Social Media Ungbarnasund fyrir börn frá 3-12 mánaða</p>",
  [icelandEntry("sundlaug-akureyrar").url]: icelandAkureyriPage,
  [icelandEntry("glerarlaug").url]: icelandGlerarlaugPage,
  [icelandEntry("sundlaugin-i-hrisey").url]: icelandHriseyPage,
  [icelandEntry("laugaskard").url]: icelandLaugaskardPage,
};
const icelandNow = new Date("2026-12-08T17:00:00Z");

test("Icelandic wiring registry covers the validated venues", async () => {
  const snapshot = await pilot("is");
  const ids = new Set(snapshot.facilities.map(facility => facility.id));
  assert.ok(icelandPools.length >= 90, "Icelandic registry lost reviewed coverage");
  assert.equal(new Set(icelandPools.map(entry => entry.id)).size, icelandPools.length);
  for (const entry of icelandPools) {
    assert.ok(ids.has(entry.id), entry.id);
    assert.equal(typeof entry.url, "string");
    assert.match(entry.url, /^https:\/\//u);
    assert.equal(typeof entry.parse, "function");
    assert.equal(typeof entry.slug, "string");
  }
  // Supplemental evidence is restricted to the exact reviewed venues. Municipal holiday families share their bulletin.
  assert.deepEqual(
    icelandPools.filter(entry => entry.extraUrl).map(entry => entry.slug).sort(),
    ["alftaneslaug", "asgardslaug", "bardslaug", "bjarnalaug", "bolungarvik", "brattahlid", "bylta", "djupivogur", "egilsstadir", "eskifjordur", "faskrudsfjordur", "fosshotel-reykholt-spa", "grandi-spa", "grettislaug", "grundarfjordur", "gudlaug", "gvendarlaug", "heydalur", "hreyfing-spa", "husavik", "hvammsvik", "lindin", "meisauna-akureyri", "midgardur-spa", "natura-spa", "nautholsvik", "raufarhofn", "reykjabod", "riverside-spa-selfoss", "selarlaug", "seydisfjordur-sundholl", "skogarbod", "stefanslaug-nordfjordur", "sundholl-selfoss", "sundlaug-stokkseyrar", "sundlaugin-a-flateyri", "sundlaugin-a-sudureyri", "sundlaugin-a-thingeyri", "sundlaugin-i-grimsey", "talknafjordur", "thingholt-spa", "thorlakshofn", "urridaholtslaug", "vogar", "vok-baths"],
  );
  for (const slugs of [
    ["eskifjordur", "faskrudsfjordur", "stefanslaug-nordfjordur"],
    ["sundholl-selfoss", "sundlaug-stokkseyrar"],
    ["husavik", "raufarhofn"],
    ["brattahlid", "bylta", "talknafjordur"],
    ["bjarnalaug", "gudlaug"],
    ["djupivogur", "egilsstadir", "seydisfjordur-sundholl"],
    ["sundlaugin-a-flateyri", "sundlaugin-a-sudureyri", "sundlaugin-a-thingeyri"],
    ["grandi-spa", "midgardur-spa", "thingholt-spa"],
  ]) {
    const family = slugs.map(slug => icelandPools.find(entry => entry.slug === slug));
    assert.ok(family.every(entry => typeof entry.extra === "function" && typeof entry.destination === "function"));
    assert.equal(new Set(family.map(entry => entry.extraUrl)).size, 1);
    assert.equal(new Set(family.map(entry => entry.extra)).size, 1);
  }
});

test("Icelandic wiring excludes the unwired slugs", () => {
  for (const slug of ["laugarvatn-gym", "solgardar"]) {
    assert.ok(!icelandPools.some(entry => entry.slug === slug), slug);
  }
  assert.ok(icelandPools.some(entry=>entry.id==="is-sundlaugin-i-grimsey"&&entry.extraUrl));
  assert.equal(icelandPools.find(entry => entry.slug === "bardslaug").id, "is-sundlaugin-solgordum");
});

test("Icelandic wiring covers both Borgarnes pools with the indoor entry only", () => {
  assert.ok(!icelandPools.some(entry => entry.slug === "borgarnes-outdoor"));
  const indoor = icelandPools.find(entry => entry.slug === "borgarnes-indoor");
  assert.equal(indoor.id, "is-sundlaugin-borgarnesi");
});

test("Icelandic refresh publishes the Akureyri week and stamps the check", async () => {
  const snapshot = await pilot("is");
  const facilities = snapshot.facilities.filter(facility => facility.id === "is-sundlaug-akureyrar");
  assert.equal(facilities.length, 1);
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: icelandNow, fetchImpl: icelandFetch(icelandPages), report: () => {},
  });
  const [section] = result.facilities[0].sections;
  assert.deepEqual(section.hours[0].week[0], [{ start: 405, end: 1260 }]);
  assert.deepEqual(section.hours[0].week[5], [{ start: 540, end: 1140 }]);
  assert.equal(section.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  assert.deepEqual(hoursFor({ exceptions: section.exceptions, holidays: [] }, section.hours[0], "2026-12-25"), []);
});

test("Icelandic refresh keeps last-good hours when one venue fails and others still refresh", async () => {
  const snapshot = await pilot("is");
  const ids = ["is-sundlaug-akureyrar", "is-glerarlaug", "is-sundlaugin-hrisey", "is-sundlaugin-laugaskardi"];
  const facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const messages = [];
  // Glerárlaug's fetch fails; the other three must still refresh.
  const fetchImpl = async url => {
    if (url.includes("glerarlaug")) throw new Error("fetch failed");
    return icelandFetch(icelandPages)(url);
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: icelandNow, fetchImpl, report: message => messages.push(message),
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(byId.get("is-sundlaug-akureyrar").hours[0].week[0], [{ start: 405, end: 1260 }]);
  assert.deepEqual(byId.get("is-sundlaugin-hrisey").hours[0].week[0], [{ start: 900, end: 1140 }]);
  assert.deepEqual(byId.get("is-sundlaugin-laugaskardi").hours[0].week[0], [{ start: 390, end: 1230 }]);
  assert.deepEqual(byId.get("is-glerarlaug"), prior.get("is-glerarlaug"));
  assert.equal(byId.get("is-glerarlaug").sources.hours.checkedAt, prior.get("is-glerarlaug").sources.hours.checkedAt);
  assert.equal(byId.get("is-sundlaugin-hrisey").amenities.accessible.available, true);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /Glerárlaug.*fetch failed/u);
});

test("Icelandic extraUrl venue keeps the prior section when the extra fetch fails", async () => {
  const snapshot = await pilot("is");
  const facilities = snapshot.facilities.filter(facility =>
    ["is-asgardslaug", "is-sundlaug-akureyrar"].includes(facility.id));
  assert.equal(facilities.length, 2);
  const primary = icelandEntry("asgardslaug");
  const attempted = [];
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: icelandNow,
    fetchImpl: async url => {
      attempted.push(url);
      if (url === primary.url) return new Response("<main>Pool timetable</main>");
      return icelandFetch(icelandPages)(url);
    },
    report: () => {},
  });
  const resultById = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(resultById.get("is-asgardslaug"), facilities.find(facility => facility.id === "is-asgardslaug").sections[0]);
  assert.ok(attempted.includes(primary.extraUrl));
  assert.equal(resultById.get("is-sundlaug-akureyrar").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
});

test("Icelandic refresh publishes a low-coverage run: the refreshed venue updates, failed venues keep last-good hours", async () => {
  const snapshot = await pilot("is");
  const facilities = snapshot.facilities.filter(facility =>
    ["is-sundlaug-akureyrar", "is-glerarlaug", "is-sundlaugin-hrisey", "is-sundlaugin-laugaskardi"].includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  // Only Akureyri's fetch succeeds (1 of 4 refreshed): no coverage
  // threshold in the live refresh, so the run still returns a candidate.
  const akureyriUrl = icelandEntry("sundlaug-akureyrar").url;
  const fetchImpl = async url => {
    if (url === akureyriUrl) return icelandFetch(icelandPages)(url);
    throw new Error("fetch failed");
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: icelandNow, fetchImpl, report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(byId.get("is-sundlaug-akureyrar").hours[0].week[0], [{ start: 405, end: 1260 }]);
  assert.equal(byId.get("is-sundlaug-akureyrar").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  for (const id of ["is-glerarlaug", "is-sundlaugin-hrisey", "is-sundlaugin-laugaskardi"]) {
    assert.deepEqual(byId.get(id), prior.get(id));
    assert.equal(byId.get(id).sources.hours.checkedAt, prior.get(id).sources.hours.checkedAt);
  }
});

// --- Danish wiring (prepare-nordic-catalogue.mjs + danishPools) ----------
// Fixtures below are copied verbatim from
// tests/danish-municipal-pool-hours.test.mjs and
// tests/danish-gapfill-pool-hours.test.mjs (real raw-HTML shapes,
// validated against live pages 2026-12-09). Nothing is invented.
const danishSonderborgHtml = `<title>Humlehøj Svømmehal: Åbningstider og priser | Sønderborg.dk</title>
    <h1>Humlehøj Svømmehal</h1>
    <p>Sauna i omklædningen Handicaplift ved behov</p>
    <div><h3>Aktuelt</h3><p><strong>Åbningstider i juleferien:</strong></p><p>Humlehøj Svømmehal holder offentligt åbent mandag til onsdag i uge 52 kl. 08.00–17.00.</p><p>Herefter holder svømmehallen lukket fra og med 24. december 2026 til og med 1. januar 2027.</p><p>Normal åbningstid genoptages fra lørdag den 2. januar 2027. Fra d. 1. januar 2027 vil der fremover være morgensvømning for offentligheden mandage, onsdage og fredage kl. 06.00 - 07.45.</p><p>Søndag d. 24.01.2027 afholdes der svømmestævne i Humlehøj svømmehal, hvorfor der er lukket for offentlig svømning.</p><h3>Åbningstider for offentligheden</h3><div><p><strong>Mandag</strong></p><ul><li>Lukket pga. foreningsaktiviteter</li></ul><p><strong>Tirsdag</strong></p><ul><li>Kl. 06.00 – 07.45: Åbent for alle</li><li>Kl. 14.00 – 20.00: Åbent for alle (i tidsrummet 17.00 – 20.00 er kun 2 svømmebaner åbne)</li></ul><p><strong>Onsdag</strong></p><ul><li>Kl. 14.00 – 16.30: Åbent for alle</li></ul><p><strong>Torsdag</strong></p><ul><li>Kl. 06.00 – 07.45: Åbent for alle</li><li>Kl. 14.00 – 21.30: Åbent for alle (i tidsrummet 17.00 – 20.00 er kun 2 svømmebaner åbne)</li></ul><p><strong>Fredag</strong></p><ul><li>Kl. 06.00 – 07.45: Åbent for alle</li><li>Kl. 11.00 – 16.00: Åbent for alle</li></ul><p><strong>Lørdag</strong></p><ul><li>Kl. 08.30 – 16.30: Åbent for alle</li></ul><p><strong>Søndag</strong></p><ul><li>Kl. 09.00 – 13.00: Åbent for alle</li></ul><p>Sidste indgang 1 time før lukketid. Opkald af vandet 15 min. før lukketid. Omklædningsrum skal forlades 15 min. efter sidste opkald.</p></div></div>`;
const danishDurupHtml = `<div><h1>DURUP IDRÆTS- &amp; SVØMMEHAL</h1><h2>Faciliteter</h2><p>Sportsbassin på 25 x 12,5 meter, med 6 baner</p><p>Lille bassin med vanddybde på 0,80 meter vandtemperatur 30 grader (lørdag 33-34° undtagen december måned)</p><div><h2><span>Åbningstider</span></h2></div><div><p><span>Mandag 18:30 - 20:00</span></p><p><span>Tirsdag 05:30 - 07:30</span></p><p><span>Onsdag 09:30 - 11:00 + 18:30 - 20:00</span></p><p><span>Torsdag 05:30 - 07:30</span></p><p><span>Lørdag 12:30 - 15:00</span></p><p><span>Søndag 12:30 - 15:00</span></p></div><div><p><span><span>Bemærk:</span> Der kan være ændrede åbningstider i forbindelse med skoleferier og helligdage.</span></p></div><div><p>Enkelt billetter</p><p>Voksen: 35,-</p></div><h2>Priser</h2><p>Enkelt billetter, Voksen: 35,-</p></div>`;
const danishHjoerringHtml = `<div><h1>Åbningstider &amp; priser | Vandhuset Hjørring</h1><div class="section"><div class="section-header"><h2><span>Almindelige Åbningstider</span></h2></div><div class="section-body"><table><tbody><tr><td>Mandag</td><td>kl. 06.00 - 21.00</td></tr><tr><td>Tirsdag</td><td>kl. 06.00 - 21.00</td></tr><tr><td>Onsdag</td><td>kl. 06.00 - 21.00</td></tr><tr><td>Torsdag</td><td>kl. 06.00 - 20.00</td></tr><tr><td>Torsdag</td><td>kl. 20.00 - 22.00 Voksenaften* (adgangskrav min. 16 år)</td></tr><tr><td>Fredag</td><td>kl. 06.00 - 18.00</td></tr><tr><td>Lørdag</td><td>kl. 07.00 - 16.00</td></tr><tr><td>Søn- og helligdage</td><td>kl. 10.00 - 16.00</td></tr></tbody></table><div><strong><em>Morgensvømning mandag til torsdag kl. 06:00 - 08:00</em></strong></div><div><strong><em>Fredag kl. 06:00 - 10:00</em></strong></div><div><strong><em>Lørdag kl. 07:00 - 09:00</em></strong></div></div></div></div>`;
const danishViborgHtml = `<main><h1>Viborg Svømmehal</h1><p>I Viborg Svømmehal har vi, som udgangspunkt, åbent alle årets dage, bortset fra den 24. 25. og 31. december samt den 1. januar.</p><table><tr><th>Ugedag</th><th>Åbningstider Svømmehallen (Husk at der bliver kaldt op af vandet 15 min. før lukketid)</th><th>Åbningstider Saunahytte og udendørs wellnessområde</th></tr><tr><td>Mandag</td><td>Kl. 10.00-20.00</td><td>Kl. 10.00-19.00</td></tr><tr><td>Tirsdag</td><td>Kl. 06.00-21.00 (OBS. Stillesvømning kl. 18.00-20.30)</td><td>Kl. 06.00-20.30*</td></tr><tr><td>Onsdag</td><td>Kl. 06.00-21.00 (H2Onsdag kl. 17.00-20.30)</td><td>Kl. 06.00-20.30*</td></tr><tr><td>Torsdag</td><td>Kl. 06.00-21.00 (OBS. Stillesvømning kl. 18.00-20.30)</td><td>Kl. 06.00-20.30*</td></tr><tr><td>Fredag</td><td>Kl. 10.00-18.00</td><td>Kl. 10.00-17.00</td></tr><tr><td>Lørdag, søndag, helligdag og skoleferie</td><td>kl. 09.00-17.00</td><td>kl. 09.00-16.00</td></tr></table><table><tr><td>Mandag</td><td>10-20</td></tr><tr><td>Tirsdag</td><td>06-21</td></tr><tr><td>Onsdag</td><td>06-20</td></tr><tr><td>Torsdag</td><td>06-21</td></tr><tr><td>Fredag</td><td>10-18</td></tr><tr><td>Lørdag</td><td>09-17</td></tr><tr><td>Søndag</td><td>09-17</td></tr></table></main>`;

// Minimal fetch stub for fetchNordicSource: pages maps URL -> HTML; any
// other URL throws a plain (non-transient) fetch error, so no retries.
const danishFetch = pages => async url => {
  if (!Object.hasOwn(pages, url)) throw new Error(`fetch failed for ${url}`);
  return { ok: true, status: 200, headers: { get: () => null }, text: async () => pages[url] };
};
const danishPages = {
  "https://viborgsvoemmehal.viborg.dk/": '<title>Viborg Svømmehals forside - Viborg Svømmehal</title><h1>Viborg Svømmehal</h1><p>et dejligt spabassin under åben himmel.</p>',
  "https://viborgsvoemmehal.viborg.dk/wellness-og-saunagus/": '<title>Wellness og saunagus - Viborg Svømmehal</title><h1>Wellness og saunagus</h1><p>Kom til saunagus hver dag ude i vores wellness område.</p>',
  "https://sonderborg.dk/kultur/svoemmehal/": danishSonderborgHtml,
  "https://durup-hallen.dk/svommehal": danishDurupHtml,
  "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser": danishHjoerringHtml,
  "https://hjoerringhallerne.hjoerring.dk/vandhuset/vandhusets-bassiner-and-wellness":
    "<title>Vandhusets bassiner &amp; wellness | Hjørring Hallerne</title><main>en biosauna og et fantastisk flot mosaik dampbad</main>",
  "https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/": danishViborgHtml,
};
const danishNow = new Date("2026-12-08T17:00:00Z");

test("Danish wiring registry covers the reviewed venue adapters", async () => {
  const snapshot = await pilot("dk");
  const ids = new Set(snapshot.facilities.map(facility => facility.id));
  assert.ok(danishPools.length >= 167, "Danish registry lost reviewed coverage");
  assert.equal(new Set(danishPools.map(entry => entry.id)).size, danishPools.length);
  for (const entry of danishPools) {
    assert.ok(ids.has(entry.id), entry.id);
    assert.equal(typeof entry.url, "string");
    assert.match(entry.url, /^https:\/\//u);
    assert.equal(typeof (entry.collect ?? entry.parse), "function");
  }
});

test("Hirtshals refresh uses public swim hours and excludes Friday Saunagus", async () => {
  const snapshot = await pilot("dk");
  const id = "dk-hirtshals-svoemmehal";
  const facility = snapshot.facilities.find(entry => entry.id === id);
  const url = facility.sections[0].website;
  const html = `<link rel="canonical" href="${url}">
    <title>Svøm og Gus - Hirtshals idrætscenter</title>
    <p>værdiskabe, sauna, handicaptoilet og brusefaciliteter</p>
    <div><h1>Saunagus</h1><h3>Fredag 17:00 - 19:00</h3></div>
    <div><h1>Svømmehal og lille saunaer</h1>
      <h4>Åbningstider<br><br>Onsdag 18:30 - 20:15<br>Torsdag 19:30 - 21:15<br>Søndag 10:30 - 13:00<br>
        Vi kalder "op af vandet" 10-15 før lukketid.<br>Børn Kr. 25,- Voksen Kr. 35,-</h4>
      <a href="${url}">SKAL DU I SVØMMEHALLEN <br>BETALER DU I DØREN VED LIVREDDEN</a>
    </div>`;
  const now = new Date("2026-12-11T12:00:00+01:00");
  const singleVenue = { ...snapshot, cardThumbnails: undefined, facilities: [facility] };
  const refreshed = await refreshNordicCatalogue(singleVenue, { now, fetchImpl: danishFetch({
    [url]: html,
    "https://hiric.dk/cafeteria/cafeteria-menu/": "<title>Cafeteria Menu - Hirtshals idrætscenter</title><h1>Cafeteria Menu</h1><p>Vores helt klassiske cafeteria menu.</p>",
    "https://hiric.dk/fitnesscenter/": "<title>Fitnesscenter, træningscenter, styrketræning, Hirtshals</title><p>cross-trainers og styrketræningsudstyr</p>",
  }), report: assert.fail });
  const section = refreshed.facilities[0].sections[0];
  assert.equal(section.amenities.accessible.available, true);
  assert.equal(section.amenities.cafe.available, true);
  assert.equal(section.amenities.gym.available, true);
  assert.deepEqual(section.hours[0].week, [[], [], [{ start: 1110, end: 1200 }],
    [{ start: 1170, end: 1260 }], [], [], [{ start: 630, end: 765 }]]);
  assert.deepEqual(section.sources.hours, { url, checkedAt: now.toISOString() });
  assert.deepEqual(section.exceptions.map(item => [item.from, item.unconfirmed]), [
    ["2026-12-24", true], ["2026-12-31", true],
  ]);
});

test("Danish follow-up wires nine public schedules without assuming Tilst or club access", () => {
  const ids = new Set(danishPools.map(entry => entry.id));
  for (const id of ["dk-floeng-svoemmehal", "dk-taastrup-svoemmehal", "dk-noerre-nebel-svoemmehal",
    "dk-vorbasse-svoemmehal", "dk-vildbjerg-sports-og-kulturcenter", "dk-ribe-fritidscenter",
    "dk-lemvig-idraets-kulturcenter", "dk-brande-svoemmecenter", "dk-sportspark-blaavandshuk"]) assert.ok(ids.has(id), id);
  for (const id of ["dk-tilst-skole-svoemmehal", "dk-kjellerup-svoemmehal",
    "dk-agerskov-ungdomsskoles-svoemmehal"]) assert.ok(!ids.has(id), id);
});

test("Danish wiring excludes the unwired venues", () => {
  // Date-gated (Ørestad opens 14 Dec 2026), provisional id (Sorø),
  // unverified 403-only (Hvide Sande), no catalogue id (Sjørring), unmapped — no
  // catalogue facility (Hasle Vandland, Borup).
  for (const id of ["dk-oerestad-svoemmehal", "dk-soro-svoemmehal", "dk-hvide-sande-svoemmehal",
    "dk-sjoerring-svoemmehal",
    "dk-hasle-vandland", "dk-borup-varmtvandsbassin"]) {
    assert.ok(!danishPools.some(entry => entry.id === id), id);
  }
  // Erritsø is wired once, by its hours parser only — the temp-conflict
  // status parser for the same facility is not a second entry.
  assert.equal(danishPools.filter(entry => entry.id === "dk-erritsoe-idraetscenter").length, 1);
});

test("Danish wiring does not double-wire venues an existing prepare branch already handles", () => {
  // Aarhus stays on the pre-existing Aarhus branch (nordic-public-hours);
  // the round-2 next-edition parser must not run alongside it.
  assert.ok(!danishPools.some(entry => entry.id === "dk-aarhus-svoemmestadion"));
  for (const id of ["dk-kai-vandkulturhuset-papiroeen", "dk-bellahoej-svoemmestadion", "dk-emdrup-bad",
    "dk-frankrigsgade", "dk-hilleroedgade", "dk-sundby-bad", "dk-valby", "dk-vesterbro",
    "dk-oebro-hallen", "dk-tingbjerg", "dk-bolbro-svoemmehal", "dk-hoejme-svoemmehal",
    "dk-klosterbakken-svoemmehal", "dk-universitetet-svoemmehal"]) {
    assert.ok(!danishPools.some(entry => entry.id === id), id);
  }
});

test("Danish refresh publishes the Sønderborg two-window week and the Durup week and stamps the check", async () => {
  const snapshot = await pilot("dk");
  const facilities = snapshot.facilities.filter(facility => ["dk-humlehoej-svoemmehal", "dk-durup-svoemmehal"].includes(facility.id));
  assert.equal(facilities.length, 2);
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: danishNow, fetchImpl: danishFetch(danishPages), report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  const sonderborg = byId.get("dk-humlehoej-svoemmehal");
  assert.equal(sonderborg.hours.length, 2);
  assert.deepEqual(sonderborg.hours[0].week[1], [{ start: 360, end: 465 }, { start: 840, end: 1200 }]);
  assert.deepEqual(sonderborg.hours[0].week[2], [{ start: 840, end: 990 }]);
  assert.deepEqual(sonderborg.hours[1].week[2], [{ start: 360, end: 465 }, { start: 840, end: 990 }]);
  assert.equal(sonderborg.exceptions.length, 13);
  assert.equal(sonderborg.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  const durup = byId.get("dk-durup-svoemmehal");
  assert.deepEqual(durup.hours[0].week[0], [{ start: 1110, end: 1200 }]);
  assert.deepEqual(durup.hours[0].week[2], [{ start: 570, end: 660 }, { start: 1110, end: 1200 }]);
  assert.deepEqual(durup.hours[0].week[4], []);
  assert.equal(durup.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
});

test("Danish refresh keeps last-good hours when one venue fails and others still refresh", async () => {
  const snapshot = await pilot("dk");
  const ids = ["dk-humlehoej-svoemmehal", "dk-durup-svoemmehal", "dk-vandhuset-hjoerring", "dk-viborg-svoemmehal"];
  const facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const messages = [];
  // Durup's fetch fails; the other three must still refresh.
  const fetchImpl = async url => {
    if (url.includes("durup")) throw new Error("fetch failed");
    return danishFetch(danishPages)(url);
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: danishNow, fetchImpl, report: message => messages.push(message),
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.equal(byId.get("dk-humlehoej-svoemmehal").hours.length, 2);
  assert.equal(byId.get("dk-humlehoej-svoemmehal").amenities.accessible.available, true);
  assert.deepEqual(byId.get("dk-vandhuset-hjoerring").hours[0].week[0], [{ start: 360, end: 1260 }]);
  assert.equal(byId.get("dk-vandhuset-hjoerring").amenities.sauna.available, true);
  assert.deepEqual(byId.get("dk-viborg-svoemmehal").hours[0].week[0], [{ start: 600, end: 1200 }]);
  assert.deepEqual(byId.get("dk-durup-svoemmehal"), prior.get("dk-durup-svoemmehal"));
  assert.equal(byId.get("dk-durup-svoemmehal").sources.hours.checkedAt, prior.get("dk-durup-svoemmehal").sources.hours.checkedAt);
  assert.equal(byId.get("dk-viborg-svoemmehal").amenities.hotTub.available, true);
  assert.equal(byId.get("dk-viborg-svoemmehal").amenities.sauna.available, true);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /Durup Svømmehal.*fetch failed/u);
});

test("Danish refresh publishes a low-coverage run: the refreshed venue updates, failed venues keep last-good hours", async () => {
  const snapshot = await pilot("dk");
  const facilities = snapshot.facilities.filter(facility =>
    ["dk-humlehoej-svoemmehal", "dk-durup-svoemmehal", "dk-vandhuset-hjoerring", "dk-viborg-svoemmehal"].includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  // Only Sønderborg's fetch succeeds (1 of 4 refreshed): no coverage
  // threshold in the live refresh, so the run still returns a candidate.
  const fetchImpl = async url => {
    if (url.includes("sonderborg.dk")) return danishFetch(danishPages)(url);
    throw new Error("fetch failed");
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: danishNow, fetchImpl, report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.equal(byId.get("dk-humlehoej-svoemmehal").hours.length, 2);
  assert.equal(byId.get("dk-humlehoej-svoemmehal").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  for (const id of ["dk-durup-svoemmehal", "dk-vandhuset-hjoerring", "dk-viborg-svoemmehal"]) {
    assert.deepEqual(byId.get(id), prior.get(id));
    assert.equal(byId.get(id).sources.hours.checkedAt, prior.get(id).sources.hours.checkedAt);
  }
});

// --- Finnish wiring (prepare-nordic-catalogue.mjs + finnishPools) --------
// Fixtures below are the real raw-HTML shapes from
// tests/finnish-municipal-pool-hours.test.mjs (Lahti),
// tests/finnish-pool-hours-st.test.mjs (Tuusula) and
// tests/finnish-pool-hours-uw.test.mjs (Kouvola hall + shared exceptions
// table), copied verbatim — validated against live pages 2026-12-08/09.
const finnishLahtiHtml = `<main>
<p>Uintiaika päättyy puoli tuntia kassan sulkemisen jälkeen. Hallista poistuttava 1 h kassan sulkemisen jälkeen.</p>
<h2>Sisäänpääsyajat</h2><ul>
<li>ma klo 13.30-20</li><li>ti klo 6-20</li><li>ke klo 13-20</li>
<li>to-pe klo 6-20</li><li>la-su klo 11-17</li></ul>
<h2>Poikkeusaukioloajat</h2><ul>
<li>6.12. suljettu</li><li>23.12. kassa suljetaan klo 16</li>
<li>24.12. suljettu</li><li>25.12. suljettu</li>
<li>31.12. kassa suljetaan klo 16</li><li>1.1. suljettu</li><li>6.1. suljettu</li>
<li>9.1. suljettu ( Lahden uimaseuran uintikisat)</li>
<li>25.3. kassa suljetaan klo 16</li><li>26.3. suljettu</li>
<li>30.4. kassat suljetaan klo 16</li><li>1.5. suljettu</li><li>6.5. suljettu</li>
<li>17.5. halli aukeaa klo 16 ( alakoulujen kisat)</li></ul></main>`;

const finnishTuusulaHtml = `<main><h2>Yhteystiedot ja aukioloajat</h2><h3>Aukioloajat:</h3><ul>
<li>maanantai kello 6.00−21.00</li><li>tiistai kello 6.00−21.00</li>
<li>keskiviikko kello 11.00−21.00</li><li>torstai kello 6.00−21.00</li>
<li>perjantai kello 6.00−21.00</li><li>lauantai kello 11.00−18.00</li>
<li>sunnuntai kello 11.00−18.00</li></ul>
<h3>Joulun ajan aukioloajat:</h3><ul>
<li>Ke 23.12 klo 11.00-18.00</li><li>To 24.12 suljettu</li><li>Pe 25.12 suljettu</li>
<li>La 26.12 klo 11.00-18.00</li><li>To 31.12 klo 06.00-18.00</li>
<li>Pe 1.1 suljettu</li><li>Ke 6.1 klo 11.00-18.00</li></ul>
<p>Arkipyhinä noudatamme sunnuntain aukioloaikoja. Kahvio on avoinna uimahallin kanssa samaan aikaan.</p>
<p><strong>Lipunmyynti loppuu tunti ennen sulkemisaikaa.</strong> Uintiaika päättyy 20 minuuttia ennen sulkemisaikaa.</p></main>`;

const finnishKouvolaExceptionsHtml = `<main>
<p>Tilavarausyksikkö on suljettu 21.-27.12.2026</p>
<h2>Inkeroisten uimahalli</h2><table>
<tr><th>Päivä</th><th>Avoinna/suljettu</th></tr>
<tr><td>6.12.2026</td><td>suljettu</td></tr><tr><td>23.12.2026</td><td>klo 6-16</td></tr>
<tr><td>24.12.2026</td><td>suljettu</td></tr><tr><td>25.12.2026</td><td>suljettu</td></tr>
<tr><td>26.12.2026</td><td>klo 10-17</td></tr><tr><td>31.12.2026</td><td>klo 6-16</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td></tr><tr><td>6.1.2027</td><td>klo 10-17</td></tr></table>
<h2>Kuusankosken uimahalli</h2><table>
<tr><th>Päivä</th><th>Avoinna/suljettu</th></tr>
<tr><td>6.12.2026</td><td>suljettu</td></tr><tr><td>23.12.2026</td><td>klo 6-16</td></tr>
<tr><td>24.12.2026</td><td>suljettu</td></tr><tr><td>25.12.2026</td><td>suljettu</td></tr>
<tr><td>26.12.2026</td><td>klo 11-18</td></tr><tr><td>31.12.2026</td><td>klo 6-16</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td></tr><tr><td>6.1.2027</td><td>klo 11-18</td></tr></table>
<h2>Valkealan uimahalli ja rantasauna</h2><table>
<tr><th>Päivä</th><th>Uimahalli</th><th>Rantasauna</th></tr>
<tr><td>6.12.2026</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>23.12.2026</td><td>klo 6-16</td><td>klo 11-15.30</td></tr>
<tr><td>24.12.2026</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>25.12.2026</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>26.12.2026</td><td>klo 11-18</td><td>klo 13-17.30 (18-20.30)</td></tr>
<tr><td>31.12.2026</td><td>klo 8-16</td><td>klo 11-15.30</td></tr>
<tr><td>1.1.2027</td><td>suljettu</td><td>suljettu</td></tr>
<tr><td>6.1.2027</td><td>klo 11-18</td><td>klo 13-17.30</td></tr></table>
<p>La–su klo 18.00 alkaen saunaa lämmittävät Likolammen talviuimarit, jolloin käynti tapahtuu P-paikan puoleisesta ovesta.</p>
<h2>Kuusankosken Urheilutalo</h2>
<h3>Vuosittain toistuvat käyttöaikarajoitukset</h3>
<p>Koulujen liikuntasalit ovat suljettu koulujen loma-aikoina (talviloma vk 9, kesäloma, syysloma vk 43, joululoma)</p>
<p><strong>uudenvuodenpäivä</strong>: kaikki tilat suljettu</p>
<p><strong>loppiainen:</strong> sunnuntaiaukioloajat</p>
<p><strong>pitkäperjantai</strong>: kaikki tilat suljettu</p>
<p><strong>lauantai</strong>: sunnuntaiaukioloajat</p>
<p><strong>pääsiäissunnuntai</strong>: sunnuntaiaukioloajat</p>
<p><strong>toinen pääsiäispäivä:</strong> kaikki tilat suljettu</p>
<p><strong>vapunaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p><strong>vapunpäivä:</strong> kaikki tilat suljettu</p>
<p><strong>helatorstai:</strong> sunnuntaiaukioloajat</p>
<p><strong>juhannuksen aatonaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p><strong>juhannus (pe-su):</strong> kaikki tilat suljettu</p>
<p><strong>pyhäinpäivä:</strong> sunnuntaiaukioloajat</p>
<p><strong>itsenäisyyspäivä:</strong> kaikki tilat suljettu</p>
<p><strong>jouluaatonaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p><strong>jouluaatto ja joulupäivä:</strong> kaikki tilat suljettu</p>
<p><strong>tapaninpäivä:</strong> sunnuntaiaukioloajat</p>
<p><strong>uudenvuodenaatto:</strong> kaikki tilat suljetaan viimeistään klo 16</p>
<p>Päivitetty 27.11.2026</p></main>`;

const finnishKouvolaHall = week => `<main><h2>Aukioloajat</h2>
${week.map(line => `<p>${line}</p>`).join("")}
<p><a>Poikkeavat aukioloajat liikuntatilojen käyttöaikarajoitukset -sivulla</a></p>
<ul><li>Kassa menee kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista.</li>
<li>Uintiaika pukeutumisineen on 1,5 tuntia.</li></ul></main>`;
const finnishInkeroinenHallHtml = finnishKouvolaHall(["ma 13.00 – 21.00", "ti 6.00 – 21.00", "ke 6.00 – 21.00", "to 6.00 – 21.00", "pe 13.00 – 21.00", "la 10.00 – 17.00", "su 10.00 – 17.00"]);
const finnishKuusankoskiHallHtml = finnishKouvolaHall(["ma 6.00 – 21.00", "ti 13.00 – 21.00", "ke 6.00 – 21.00", "to 6.00 – 21.00", "pe 14.00 – 21.00", "la 10.00 – 18.00", "su 11.00 – 18.00"]);

const finnishSaloHtml = `<main><h2>Poikkeavat aukioloajat</h2><ul>
<li>6.12. suljettu, itsenäisyyspäivä</li>
<li>18.12. Uimahalli suljetaan klo 17, kassa klo 16. Joulusauna klo 19-22 (liput ennakkoon uimahallin kassalta 1.12 alkaen).</li>
<li>23.12. klo 12-18</li><li>24.-26.12. suljettu, joulu</li>
<li>31.12. avoinna klo 6-14</li><li>1.1.2027 suljettu, uusivuosi</li>
<li>6.1.2027 suljettu loppiainen</li></ul>
<p>Kassa suljetaan aina tuntia ennen sulkemisaikaa.</p>
<h2>Aukioloajat</h2><p>Uimahallin kassa suljetaan tuntia ennen hallin sulkemisaikaa.</p><ul>
<li>Ma, ti, to ja pe 6.00-21.00</li><li>Ke 12.00-20.00</li><li>La ja su 11.00-18.00</li>
<li>Kuntosalilla ja altailla harjoitteluaika päättyy puoli tuntia ennen hallin sulkemista. Harjoitteluaika on 2,5 tuntia.</li></ul>
<h2>Uimahallin esteettömyystiedot</h2>
<ul><li>Ma klo 07.00-07.30</li><li>Ke klo 15.00-15.30</li><li>To klo 08.00-08.30</li></ul>
<p>Tiedote 2.12.2026: Salon uimahallin peseytymistilojen suihkuvesista on löytynyt legionellabakteereja</p></main>`;

const finnishFetch = pages => async url => {
  if (!Object.hasOwn(pages, url)) throw new Error(`fetch failed for ${url}`);
  return { ok: true, status: 200, headers: { get: () => null }, text: async () => pages[url] };
};
const finnishPages = {
  "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/lahden-uimahalli/": finnishLahtiHtml,
  "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-yhteystiedot-ja-aukioloajat/": finnishTuusulaHtml,
  "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/inkeroisten-uimahalli/": finnishInkeroinenHallHtml,
  "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/kuusankosken-uimahalli/": finnishKuusankoskiHallHtml,
  "https://www.kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/": finnishKouvolaExceptionsHtml,
  "https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/": finnishSaloHtml,
};
const finnishNow = new Date("2026-12-08T17:00:00Z");

test("Finnish wiring registry covers the validated venues", async () => {
  const snapshot = await pilot("fi");
  const ids = new Set(snapshot.facilities.map(facility => facility.id));
  assert.ok(finnishPools.length >= 90, "Finnish registry lost reviewed coverage");
  assert.equal(finnishPools.filter(entry => entry.id === "fi-saarijarven-uimahalli" && typeof entry.extra === "function").length, 1);
  assert.equal(new Set(finnishPools.map(entry => entry.id)).size, finnishPools.length);
  for (const entry of finnishPools) {
    assert.ok(ids.has(entry.id), entry.id);
    assert.equal(typeof entry.url, "string");
    assert.match(entry.url, /^https:\/\//u);
    assert.equal(typeof entry.parse, "function");
    if (entry.extraUrl) assert.match(entry.extraUrl, /^https:\/\//u);
  }
  // These venues use a direct supplemental page URL.
  assert.deepEqual(finnishPools.filter(entry => entry.extraUrl).map(entry => entry.id).sort(), [
    "fi-aanekosken-uimahalli-vesivelho",
    "fi-aisti-sauna-spa",
    "fi-alavuden-uimahalli",
    "fi-apian-sauna-valkeakoski",
    "fi-apparan-rantasauna-hameenlinna",
    "fi-arctic-forest-spa-rovaniemi",
    "fi-arctic-sauna-world",
    "fi-aurinkolahden-talviuintipaikka-helsinki",
    "fi-aurlahden-sauna-lohja",
    "fi-bodom-bar-sauna",
    "fi-falkinkosken-sauna-nousiainen",
    "fi-haikon-kylpyla",
    "fi-haimion-vapaasauna-uusikaupunki",
    "fi-hameenlinnan-uimahalli",
    "fi-hanikan-talviuintipaikka-espoo",
    "fi-harjanvatsan-talviuintipaikka-salo",
    "fi-harkon-sauna-tohmajarvi",
    "fi-haukilahden-talviuintipaikka-espoo",
    "fi-imatran-kylpyla",
    "fi-inkeroisten-uimahalli",
    "fi-iso-sauna-loppi",
    "fi-jatkankampan-savusauna",
    "fi-jollasrannan-sauna-ja-avanto-helsinki",
    "fi-kaarinan-uimahalli",
    "fi-kairosmaja-sauna-pelkosenniemi",
    "fi-kakarlammen-talviuintipaikka",
    "fi-kakola-spa",
    "fi-kallvikin-talviuintipaikka-espoo",
    "fi-kankaanpaan-uimahalli",
    "fi-katinkullan-kylpyla",
    "fi-kaunissaaren-niemen-sauna-helsinki",
    "fi-kaunissaaren-perhesauna-helsinki",
    "fi-kaupinojan-sauna-tampere",
    "fi-kavalton-tilan-savusauna-kaarina",
    "fi-keinonkankaan-maauimala",
    "fi-kemijarven-uimahalli-poukama",
    "fi-kemin-uimahalli",
    "fi-kilon-uimahalli",
    "fi-kiteen-uimahalli-vespeli",
    "fi-kivenlahden-talviuintipaikka-espoo",
    "fi-kivirannan-sauna-punkalaidun",
    "fi-klipunkarin-sauna-kustavi",
    "fi-klobbenin-talviuintipaikka-espoo",
    "fi-koivurannan-saunalautta-oulu",
    "fi-kontiolahden-avantouimarit",
    "fi-kristiinankaupungin-uimahalli",
    "fi-kruunupuiston-kylpyla",
    "fi-kumpulan-maauimala",
    "fi-kuopion-saana",
    "fi-kuusankosken-uimahalli",
    "fi-kuusijarven-saunat-vantaa",
    "fi-kuusijarven-talviuimapaikka",
    "fi-kuusjoen-sauna-salo",
    "fi-laajalahden-talviuintipaikka-espoo",
    "fi-laaksolahden-talviuintipaikka-espoo",
    "fi-laguuni-keilaniemi",
    "fi-laguuni-mustikkamaa-talviuintipaikka",
    "fi-laihian-uimahalli",
    "fi-lainesauna",
    "fi-lakeuden-avantouimarit-seinajoki",
    "fi-lammin-uimahalli",
    "fi-lampila-jyvaskyla",
    "fi-lapinlahden-sauna-helsinki",
    "fi-lappeenrannan-uimahalli",
    "fi-lauritsalan-uimahalli",
    "fi-lauteet-hameenlinna",
    "fi-leivonmaen-uimahalli",
    "fi-lempee-sauna-lempaala",
    "fi-lempoisten-uimala-ja-avanto-lempaala",
    "fi-levi-hotel-spa",
    "fi-lieksan-uimahalli",
    "fi-loimaan-virkistysuimala-vesihovi",
    "fi-loylykontti-espoo",
    "fi-loylykontti-laaksolahti",
    "fi-loylykontti-matinkyla-espoo",
    "fi-loylykontti-sornainen-helsinki",
    "fi-loylykontti-tahko-kuopio",
    "fi-loylykontti-tuira-oulu",
    "fi-lylyn-pisara",
    "fi-marynummen-talviuintipaikka-salo",
    "fi-maskun-jaakarhut",
    "fi-matinkylan-talviuintipaikka-espoo",
    "fi-metsakylpyla-lahde-tahko",
    "fi-metsalehdon-sauna-uusikaupunki",
    "fi-monninkylan-maauimala",
    "fi-munkkiniemen-talviuintipaikka-helsinki",
    "fi-myllysaaren-sauna-lappeenranta",
    "fi-naantalin-kylpyla",
    "fi-naarjarven-talviuintipaikka-salo",
    "fi-nakkilan-verstaan-avantosauna",
    "fi-niksaaren-talviuintipaikka-salo",
    "fi-niskalammen-rantasauna-puumala",
    "fi-nivalan-uimahalli-uikko",
    "fi-nokian-uimahalli",
    "fi-ohrasaaren-sauna-sysma",
    "fi-oittaan-talviuintipaikka-espoo",
    "fi-olarin-uimahalli",
    "fi-olosauna",
    "fi-paasauna-ahtari",
    "fi-porin-maauimala",
    "fi-porvoon-uimahalli",
    "fi-puuhamaan-vesipuisto",
    "fi-rajaportin-sauna-tampere",
    "fi-rantasauna-iitti",
    "fi-rauhaniemen-kansankylpyla-tampere",
    "fi-rayskalan-avantouintisauna-loppi",
    "fi-rovaniemi-sauna-world",
    "fi-rukatonttu-kuusamo",
    "fi-ruostejarven-sauna-tammela",
    "fi-rusutjarven-talviuintipaikka-tuusula",
    "fi-sannan-sauna-helsinki",
    "fi-santtion-talviuintipaikka-uusikaupunki",
    "fi-satamakonttorin-sauna-kemi",
    "fi-saunalaituri-hoyry-uusikaupunki",
    "fi-saunaravintola-flou-tampere",
    "fi-saunaravintola-kaarna-kaarina",
    "fi-saunaravintola-kaihu-mikkeli",
    "fi-saunaravintola-kuuma-tampere",
    "fi-savusauna-alavieska",
    "fi-seinajoen-uimahalli",
    "fi-someron-uimahalli-loiske",
    "fi-sotainvalidien-sauna-helsinki",
    "fi-st-george-care",
    "fi-stansvikin-kartanon-rantasauna-helsinki",
    "fi-suolahden-uimahalli",
    "fi-tampereen-maauimala",
    "fi-tampereen-uintikeskus",
    "fi-tervakosken-uimahalli",
    "fi-tervanokan-sauna",
    "fi-tornion-uimahalli-kylpyla",
    "fi-tropiclandia",
    "fi-turun-jukupark",
    "fi-tykkimaen-sauna-kouvola",
    "fi-tyrskyvuoren-talviuintipaikka-espoo",
    "fi-uimahalli-vesihiisi",
    "fi-uimastadion-maauimala",
    "fi-ukkohallan-saunamaailma-hyrynsalmi",
    "fi-urheilupuiston-uimahalli",
    "fi-uunisaaren-sauna-helsinki",
    "fi-valasrannan-talviuintipaikka",
    "fi-valkealatalon-uimahalli",
    "fi-varkauden-avantouintipaikka",
    "fi-vartiokylan-talviuintipaikka-helsinki",
    "fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo",
    "fi-vasatokan-avantosauna-inari",
    "fi-veeranrannan-avantouintisauna",
    "fi-veittijarven-sauna-ylojarvi",
    "fi-vesiliikuntakeskus-sampola",
    "fi-vesipuisto-serena",
    "fi-vetokannaksen-talviuimapaikka",
    "fi-virkistyshotelli-yyteri",
    "fi-visulahden-vesipuisto",
    "fi-vuokatin-uimahalli",
    "fi-westendin-talviuintipaikka-espoo",
    "fi-xo-center-spa",
  ]);
});

test("Both Kotka collectors use the reviewed venue URLs", async () => {
  const snapshot = await pilot("fi");
  const ids = new Set(snapshot.facilities.map(facility => facility.id));
  for (const id of ["fi-kotkan-uimala-katariina", "fi-karhulan-uimahalli"]) {
    assert.ok(ids.has(id), id);
    const route = finnishPools.find(entry=>entry.id===id);
    const section = snapshot.facilities.find(f=>f.id===id).sections[0];
    assert.equal(route.url,section.sources.hours.url,id);
    assert.equal(new URL(route.url).hostname,"www.kotka.fi");
  }
});

test("Finnish wiring does not double-wire venues an existing prepare branch already handles", () => {
  // Espoo + Vantaa city pools (finnishCity) and the three Oulu halls stay
  // on the pre-existing branches in prepare-nordic-catalogue.mjs.
  for (const id of ["fi-espoonlahden-uimahalli", "fi-keski-espoon-uimahalli", "fi-leppavaaran-uimahalli",
    "fi-matinkylan-uimahalli", "fi-hakunilan-uimahalli", "fi-korson-uimahalli", "fi-martinlaakson-uimahalli",
    "fi-myyrmaen-uimahalli", "fi-tikkurilan-uimahalli", "fi-linnanmaan-uimahalli", "fi-raatin-uimahalli",
    "fi-haukiputaan-uimahalli-vesi-jatuli"]) {
    assert.ok(!finnishPools.some(entry => entry.id === id), id);
  }
});

test("Finnish refresh publishes the Lahti and Tuusula weeks and stamps the check", async () => {
  const snapshot = await pilot("fi");
  const facilities = snapshot.facilities.filter(facility => ["fi-lahden-uimahalli", "fi-tuusulan-uimahalli"].includes(facility.id));
  assert.equal(facilities.length, 2);
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: finnishNow, fetchImpl: finnishFetch(finnishPages), report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  const lahti = byId.get("fi-lahden-uimahalli");
  assert.deepEqual(lahti.hours[0].week[0], [{ start: 810, end: 1230 }]);
  assert.deepEqual(lahti.hours[0].week[1], [{ start: 360, end: 1230 }]);
  assert.deepEqual(lahti.exceptions.find(entry => entry.from === "2026-12-23" && entry.kind === "swim").intervals, [{ start: 780, end: 990 }]);
  assert.equal(lahti.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  const tuusula = byId.get("fi-tuusulan-uimahalli");
  assert.deepEqual(tuusula.hours[0].week[0], [{ start: 360, end: 1240 }]);
  assert.deepEqual(tuusula.hours[0].week[2], [{ start: 660, end: 1240 }]);
  assert.deepEqual(tuusula.exceptions.find(entry => entry.from === "2026-12-24" && entry.kind === "swim").intervals, []);
  assert.equal(tuusula.sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
});

test("Finnish refresh keeps last-good hours when one venue fails and others still refresh", async () => {
  const snapshot = await pilot("fi");
  const ids = ["fi-lahden-uimahalli", "fi-tuusulan-uimahalli", "fi-inkeroisten-uimahalli", "fi-kuusankosken-uimahalli"];
  const facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const messages = [];
  // Lahti's fetch fails; the other three must still refresh.
  const fetchImpl = async url => {
    if (url.includes("lahti.fi")) throw new Error("fetch failed");
    return finnishFetch(finnishPages)(url);
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: finnishNow, fetchImpl, report: message => messages.push(message),
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(byId.get("fi-lahden-uimahalli"), prior.get("fi-lahden-uimahalli"));
  assert.equal(byId.get("fi-lahden-uimahalli").sources.hours.checkedAt, prior.get("fi-lahden-uimahalli").sources.hours.checkedAt);
  assert.deepEqual(byId.get("fi-tuusulan-uimahalli").hours[0].week[0], [{ start: 360, end: 1240 }]);
  assert.deepEqual(byId.get("fi-inkeroisten-uimahalli").hours[0].week[0], [{ start: 780, end: 1230 }]);
  assert.deepEqual(byId.get("fi-kuusankosken-uimahalli").hours[0].week[1], [{ start: 780, end: 1230 }]);
  const timetableFailures = messages.filter(message => !message.includes(" · filters · "));
  assert.equal(timetableFailures.length, 1);
  assert.match(timetableFailures[0], /Lahden uimahalli.*fetch failed/u);
});

test("Finnish extraUrl venue refreshes only when both fetches succeed", async () => {
  const snapshot = await pilot("fi");
  // Four venues, one of them failing.
  const ids = ["fi-inkeroisten-uimahalli", "fi-salon-uimahalli", "fi-lahden-uimahalli", "fi-tuusulan-uimahalli"];
  const facilities = snapshot.facilities.filter(facility => ids.includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: finnishNow, fetchImpl: finnishFetch(finnishPages), report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  // The shared Kouvola exceptions table supplies the 23.12 swim hours —
  // proof the second page was fetched and passed through.
  assert.deepEqual(byId.get("fi-inkeroisten-uimahalli").hours[0].week[0], [{ start: 780, end: 1230 }]);
  assert.deepEqual(byId.get("fi-inkeroisten-uimahalli").exceptions.find(entry => entry.from === "2026-12-23" && entry.kind === "swim").intervals, [{ start: 360, end: 930 }]);
  assert.equal(byId.get("fi-inkeroisten-uimahalli").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  // The exceptions page failing fails the venue: last-good hours stay
  // verbatim while the single-page venues still refresh.
  const failingFetch = async url => {
    if (url === "https://www.kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/") throw new Error("fetch failed");
    return finnishFetch(finnishPages)(url);
  };
  const failed = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: finnishNow, fetchImpl: failingFetch, report: () => {},
  });
  const failedById = new Map(failed.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(failedById.get("fi-inkeroisten-uimahalli"), prior.get("fi-inkeroisten-uimahalli"));
  assert.deepEqual(failedById.get("fi-tuusulan-uimahalli").hours[0].week[0], [{ start: 360, end: 1240 }]);
  assert.deepEqual(failedById.get("fi-lahden-uimahalli").hours[0].week[0], [{ start: 810, end: 1230 }]);
  assert.equal(failedById.get("fi-salon-uimahalli").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
});

test("Finnish refresh publishes a low-coverage run: the refreshed venue updates, failed venues keep last-good hours", async () => {
  const snapshot = await pilot("fi");
  const facilities = snapshot.facilities.filter(facility =>
    ["fi-lahden-uimahalli", "fi-tuusulan-uimahalli", "fi-inkeroisten-uimahalli", "fi-kuusankosken-uimahalli"].includes(facility.id));
  assert.equal(facilities.length, 4);
  const prior = new Map(facilities.map(facility => [facility.id, structuredClone(facility.sections[0])]));
  // Only Lahti's fetch succeeds (1 of 4 refreshed): no coverage
  // threshold in the live refresh, so the run still returns a candidate.
  const fetchImpl = async url => {
    if (url.includes("lahti.fi")) return finnishFetch(finnishPages)(url);
    throw new Error("fetch failed");
  };
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: finnishNow, fetchImpl, report: () => {},
  });
  const byId = new Map(result.facilities.map(facility => [facility.id, facility.sections[0]]));
  assert.deepEqual(byId.get("fi-lahden-uimahalli").hours[0].week[0], [{ start: 810, end: 1230 }]);
  assert.equal(byId.get("fi-lahden-uimahalli").sources.hours.checkedAt, "2026-12-08T17:00:00.000Z");
  for (const id of ["fi-tuusulan-uimahalli", "fi-inkeroisten-uimahalli", "fi-kuusankosken-uimahalli"]) {
    assert.deepEqual(byId.get(id), prior.get(id));
    assert.equal(byId.get(id).sources.hours.checkedAt, prior.get(id).sources.hours.checkedAt);
  }
});

test("Finnish reviewed admission fills only a missing, matching section and preserves price evidence", async () => {
  const snapshot = await pilot("fi");
  const facility = snapshot.facilities.find(f => f.id === "fi-flamingo-spa");
  const reviewedSeed = { ...snapshot, cardThumbnails: undefined, facilities: [facility] };
  const prior = structuredClone(reviewedSeed);
  const [spa, water] = prior.facilities[0].sections;
  delete water.admission;
  spa.admission[0].prices = ["Previously verified tariff"];
  const refresh = seed => refreshNordicCatalogue(prior, { reviewedSeed: seed,
    now: new Date("2026-12-13T10:00:00Z"), canStartSource: () => false });
  const result = await refresh(reviewedSeed);
  const [updatedSpa, updatedWater] = result.facilities[0].sections;
  assert.deepEqual(updatedSpa.admission, spa.admission);
  assert.deepEqual(updatedWater.admission, facility.sections[1].admission);
  assert.ok(updatedWater.admission.length);
  assert.equal(water.admission, undefined);
  for (const change of [
    f => { f.name = "Other venue"; },
    f => { f.sections[1].name = "Other section"; },
    f => { f.sections[1].admission[0].checkedAt = "2027-01-01T10:00:00Z"; },
  ]) {
    const seed = structuredClone(reviewedSeed);
    change(seed.facilities[0]);
    assert.equal((await refresh(seed)).facilities[0].sections[1].admission, undefined);
  }
});

async function danishRegionPages(t, at) {
  const directory = await mkdtemp(join(tmpdir(), "swim-danish-regions-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const dist = pathToFileURL(directory + "/");
  const locations = [];
  const snapshot = await pilot("dk");
  snapshot.facilities = snapshot.facilities.filter(facility => facility.sections.some(section => section.spaSource));
  await publishMarketPages({ dist, template: await readFile(new URL("../index.html", import.meta.url), "utf8"),
    base: "/", site: "https://swim.voltura.se", revision: "test", catalogue: { facilities: [] }, locations,
    production: true, now: new Date(at), catalogues: [{ market: "dk", snapshot, pilot: false }] });
  return { read: path => readFile(new URL(path + "index.html", dist), "utf8"), locations };
}

test("Danish spa headings use the requested Copenhagen build date for each regional name", async t => {
  for (const [at, region, name] of [["2026-12-31T22:59Z", "084", "Region Hovedstaden"], ["2026-12-31T23:00Z", "086", "Region Østdanmark"]]) {
    const { read, locations } = await danishRegionPages(t, at);
    for (const prefix of ["dk/", "dk/da/"]) {
      const path = prefix + "spas/" + region + "/";
      const html = await read(path);
      assert.ok(html.match(/<h1>(.*)<\/h1>/u)[1].includes(name), path);
      assert.ok(html.match(/<title>(.*)<\/title>/u)[1].includes(name), path);
      assert.ok(locations.includes("https://swim.voltura.se/" + path));
    }
  }
});

test("Danish builds keep region and spa links reachable on either side of the Copenhagen change", async t => {
  for (const [at, inactive, active] of [["2026-12-31T22:59Z", ["086"], ["084", "085"]],
    ["2026-12-31T23:00Z", ["084", "085"], ["086"]]]) {
    const { read, locations } = await danishRegionPages(t, at);
    for (const prefix of ["dk/", "dk/da/"]) for (const kind of ["regions/", "spas/"]) {
      const index = await read(prefix + kind + (kind === "spas/" ? "regions/" : ""));
      for (const obsolete of inactive) {
        const path = prefix + kind + obsolete + "/";
        const html = await read(path);
        assert.ok(html.includes('name="robots" content="noindex"'));
        assert.ok(!locations.includes("https://swim.voltura.se/" + path));
        assert.ok(!index.includes('href="/' + path + '"'));
        for (const id of active) {
          const link = 'href="/' + prefix + kind + id + '/"';
          assert.ok(index.includes(link));
          assert.ok(html.includes(link));
        }
      }
    }
  }
});
