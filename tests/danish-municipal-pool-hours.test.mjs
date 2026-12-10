import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { esbjergPoolUrl, hjoerringPoolUrl, parseEsbjergPool, parseHjoerringPool, parseSonderborgPool, parseViborgPool, sonderborgPoolUrl, viborgPoolUrl } from "../scripts/danish-municipal-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
// Sønderborg fixture mirrors the live Divi page (raw HTML fetched
// 2026-12-09): no <main>, an "Aktuelt" Christmas notice, then the
// hours h3 with <p><strong>Day</strong></p> + <ul><li> lines. Monday
// is listed as closed, and the notice adds Wednesday morning swim
// from 1 Jan 2027.
const sonderborgHtml = `<div><h3>Aktuelt</h3><p><strong>Åbningstider i juleferien:</strong></p><p>Humlehøj Svømmehal holder offentligt åbent mandag til onsdag i uge 52 kl. 08.00–17.00.</p><p>Herefter holder svømmehallen lukket fra og med 24. december 2026 til og med 1. januar 2027.</p><p>Normal åbningstid genoptages fra lørdag den 2. januar 2027. Fra d. 1. januar 2027 vil der fremover være morgensvømning for offentligheden mandage, onsdage og fredage kl. 06.00 - 07.45.</p><p>Søndag d. 24.01.2027 afholdes der svømmestævne i Humlehøj svømmehal, hvorfor der er lukket for offentlig svømning.</p><h3>Åbningstider for offentligheden</h3><div><p><strong>Mandag</strong></p><ul><li>Lukket pga. foreningsaktiviteter</li></ul><p><strong>Tirsdag</strong></p><ul><li>Kl. 06.00 – 07.45: Åbent for alle</li><li>Kl. 14.00 – 20.00: Åbent for alle (i tidsrummet 17.00 – 20.00 er kun 2 svømmebaner åbne)</li></ul><p><strong>Onsdag</strong></p><ul><li>Kl. 14.00 – 16.30: Åbent for alle</li></ul><p><strong>Torsdag</strong></p><ul><li>Kl. 06.00 – 07.45: Åbent for alle</li><li>Kl. 14.00 – 21.30: Åbent for alle (i tidsrummet 17.00 – 20.00 er kun 2 svømmebaner åbne)</li></ul><p><strong>Fredag</strong></p><ul><li>Kl. 06.00 – 07.45: Åbent for alle</li><li>Kl. 11.00 – 16.00: Åbent for alle</li></ul><p><strong>Lørdag</strong></p><ul><li>Kl. 08.30 – 16.30: Åbent for alle</li></ul><p><strong>Søndag</strong></p><ul><li>Kl. 09.00 – 13.00: Åbent for alle</li></ul><p>Sidste indgang 1 time før lukketid. Opkald af vandet 15 min. før lukketid. Omklædningsrum skal forlades 15 min. efter sidste opkald.</p></div></div>`;
// Esbjerg fixture mirrors the live Elementor page (raw HTML fetched
// 2026-12-09): price-list items under the Hverdage / Weekender og
// helligdage headings, then the dated holiday lists.
const esbjergItem = (title, price) => `<li class="elementor-price-list-item"><span class="elementor-price-list-title">${title}</span><span class="elementor-price-list-price">${price}</span></li>`;
const esbjergWaterOut = '<p>Man bliver kaldt op af bassinerne 20 minutter før lukketid.</p>';
const esbjergClock = `<script>
  holidays[today.year + '-01-01'] = '11:00-18:00';
  holidays[today.year + '-12-24'] = '06:00-13:00';
  holidays[today.year + '-12-25'] = '09:00-18:00';
  holidays[today.year + '-12-26'] = '09:00-18:00';
  holidays[today.year + '-12-31'] = '06:00-13:00';
</script>`;
const esbjergHtml = `<meta property="article:modified_time" content="2026-10-21T07:22:37+00:00"><main>${esbjergWaterOut}${esbjergWaterOut}${esbjergClock}<h1>Åbningstider i Svømmestadion Danmark</h1><h2>Åbningstider</h2><h3>Hverdage</h3><ul class="elementor-price-list">${esbjergItem("Mandag - torsdag", "kl. 06.00 - 21.00")}${esbjergItem("Fredag", "kl. 06.00 - 18.00")}</ul><h3>Weekender og helligdage</h3><ul class="elementor-price-list">${esbjergItem("Lørdage, søn- og helligdage", "kl. 09.00 - 18.00")}</ul><h3>Vi har åben som normalt i Vinterferien og Efterårsferien</h3><h3>OBS</h3><h2>Åbningstider Helligdage</h2><h3>Påskeugen</h3><ul class="elementor-price-list">${esbjergItem("Mandag", "kl. 06.00 - 21.00")}${esbjergItem("Tirsdag", "kl. 06.00 - 21.00")}${esbjergItem("Onsdag", "kl. 06.00 - 21.00")}${esbjergItem("Skærtorsdag", "kl. 09.00 - 18.00")}${esbjergItem("Langfredag", "kl. 09.00 - 18.00")}${esbjergItem("Lørdag", "kl. 09.00 - 18.00")}${esbjergItem("Påskedag", "kl. 09.00 - 18.00")}${esbjergItem("2. Påskedag", "kl. 09.00 - 18.00")}</ul><h3>Kr. Himmelfart</h3><ul class="elementor-price-list">${esbjergItem("Torsdag", "kl. 09.00 - 18.00")}${esbjergItem("Fredag", "kl. 06.00 - 18.00")}</ul><h3>Pinsen</h3><ul class="elementor-price-list">${esbjergItem("Pinsedag", "kl. 09.00 - 18.00")}${esbjergItem("2. Pinsedag", "kl. 09.00 - 18.00")}</ul><h3>Åbningstider jul</h3><ul class="elementor-price-list">${esbjergItem("23.12", "kl. 06.00 - 21.00")}${esbjergItem("24.12", "kl. 06.00 - 13.00")}${esbjergItem("25.12", "kl. 09.00 - 18.00")}${esbjergItem("26.12", "kl. 09.00 - 18.00")}${esbjergItem("27.12", "kl. 09.00 - 18.00")}${esbjergItem("28.12", "kl. 06.00 - 21.00")}${esbjergItem("29.12", "kl. 06.00 - 21.00")}${esbjergItem("30.12", "kl. 06.00 - 21.00")}${esbjergItem("31.12", "kl. 06.00 - 13.00")}${esbjergItem("01.01", "kl. 11.00 - 18.00")}</ul></main>`;
// Hjørring fixture mirrors the live page (raw HTML fetched 2026-12-09):
// the full week is a table in the "Almindelige Åbningstider" section,
// Thursday twice, "Søn- og helligdage" last, morning-swim lines below.
const hjoerringHtml = `<div><h1>Åbningstider &amp; priser | Vandhuset Hjørring</h1><div class="section"><div class="section-header"><h2><span>Almindelige Åbningstider</span></h2></div><div class="section-body"><table><tbody><tr><td>Mandag</td><td>kl. 06.00 - 21.00</td></tr><tr><td>Tirsdag</td><td>kl. 06.00 - 21.00</td></tr><tr><td>Onsdag</td><td>kl. 06.00 - 21.00</td></tr><tr><td>Torsdag</td><td>kl. 06.00 - 20.00</td></tr><tr><td>Torsdag</td><td>kl. 20.00 - 22.00 Voksenaften* (adgangskrav min. 16 år)</td></tr><tr><td>Fredag</td><td>kl. 06.00 - 18.00</td></tr><tr><td>Lørdag</td><td>kl. 07.00 - 16.00</td></tr><tr><td>Søn- og helligdage</td><td>kl. 10.00 - 16.00</td></tr></tbody></table><div><strong><em>Morgensvømning mandag til torsdag kl. 06:00 - 08:00</em></strong></div><div><strong><em>Fredag kl. 06:00 - 10:00</em></strong></div><div><strong><em>Lørdag kl. 07:00 - 09:00</em></strong></div></div></div></div>`;
// Viborg fixture mirrors the live page (raw HTML fetched 2026-12-09):
// the labelled swim-hall table, the closure sentence, and the
// unlabelled summary table (Wednesday 06-20 there, 06.00-21.00 in
// the detailed table — the detailed table wins).
const viborgHtml = `<main><h1>Viborg Svømmehal</h1><p>I Viborg Svømmehal har vi, som udgangspunkt, åbent alle årets dage, bortset fra den 24. 25. og 31. december samt den 1. januar.</p><table><tr><th>Ugedag</th><th>Åbningstider Svømmehallen (Husk at der bliver kaldt op af vandet 15 min. før lukketid)</th><th>Åbningstider Saunahytte og udendørs wellnessområde</th></tr><tr><td>Mandag</td><td>Kl. 10.00-20.00</td><td>Kl. 10.00-19.00</td></tr><tr><td>Tirsdag</td><td>Kl. 06.00-21.00 (OBS. Stillesvømning kl. 18.00-20.30)</td><td>Kl. 06.00-20.30*</td></tr><tr><td>Onsdag</td><td>Kl. 06.00-21.00 (H2Onsdag kl. 17.00-20.30)</td><td>Kl. 06.00-20.30*</td></tr><tr><td>Torsdag</td><td>Kl. 06.00-21.00 (OBS. Stillesvømning kl. 18.00-20.30)</td><td>Kl. 06.00-20.30*</td></tr><tr><td>Fredag</td><td>Kl. 10.00-18.00</td><td>Kl. 10.00-17.00</td></tr><tr><td>Lørdag, søndag, helligdag og skoleferie</td><td>kl. 09.00-17.00</td><td>kl. 09.00-16.00</td></tr></table><table><tr><td>Mandag</td><td>10-20</td></tr><tr><td>Tirsdag</td><td>06-21</td></tr><tr><td>Onsdag</td><td>06-20</td></tr><tr><td>Torsdag</td><td>06-21</td></tr><tr><td>Fredag</td><td>10-18</td></tr><tr><td>Lørdag</td><td>09-17</td></tr><tr><td>Søndag</td><td>09-17</td></tr></table></main>`;

