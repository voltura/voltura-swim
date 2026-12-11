import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { registerHooks } from "node:module";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { jyvaskylaKajaaniPools as pools } from "../scripts/jyvaskyla-kajaani-pool-hours.mjs";

const now = new Date("2026-12-11T00:55:00Z");
const titles = ["Vesiliikuntakeskus AaltoAlvari", "Uimahalli Wellamo", "Aukioloajat"];
const cases = [
  { monday: "maanantai klo 6–21", weekdays: [360,1170,1230], weekend: 1080 },
  { monday: "Maanantai klo 10–21", weekdays: [600,1170,1230], weekend: 1050 },
  { weekdays: [360,1170,1200], weekend: 1110 },
];
const shared = [
  "Ke 23.12. joulun aatonaatto 6.00–14.30 AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 13.00.",
  "To 24.12. jouluaatto, AaltoAlvari ja Wellamo suljettu.", "Pe 25.12. joulupäivä, AaltoAlvari ja Wellamo suljettu.",
  "La 26.12. Tapaninpäivä (toinen joulupäivä), AaltoAlvari ja Wellamo suljettu.",
  "To 31.12. uudenvuodenaatto klo 6.00–14.30, AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 13.00.",
  "Pe 1.1.2027 uudenvuodenpäivä, AaltoAlvari ja Wellamo suljettu.",
  "Ke 6.1.2027 loppiainen AaltoAlvari klo 10–18.30 ja Wellamo suljettu. Kassapalvelut suljetaan klo 17.00.",
];
const fixture = i => `<h1>${titles[i]}</h1><main>${(i === 2 ? [
  "@Kaukaveden aukioloajat",
  "Syksyn aukioloajat 10.8.2026 eteenpäin", "Maanantai, keskiviikko 6.00-20.30",
  "Tiistai, torstai, perjantai 8.00-20.30", "Lauantai, sunnuntai 10.00-19.00",
  "Uinti- ja kuntosaliaika päättyy 30 minuuttia ennen sulkemisaikaa. Info/lipunmyynti sulkeutuu 60 minuuttia ennen sulkemisaikaa.",
  "@Poikkeavat aukioloajat", "Keskiviikko 23.12. klo 6-16", "Torstai 24.12. SULJETTU", "Perjantai 25.12. SULJETTU",
  "Lauantai 26.12. ja sunnuntai 27.12. klo 10-19", "Torstai 31.12. klo 8-16", "Perjantai 1.1. klo 10-18", "Keskiviikko 6.1. klo 6-20.30",
] : [...(i === 0 ? ["@50 metrin allas puolitettuna ti 20.10. - pe 18.12.2026."] : []), "@Aukioloajat", cases[i].monday, "tiistai klo 6–21", i === 0 ? "keskiviikko klo 6-21, kuntosali aukeaa keskiviikkoisin klo 9" : "keskiviikko klo 6-21",
  "torstai klo 6-21", "perjantai klo 6–21", `lauantai klo 10-${i === 0 ? "18.30" : "18"}`, `sunnuntai klo 10-${i === 0 ? "18.30" : "18"}`,
  i === 0 ? "Sisäänpääsy loppuu ja kassapalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemisaikaa. Allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa ja pesuhuoneista on poistuttava 15 minuuttia ennen sulkeutumista. Uinti- ja kuntosaliaika pukeutumisineen kolme tuntia."
    : "Sisäänpääsy loppuu ja kassa- ja kahviopalvelut suljetaan 1 tunti 30 minuuttia ennen sulkemista, allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa ja pesuhuoneista on poistuttava 15 min ennen sulkeutumista.",
  "@Ajankohtaista:",
  `Pe 18.12. uimahallit ${i === 0 ? "AaltoAlvari ja Wellamo" : "Wellamo ja AaltoAlvari"} suljettu, henkilökunnan koulutuspäivä.`,
  ...shared,
]).map(line => line.startsWith("@") ? `<h2>${line.slice(1)}</h2>` : `<p>${line}</p>`).join("")}</main>`;
const section = (i, html = fixture(i), date = now) => pools[i].parse(html, { url: pools[i].url, checkedAt: date.toISOString() }, pools[i].id);
const spans = (s, day, i = 0) => hoursFor(s, s.hours[i], day)?.map(({start,end}) => [start,end]);

test("Finnish city venues distinguish walk-up cutoff, water-out and facility-only scope", () => {
  for (const [i, example] of cases.entries()) {
    const s = section(i);
    const [start, cutoff, finish] = example.weekdays;
    assert.deepEqual(spans(s, "2026-12-14"), [[start,finish]]);
    assert.deepEqual(spans(s, "2026-12-14", 1), [[start,cutoff]]);
    assert.equal(s.hours[0].facilityOnly, true);
    const window = plannedSwimWindows(s, s.hours[0], now, {date: "2026-12-14", minute: cutoff - 10, duration: 30});
    assert.equal(window[0].end, finish);
    assert.equal(plannedSwimWindows(s, s.hours[0], now, {date: "2026-12-14", minute: cutoff, duration: 30}).length, 0);
    assert.equal(spans(s, "2026-12-19").at(-1)[1], example.weekend);
    assert.equal(hoursFor(s, s.hours[0], "2027-01-07"), null);
  }
});

