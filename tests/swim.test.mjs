import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { load } from "cheerio";
import { parseWeek, outdoorLandingClosure, parseOutdoorStatus, parseContact } from "../scripts/stockholm.mjs";
import { medleyHours } from "../scripts/medley.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const { availability, hoursFor, holidayDates, localClock, publicHoursFor } = await import("../src/availability.ts");
const { findFacilities, initialFilters, directions } = await import("../src/directory.ts");
const { english, languages, resolveLanguage, translate } = await import("../src/i18n.ts");
const fixture = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
const facility = id => fixture.facilities.find(entry => entry.id === id);
const stamp = date => ({ url: "https://example.com/", checkedAt: date.toISOString() });

function openTestVenue(date) {
  const source = stamp(date);
  const open = Array.from({ length: 7 }, () => [{ start: 360, end: 1020 }]);
  return {
    id: "fixture", name: "Åby", municipality: "Stockholm", operator: "Stockholms stad",
    sections: [{
      id: "fixture", name: "Åby", environment: "indoor", address: "Gatan 1",
      hours: [
        { label: "Pool", kind: "swim", poolLength: 25, notes: [], week: open, source },
        { label: "Reception", kind: "entry", notes: [], week: open.map(day => day.map(interval => ({ ...interval, end: 960 }))), source },
        { label: "Teaching", kind: "swim", poolKind: "teaching", notes: [], week: open, source },
      ], holidays: [{ name: "Julafton", kind: "closed" }], exceptions: [], notices: [],
      pools: [{ name: "25 m", kind: "lap", length: 25 }, { name: "Teaching", kind: "teaching" }],
      amenities: { gym: { available: true }, sauna: { available: null }, hotTub: { available: false }, classes: { available: null } },
      schedules: [], sources: { hours: source, facts: source },
    }],
  };
}

test("Stockholm wall clock crosses summer and winter correctly", () => {
  assert.deepEqual(localClock(new Date("2026-03-29T00:50Z")), { date: "2026-03-29", minute: 110 });
  assert.deepEqual(localClock(new Date("2026-03-29T01:10Z")), { date: "2026-03-29", minute: 190 });
  assert.deepEqual(localClock(new Date("2026-10-25T01:10Z")), { date: "2026-10-25", minute: 130 });
  assert.equal(holidayDates(2026).midsommarafton, "2026-06-19");
  assert.equal(holidayDates(2026).påskdagen, "2026-04-05");
  assert.equal(holidayDates(2026)["alla helgons dag"], "2026-10-31");
});

test("weekday parsing handles ranges, split and restricted hours without interpreting prose as public entry", () => {
  const week = parseWeek([
    "Måndag–onsdag, fredag–söndag 10:00–18:00",
    "Torsdagar 10.00–14.00 (bara öppet för personer med funktionsnedsättning), 17.30–20.00",
    "Måndagar och fredagar är det lugn musik 06.30–09.00",
    "Söndag: stängd 13.00–13.30",
  ]);
  assert.equal(week.filter(day => day !== null).length, 7);
  assert.deepEqual(week[0], [{ start: 600, end: 1080 }]);
  assert.equal(week[3][0].restricted, true);
  assert.equal(week[3][1].restricted, undefined);
  assert.deepEqual(week[6], [{ start: 600, end: 1080 }]);
  assert.deepEqual(parseWeek(["Lördag och söndag: stängt"]).slice(5), [[], []]);
});

test("public entry stops at admission cutoff, and stale or offline data is unconfirmed", () => {
  const now = new Date("2026-12-02T14:30Z");
  const venue = openTestVenue(now);
  assert.equal(availability(venue, now, true).end, 960);
  assert.equal(availability(venue, now, false).kind, "unconfirmed");
  assert.equal(availability(venue, new Date("2026-12-02T18:00Z"), true).kind, "unconfirmed");
  assert.equal(availability(venue, now, true, venue.sections, { date: "2026-12-02", minute: 975 }).kind, "opens");
  assert.deepEqual(publicHoursFor(venue.sections[0], venue.sections[0].hours[0], "2026-12-24"), []);
});

test("dated caps and swim-only closures affect their own dates and service", () => {
  const date = new Date("2026-12-02T12:00Z");
  const [section] = openTestVenue(date).sections;
  section.exceptions = [{ from: "2026-12-09", to: "2026-12-09", cap: 900 }, { from: "2026-12-11", to: "2026-12-13", kind: "swim", intervals: [] }];
  assert.equal(hoursFor(section, section.hours[0], "2026-12-09")[0].end, 900);
  assert.equal(hoursFor(section, section.hours[0], "2026-12-10")[0].end, 1020);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-12"), []);
  assert.equal(hoursFor(section, section.hours[1], "2026-12-12")[0].end, 960);
});