test("Danish URL helpers map the four reviewed halls", () => {
  assert.equal(sonderborgPoolUrl("dk-humlehoej-svoemmehal"), "https://sonderborg.dk/kultur/svoemmehal/");
  assert.equal(esbjergPoolUrl("dk-svoemmestadion-danmark"), "https://svdk.dk/aabningstider-svdk/");
  assert.equal(hjoerringPoolUrl("dk-vandhuset-hjoerring"), "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser");
  assert.equal(viborgPoolUrl("dk-viborg-svoemmehal"), "https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/");
  assert.equal(sonderborgPoolUrl("dk-viborg-svoemmehal"), undefined);
});

test("Sønderborg parser returns two windows (Wednesday gains morning swim 1 Jan) and the Christmas exceptions", () => {
  const { hours, exceptions } = parseSonderborgPool(sonderborgHtml, source, "dk-humlehoej-svoemmehal");
  assert.equal(hours.length, 2);
  const [before, after] = hours;
  assert.equal(before.kind, "swim");
  assert.equal(before.validFrom, "2026-12-08");
  assert.equal(before.validTo, "2026-12-31");
  assert.equal(after.validFrom, "2027-01-02");
  assert.equal(after.validTo, "2027-01-31");
  assert.deepEqual(before.week[0], []);
  assert.deepEqual(before.week[1], [{ start: 360, end: 465 }, { start: 840, end: 1200 }]);
  assert.deepEqual(before.week[2], [{ start: 840, end: 990 }]);
  assert.deepEqual(after.week[2], [{ start: 360, end: 465 }, { start: 840, end: 990 }]);
  assert.deepEqual(before.week[5], [{ start: 510, end: 990 }]);
  assert.equal(exceptions.length, 13);
  assert.deepEqual(exceptions[0], { from: "2026-12-21", to: "2026-12-21", kind: "swim", intervals: [{ start: 480, end: 1020 }] });
  assert.deepEqual(exceptions[2], { from: "2026-12-23", to: "2026-12-23", kind: "swim", intervals: [{ start: 480, end: 1020 }] });
  assert.deepEqual(exceptions[3], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions.at(-2), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-24", to: "2027-01-24", kind: "swim", intervals: [] });
});

test("Sønderborg parser throws if Monday hours appear on the page", () => {
  const mondayHours = sonderborgHtml.replace("<li>Lukket pga. foreningsaktiviteter</li>", "<li>Kl. 06.00 – 07.45: Åbent for alle</li>");
  assert.throws(() => parseSonderborgPool(mondayHours, source, "dk-humlehoej-svoemmehal"), /closed in the reviewed timetable/u);
  assert.deepEqual(parseSonderborgPool(sonderborgHtml, source, "dk-humlehoej-svoemmehal").hours[0].week[0], []);
});

test("Esbjerg parser handles the price lists and the dated Jul exceptions", () => {
  const { hours: [swim], exceptions } = parseEsbjergPool(esbjergHtml, source, "dk-svoemmestadion-danmark");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1240 }]);
  assert.deepEqual(swim.week[3], [{ start: 360, end: 1240 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 1060 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 1060 }]);
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);
  assert.deepEqual(exceptions[0].intervals, [{ start: 360, end: 760 }]);
  assert.deepEqual(exceptions[1].intervals, [{ start: 540, end: 1060 }]);
  assert.deepEqual(exceptions[3].intervals, [{ start: 660, end: 1060 }]);
});