test("official holiday exceptions distinguish dates and no holiday-specific 50m is inferred", () => {
  const [a,w,k] = [0,1,2].map(i => section(i));
  for (const j of [a,w]) {
    assert.deepEqual(spans(j, "2026-12-23"), [[360,840]]);
    for (const d of ["2026-12-18", "2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01"]) assert.deepEqual(spans(j,d), []);
  }
  assert.deepEqual(spans(a,"2027-01-06"), [[600,1080]]);
  assert.deepEqual(spans(w,"2027-01-06"), []);
  assert.deepEqual(spans(k,"2026-12-26"), [[600,1110]]);
  assert.deepEqual(spans(k,"2027-01-01"), [[600,1050]]);

  for (const [s, date, cutoff, finish] of [
    [a, "2026-12-23", 780, 840], [w, "2026-12-23", 780, 840], [a, "2027-01-06", 1020, 1080],
    [k, "2026-12-23", 900, 930], [k, "2026-12-31", 900, 930], [k, "2027-01-01", 1020, 1050],
  ]) {
    assert.equal(spans(s, date, 1)[0][1], cutoff);
    assert.equal(spans(s, date)[0][1], finish);
    const matching = plannedSwimWindows(s, s.hours[0], now, {date, minute: cutoff - 10, duration: 30});
    assert.equal(matching[0].end, finish);
    assert.equal(matching[0].lastEntry, cutoff);
    assert.equal(plannedSwimWindows(s, s.hours[0], now, {date, minute: cutoff, duration: 30}).length, 0);
  }
  assert.deepEqual(spans(w,"2027-01-06",1), []);
  assert.equal(spans(a,"2027-01-07",1), undefined);  assert.ok([a,w,k].every(s => s.hours.every(h => h.poolLength === undefined)));
});

test("changed holiday proof, hidden evidence or expired schedule must not stamp new hours", async () => {
  assert.throws(() => section(0, fixture(0).replace(`<p>${shared[2]}</p>`, `<p hidden>${shared[2]}</p>`)), /schedule changed/);
  assert.throws(() => section(2, fixture(2), new Date("2027-01-06T22:00:00Z")), /expired/);
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url)));
  seed.facilities = seed.facilities.filter(f => pools.some(p => p.id === f.id));
  assert.equal(seed.facilities.length, 3);
  const options = {now, report: () => {}, fetchImpl: async url => new Response(fixture(pools.findIndex(p => p.url === url)))};
  const prior = await refreshNordicCatalogue(seed, options);
  assert.ok(prior.facilities.every(f => f.sections[0].hours[0].source.checkedAt === now.toISOString()));
  const updated = await refreshNordicCatalogue(prior, { ...options, now: new Date("2026-12-12T00:55:00Z"), fetchImpl: async url => {
    if (url === pools[0].url) return new Response("Bad Gateway", {status:502});
    if (url === pools[1].url) return new Response(fixture(1).replace(shared[3], "Changed holiday"));
    return options.fetchImpl(url);
  }});
  for (const {id} of pools.slice(0,2)) assert.deepEqual(updated.facilities.find(f => f.id === id).sections[0], prior.facilities.find(f => f.id === id).sections[0]);
  assert.equal(updated.facilities.find(f => f.id === pools[2].id).sections[0].sources.hours.checkedAt, "2026-12-12T00:55:00.000Z");
});

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
test("holiday directory admits before cutoff, rejects at cutoff and never promises a 50 m lane", () => {
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url)));
  for (const [i,date,cutoff] of [[0,"2026-12-23",780], [1,"2026-12-23",780], [0,"2027-01-06",1020], [2,"2026-12-31",900]]) {
    const venue = structuredClone(seed.facilities.find(f => f.id === pools[i].id));
    const checked = new Date(`${date}T06:00:00Z`);
    const visit = venue.sections[0];
    Object.assign(visit, section(i, fixture(i), checked));
    visit.sources.hours = visit.hours[0].source;
    const find = (minute, length) => findFacilities([venue], { ...initialFilters(), length,
      plan: {date, minute, duration: 30, length} }, "nearest-open", {lat:62,lon:26}, checked, true).length;
    assert.equal(find(cutoff - 10), 1, `${venue.id} ${date}`);
    assert.equal(find(cutoff), 0);
    assert.equal(find(cutoff - 10, 50), 0);
  }
});

test("an adjacent revised date or extra weekday cannot re-certify the retained old row", () => {
  const from = `<p>${shared[0]}</p>`;
  const later = `<p>Päivitys 22.12.: Ke 23.12. joulun aatonaatto 6.00–14.30 AaltoAlvari ja Wellamo. Kassapalvelut suljetaan klo 12.30.</p>`;
  for (const i of [0,1]) {
    assert.throws(() => section(i, fixture(i).replace(from, from + later)), /schedule changed/);
    assert.throws(() => section(i, fixture(i).replace(from, from + `<p>Ke 23.12. uimahalli klo 8–14.30.</p>`)), /schedule changed/);
    assert.throws(() => section(i, fixture(i).replace(`<p>${cases[i].monday}</p>`, `<p>${cases[i].monday}</p><p>Maanantai klo 12–20</p>`)), /schedule changed/);
    assert.deepEqual(spans(section(i, fixture(i).replace(from, from + `<p>Ke 23.12. vesijumpat pidetään klo 10.</p>`)), "2026-12-23"), [[360,840]]);
  }
  assert.throws(() => section(2, fixture(2).replace("<p>Keskiviikko 23.12. klo 6-16</p>",
    "<p>Keskiviikko 23.12. klo 6-16</p><p>Päivitys: Keskiviikko 23.12. klo 8-15</p>")), /schedule changed/);
});