test("future plans combine the exact pool, entry time and scoped amenities", () => {
  const date = new Date("2026-12-02T12:00Z");
  const venue = openTestVenue(date);
  const [section] = venue.sections;
  section.hours[0].week = section.hours[0].week.map(() => [{ start: 600, end: 780 }]);
  venue.sections.push({ ...section, id: "outdoor", environment: "outdoor", amenities: { ...section.amenities, gym: { available: null } } });
  const filters = initialFilters();
  filters.query = "aby";
  filters.plan = { date: "2026-12-03", minute: 800 };
  assert.equal(findFacilities([venue], filters, "name", undefined, date, true).length, 1);
  filters.length = 25;
  assert.equal(findFacilities([venue], filters, "name", undefined, date, true).length, 0);
  filters.plan.minute = 680;
  filters.environment = "outdoor";
  filters.amenities.add("gym");
  assert.equal(findFacilities([venue], filters, "name", undefined, date, true).length, 0);
  filters.amenities.clear();
  const results = findFacilities([venue], filters, "name", undefined, date, true);
  assert.deepEqual(results[0].sections.map(item => item.id), ["outdoor"]);
  assert.equal(findFacilities([venue], filters, "name", undefined, date, false).length, 0);
});

test("Stockholm source parsers decode the seasonal alert and recognize plain-text status names", () => {
  assert.match(outdoorLandingClosure("<main><p>Nu &auml;r alla v&aring;ra utomhusbass&auml;nger st&auml;ngda.</p></main>"), /alla våra/u);
  const names = ["Nälstabadet", "Vanadisbadet", "Nytorpsbadet", "Järvabadet", "Älvsjöbadet", "Kampementsbadet", "Hägerstensbadet"];
  const rows = names.map(name => `<section><h2>${name}</h2></section><section><p>Inga rapporterade driftstörningar</p></section>`).join("");
  assert.equal(parseOutdoorStatus(rows).get("nalstabadet"), "Inga rapporterade driftstörningar");
});

test("official contact details strip email obfuscation and exclude booking links", () => {
  const $ = load(`<main><a href="mailto:booking@stockholm.se">Boka</a><dl><dt>Telefon</dt><dd><a href="tel:0850840250">Telefon 08-508 40 250</a></dd>
    <dt>E-post</dt><dd><a href="mailto:eriksdalsbadet@%E2%80%8Bstockholm.se">E-post</a></dd></dl>
    <a href="https://www.facebook.com/Eriksdalsbadet/">Facebook</a></main>`);
  assert.deepEqual(parseContact($, $("main"), "https://motionera.stockholm/"), {
    phone: "08-508 40 250", email: "eriksdalsbadet@stockholm.se", facebook: "https://www.facebook.com/Eriksdalsbadet/", source: "https://motionera.stockholm/",
  });
});

test("Medley entry rows and dated exceptions keep swim-closing time distinct", () => {
  const row = (name, end) => `<tr><td>${name}</td>${('<td><time datetime="06:00">06:00</time>–<time datetime="' + end + '">' + end + "</time></td>").repeat(7)}</tr>`;
  const $ = load(`<table><tbody>${row("Reception", "21:30")}${row("Entré &amp; insläpp", "20:30")}${row("Simhall", "21:00")}</tbody></table>
    <div class="info-box"><div><h4>Entré &amp; insläpp</h4><ul><li class="price-item"><span class="price-label">Nyårsdagen (1 Jan)</span><span class="price-value">Stängt</span></li></ul></div></div>`);
  const parsed = medleyHours($, { url: "https://www.medley.se/solna-simhall/", id: "solna-simhall", environment: "indoor" }, "2026-12-02", "2026-12-02T12:00Z");
  assert.deepEqual(parsed.hours.map(item => item.label), ["Entré & insläpp", "Simhall"]);
  assert.deepEqual(parsed.exceptions[0], { kind: "entry", label: "Entré & insläpp", from: "2027-01-01", to: "2027-01-01", intervals: [] });
  assert.equal(publicHoursFor({ ...parsed, holidays: [] }, parsed.hours[1], "2026-12-02")[0].end, 1230);
});

test("catalogue includes both operators, verified entrances, schedules and the renovation alternative", () => {
  assert.equal(fixture.version, 1);
  assert.ok(fixture.facilities.filter(entry => entry.operator === "Stockholms stad").length >= 19);
  assert.ok(fixture.facilities.filter(entry => entry.operator === "Medley").length >= 15);
  const eriks = facility("eriksdalsbadet");
  assert.equal(eriks.sections.length, 2);
  assert.notDeepEqual(eriks.sections[0].location, eriks.sections[1].location);
  assert.equal(eriks.sections[0].amenities.hotTub.count, 3);
  assert.equal(facility("vallingby-simhall").alternative, "nalstabadet");
  assert.notDeepEqual(eriks.sections[0].location, facility("nalstabadet").sections[0].location);
  assert.equal(facility("medley-myrsjo-badhus").upcoming, true);
  assert.equal(facility("medley-nackenbadet").sections[0].pools.find(pool => pool.length === 25).lanes, 6);
  assert.match(directions("google", eriks.sections[1].location), /dir_action=navigate/u);
  assert.match(directions("apple", eriks.sections[0].location), /^https:\/\/maps.apple.com\/directions/u);
});

test("all 16 locales cover every UI key and preserve replacement fields", () => {
  assert.equal(Object.keys(languages).length, 16);
  assert.equal(resolveLanguage("auto", ["pt-PT"]), "pt-PT");
  assert.equal(resolveLanguage("auto", ["zh-Hans-HK", "sv-SE"]), "sv");
  for (const locale of Object.keys(languages)) for (const [key, value] of Object.entries(english)) {
    const translated = translate(locale, key);
    assert.ok(translated, `${locale}: ${key}`);
    const keys = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
    assert.deepEqual(keys(translated), keys(value), `${locale}: ${key}`);
  }
});