test("Esbjerg planner uses water-out but does not infer general last entry, with last-good retention", async () => {
  const id = "dk-svoemmestadion-danmark";
  const full = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const seed = { ...full, facilities: full.facilities.filter(venue => venue.id === id) };
  const now = new Date("2026-12-10T22:30:00Z");
  const refresh = (data, input, at = now) => refreshNordicCatalogue(data, { now: at, report: () => {}, fetchImpl: async url => {
    assert.equal(url, esbjergPoolUrl(id));
    return input instanceof Error ? new Response("Unavailable", { status: 503 }) : new Response(input);
  } });
  const good = await refresh(seed, esbjergHtml);
  const section = good.facilities[0].sections[0];
  assert.deepEqual(section.hours.map(hour => hour.kind), ["swim"]);
  const plan = (date, minute, duration = 1) => plannedSwimWindows(section, section.hours[0], now, { date, minute, duration });
  for (const date of ["2026-12-24", "2026-12-31"]) {
    assert.equal(plan(date, 750, 10).length, 1);
    assert.equal(plan(date, 750, 10)[0].lastEntry, undefined);
    assert.equal(plan(date, 760).length, 0);
    assert.equal(plan(date, 765).length, 0);
  }
  assert.equal(plan("2026-12-14", 1240).length, 0);
  assert.equal(plan("2026-12-26", 1060).length, 0);
  assert.equal(plan("2027-01-01", 650).length, 0);
  assert.equal(plan("2027-01-01", 660).length, 1);
  const later = new Date("2026-12-11T11:00:00Z");
  for (const [label, input] of [["water-out", esbjergHtml.replace("20 minutter", "15 minutter")],
    ["revision", esbjergHtml.replace("2026-10-21", "2025-10-21")],
    ["holiday clock", esbjergHtml.replace("'-12-31'] = '06:00-13:00'", "'-12-31'] = '06:00-14:00'")], ["HTTP 503", new Error("HTTP 503")]]) {
    assert.deepEqual((await refresh(good, input, later)).facilities[0], good.facilities[0], label);
  }
});

test("Hjørring parser publishes the full week from the table, Thursday evening restricted 16+", () => {
  const { hours: [swim], exceptions } = parseHjoerringPool(hjoerringHtml, source, "dk-vandhuset-hjoerring");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[3], [
    { start: 360, end: 1200 },
    { start: 1200, end: 1320, restricted: true, note: "Voksenaften, min. 16 år" },
  ]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 1080 }]);
  assert.deepEqual(swim.week[5], [{ start: 420, end: 960 }]);
  assert.deepEqual(swim.week[6], [{ start: 600, end: 960 }]);
  assert.deepEqual(exceptions, []);
});

test("Hjørring parser throws if the captured morning swim is contradicted", () => {
  const wrongMorning = hjoerringHtml.replace("<td>kl. 06.00 - 21.00</td>", "<td>kl. 07.00 - 21.00</td>");
  assert.throws(() => parseHjoerringPool(wrongMorning, source, "dk-vandhuset-hjoerring"), /morning swim does not match/u);
  const noThursdayEvening = hjoerringHtml.replace("<td>kl. 20.00 - 22.00 Voksenaften* (adgangskrav min. 16 år)</td>", "<td>kl. 06.00 - 20.00</td>");
  assert.throws(() => parseHjoerringPool(noThursdayEvening, source, "dk-vandhuset-hjoerring"), /Thursday adult evening missing/u);
});

test("Viborg parser applies the 24/25/31 Dec + 1 Jan closures and trusts the detailed table over the summary", () => {
  const { hours: [swim], exceptions } = parseViborgPool(viborgHtml, source, "dk-viborg-svoemmehal");
  assert.deepEqual(swim.week[0], [{ start: 600, end: 1200 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[2], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 1020 }]);
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);
  assert.ok(exceptions.every(item => item.intervals.length === 0));
  const fixedSummary = viborgHtml.replace("<td>06-20</td>", "<td>06-21</td>");
  assert.deepEqual(parseViborgPool(fixedSummary, source, "dk-viborg-svoemmehal").hours[0].week[2], [{ start: 360, end: 1260 }]);
  const changedSummary = viborgHtml.replace("<td>10-20</td>", "<td>10-19</td>");
  assert.throws(() => parseViborgPool(changedSummary, source, "dk-viborg-svoemmehal"), /summary table disagrees/u);
});

test("Danish parsers fail closed on a changed page, a missing day, and an expired edition", () => {
  assert.throws(() => parseSonderborgPool("<main><p>Tirsdag 06.00-20.00</p></main>", source, "dk-humlehoej-svoemmehal"), /Missing Humlehøj timetable page/u);
  assert.throws(() => parseViborgPool(viborgHtml, source, "dk-svoemmestadion-danmark"), /Not a Viborg Svømmehal pool/u);
  const missingDay = viborgHtml.replace("<tr><td>Fredag</td><td>Kl. 10.00-18.00</td><td>Kl. 10.00-17.00</td></tr>", "");
  assert.throws(() => parseViborgPool(missingDay, source, "dk-viborg-svoemmehal"), /expected a header row/u);
  const late = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseEsbjergPool(esbjergHtml, late, "dk-svoemmestadion-danmark"), /needs review for the next edition/u);
});
