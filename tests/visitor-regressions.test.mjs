import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { load } from "cheerio";
import { translate } from "../src/i18n.ts";
import { availability, hoursFor, addDays } from "../src/availability.ts";
import { reviewedCatalogueEnglish } from "../src/catalogue-phrases.ts";
import { poolLabel } from "../src/pool-labels.ts";

registerHooks({
  resolve(specifier, context, next) {
    return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith(".svg")) return { format: "module", source: "export default " + JSON.stringify(url), shortCircuit: true };
    if (url.endsWith("/src/live-catalogue.ts")) return { format: "module-typescript",
      source: "import.meta.env = {};\n" + readFileSync(new URL(url), "utf8"), shortCircuit: true };
    return next(url, context);
  },
});
const { facilityDetail, facilityCard } = await import("../src/views.ts");
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const ctx = { t: (key, values) => translate("en", key, values), locale: "en", online: true,
  now: new Date("2026-12-28T09:00:00Z"), units: "metric" };
const date = "2026-12-28";
const source = { url: "https://pool.example/", checkedAt: ctx.now.toISOString() };
const hours = (start, end, extra = {}) => ({ label: "Lap", kind: "swim", notes: [], source,
  week: Array.from({ length: 7 }, () => [{ start, end }]), ...extra });
function fixture(fields = {}) {
  const section = { id: "main", name: "Main", environment: "indoor", sources: { hours: source, facts: source },
    hours: [hours(480, 900)], pools: [{ name: "Lap", kind: "lap", length: 25 }], amenities: {}, holidays: [],
    exceptions: [], notices: [], booking: [], schedules: [], ...fields };
  return { id: "pool", name: "Pool", municipality: "Stockholm", operator: "Pool", sections: [section] };
}
const detail = (f, tab = "hours", plan) => load(facilityDetail(f, [f], tab, ctx, undefined, false, plan));
const search = (f, options = {}, point) => findFacilities([f], { ...initialFilters(), ...options }, "name", point, ctx.now, true);
const card = result => load(facilityCard(result, ctx, new Map(), new Set(), { index: 0, failedThumbnails: new Map() }));

test("reviewed labels preserve admission terms, holidays, access rules and amenities", () => {
  for (const [label, expected] of [
    ["Kontantfri entré på Gullmarsborg", "Cashless admission at Gullmarsborg"],
    ["Paloma på nyårsafton 2026", "Paloma on New Year’s Eve 2026"],
    ["Tillgänglig entré", "Accessible entrance"],
    ["Mat och fika på Metropoolen", "Food and refreshments at Metropoolen"],
    ["Regler för barn som badar själva", "Rules for children swimming on their own"],
    ["Relaxavdelningens avvikande tider", "Changes to relaxation area hours"],
    ["Värnamo simhall: bastuns jullovstider", "Christmas break sauna hours at Värnamo simhall"],
    ["Boka morgonspa med frukost", "Book a morning spa session with breakfast"],
    ["Kontantfri kassa och badblöjor", "Cashless ticket desk and swim nappies"],
  ]) assert.equal(reviewedCatalogueEnglish(label), expected);
  assert.equal(reviewedCatalogueEnglish("Kontantfri entré på Gullmarsborg från 2028"), undefined);
  for (const name of ["Knattelandet", "Tossepoolen", "Uttern", "Plaskan", "Flötet"]) {
    assert.equal(poolLabel(name, "en", "sv"), name);
  }
  assert.equal(poolLabel("Varma källor inomhus", "en", "sv"), "Hot springs · Indoor");
});

test("Stenungsbaden’s optional Swedish trunk prefix is not dialled", () => {
  const page = detail(fixture({ contact: { phone: "46 (0)303-72 68 00" } }));
  assert.equal(page(".contact-list a").attr("href"), "tel:+46303726800");
});

test("non-HTTPS website falls back to the official source instead of a dead hash", () => {
  const page = detail(fixture({ website: "http://pool.example/old" }));
  assert.equal(page(".detail-links a").first().attr("href"), source.url);
  const website = "http://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/virkistys-ja-ulkoilu1/uimarannat/";
  assert.equal(detail(fixture({ website }))(".detail-links a").first().attr("href"), website.replace("http:", "https:"));
});

test("official sources include basin temperatures and independently dated programmes", () => {
  const f = fixture({ pools: [{ name: "Spa", temperature: [28, 29], temperatureSource: { ...source, url: source.url + "water" } }],
    hours: [hours(540, 960, { source: { ...source, url: source.url + "holiday" } })] });
  const page = detail(f);
  assert.deepEqual(page(".sources a").toArray().map(a => a.attribs.href).sort(), [source.url, source.url + "holiday", source.url + "water"]);
});

test("future-dated price checks cannot make prices current", () => {
  const page = detail(fixture({ admission: [{ ...source, title: "Fees", checkedAt: "2027-01-30T00:00Z", prices: ["99 kr"], terms: [] }] }));
  assert.doesNotMatch(page.text(), /99 kr/u);
  assert.match(page.text(), /Fees/u);
});

test("restricted basins do not advertise a public lap length on the card", () => {
  const f = fixture({ pools: [{ name: "Private", length: 50, restricted: true }, { name: "Lap", length: 25 }] });
  assert.equal(card(search(f)[0])(".length").text().trim(), "25 m");
});

test("repeated basins and restricted pools keep their qualifiers in pool details", () => {
  const page = detail(fixture({ pools: [{ name: "Jacuzzi", quantity: 2 }, { name: "Uttern", restricted: true }] }), "pools");
  assert.match(page(".pool-list li").first().text(), /×2/u);
  assert.match(page(".pool-list li").last().text(), /Restricted access/u);
});

test("the 32-day shared planner includes day 31 but excludes day 32", () => {
  const f = fixture();
  for (const offset of [31, 32]) {
    const page = detail(f, "hours", { date: addDays(date, offset), minute: 600 });
    assert.equal(page(".planned-summary").length, offset === 31 ? 1 : 0);
  }
});

test("an ongoing holiday range never lists its past start as an upcoming day", () => {
  const page = detail(fixture({ exceptions: [{ from: "2026-12-24", to: "2026-12-30", intervals: [] }] }));
  assert.doesNotMatch(page(".holiday").text(), /Dec 24/u);
  assert.match(page(".holiday").text(), /Dec 28/u);
});

test("a gym-only exception does not invent an upcoming swimming holiday", () => {
  const page = detail(fixture({ exceptions: [{ kind: "gym", from: date, to: date, intervals: [] }] }));
  assert.equal(page(".holiday").length, 0);
});

test("arrival with unknown ticket desk hours is not a verified opening within an hour", () => {
  const f = fixture({ hours: [hours(630, 900), hours(480, 900, { kind: "entry", week: Array(7).fill(null) })] });
  assert.equal(availability(f, ctx.now, true).entryUnknown, true);
  assert.equal(search(f, { open: 60 }).length, 0);
});

test("a named Nordic holiday override wins over a generic timetable in either order", () => {
  const named = { from: date, to: date, label: "Lap", intervals: [] };
  const broad = { from: date, to: date, intervals: [{ start: 480, end: 900 }] };
  for (const exceptions of [[named, broad], [broad, named]]) {
    const [s] = fixture({ exceptions }).sections;
    assert.deepEqual(hoursFor(s, s.hours[0], date, "dk"), []);
  }
});

test("conflicting Nordic overrides are unknown while Swedish corrections retain source order", () => {
  const f = fixture({ exceptions: [{ from: date, to: date, intervals: [] }, { from: date, to: date, intervals: [{ start: 480, end: 900 }] }] });
  const [s] = f.sections;
  assert.equal(hoursFor(s, s.hours[0], date, "dk"), null);
  s.exceptions.reverse();
  assert.deepEqual(hoursFor(s, s.hours[0], date), []);
});

test("a one-day Nordic exception has priority over the holiday range", () => {
  const [s] = fixture({ exceptions: [{ from: date, to: date, intervals: [] },
    { from: date, to: addDays(date, 3), intervals: [{ start: 420, end: 800 }] }] }).sections;
  assert.deepEqual(hoursFor(s, s.hours[0], date, "dk"), []);
});

test("call links use the venue country, keep reception labels and never combine desks", async () => {
  const { phoneContacts } = await import("../src/phone.ts");
  const calls = (text, market) => phoneContacts(text, market).map(contact => contact.number);
  assert.deepEqual(calls("044 780 1714, 044 780 1484", "fi"), ["+358447801714", "+358447801484"]);
  assert.deepEqual(calls("0400 135 061 / 0407518262", "fi"), ["+358400135061", "+358407518262"]);
  assert.deepEqual(calls("(06) 4513 680, 044 7826 221", "fi"), ["+35864513680", "+358447826221"]);
  assert.deepEqual(calls("550 2350", "is"), ["+3545502350"]);
  assert.deepEqual(calls("32 51 51 35", "dk"), ["+4532515135"]);
  assert.deepEqual(calls("47 67 47 86", "no"), ["+4747674786"]);
  assert.deepEqual(calls("+35818531650", "ax"), ["+35818531650"]);
  for (const phone of ["08 123 456", "0046(0)8 123 456", "+46 (0)8 123 456"]) {
    assert.deepEqual(calls(phone, "se"), ["+468123456"]);
  }
  assert.deepEqual(phoneContacts("Myynti: 044 4793 355, Uinninvalvonta: 044 4793 354", "fi"), [
    { label: "Myynti: 044 4793 355", number: "+358444793355" },
    { label: "Uinninvalvonta: 044 4793 354", number: "+358444793354" },
  ]);
});

test("Hylliebadet’s divided Simmet pool displays the same usable length as its filter", () => {
  const f = fixture({ pools: [{ name: "Simmet", length: 50, swimLength: 25 }] });
  const result = search(f, { length: 25 })[0];
  assert.equal(card(result)(".length").text().trim(), "25 m");
  assert.match(detail(f, "pools")(".pool-list").text(), /25 m/u);
});

test("Nordic keyboard spellings match venue names without losing canonical spellings", () => {
  for (const [name, query] of [["København", "kobenhavn"], ["Tromsø", "Tromso"], ["Árbæjarlaug", "Arbaejarlaug"],
    ["Þórshöfn", "Thorshofn"], ["Sundlaug Sauðárkróks", "Saudarkroks"], ["Uima\u00adhalli", "uimahalli"]]) {
    const f = { ...fixture(), name };
    assert.equal(search(f, { query }).length, 1, name);
    assert.equal(search(f, { query: name }).length, 1, name);
  }
  assert.equal(search({ ...fixture(), municipalityCode: "0180", municipality: "Tukholma" }, { query: "Stockholm" }).length, 1);
});

test("directions use a municipality once and prefer an exact pin", async () => {
  const { directions } = await import("../src/location.ts");
  for (const provider of ["google", "apple"]) {
    const destination = (point, address) => new URL(directions(provider, point, address, "Espoo")).searchParams.get("destination");
    assert.equal(destination(undefined, "Merituulentie 35, 02200 Espoo"), "Merituulentie 35, 02200 Espoo");
    assert.equal(destination(undefined, "Merituulentie 35"), "Merituulentie 35, Espoo");
    assert.equal(destination([60.17, 24.81], "Merituulentie 35"), "60.17,24.81");
    assert.equal(directions(provider, undefined, " ", "Espoo"), "");
  }
});

test("a section with no address or pin cannot open an empty route dialog", () => {
  const f = fixture();
  f.sections.push({ ...f.sections[0], id: "other", name: "Other", environment: "outdoor", address: "Street 1" });
  assert.equal(card(search(f, { environment: "indoor" })[0])(".directions:disabled").length, 1);
  assert.equal(card(search(f, { environment: "outdoor" })[0])(".directions").attr("data-area"), "other");
});

test("published booking and schedule links using the legacy label field remain usable", () => {
  const f = fixture({ reservationOnly: true, booking: [{ label: "Reserve", url: source.url + "book" }],
    schedules: [{ label: "Timetable", url: source.url + "lanes" }] });
  const page = detail(f);
  assert.equal(page('a[href$="/book"]').text(), "Reserve");
  assert.equal(page('.schedule-source a[href$="/lanes"]').text(), "Timetable");
});

test("same-name static pool rows retain published limits and quantities", async () => {
  const { staticVisitorFacts } = await import("../scripts/static-visitor-facts.mjs");
  const section = fixture({ pools: [{ name: "Main", quantity: 2, restricted: true }] }).sections[0];
  const html = staticVisitorFacts(section, { locale: "en", market: "se", now: ctx.now });
  assert.match(html, /2 × Main/u);
  assert.match(html, /Restricted access/u);
});

test("dated lane details use chronological order and exclude windows outside the published period", () => {
  const next = addDays(date, 1);
  const win = (day, start) => ({ date: day, start, end: start + 60, publicLanes: 1, activities: [] });
  const page = detail(fixture({ schedules: [{ ...source, title: "Timetable", from: date, to: next,
    windows: [win(next, 1000), win(date, 900), win(date, 600), win(addDays(date, 2), 500)] }] }));
  assert.deepEqual(page("[data-schedule] option").toArray().map(a => a.attribs.value), [date, next]);
  assert.match(page(".lane-grid").text(), /10:00.*15:00/su);
});

test("malformed holiday cutoff minutes cannot close a normal swimming day", async () => {
  const { normalizeHolidayRules } = await import("../src/availability.ts");
  for (const end of [-1, 1500, 900.5]) {
    assert.deepEqual(normalizeHolidayRules([{ name: "nyårsdagen", kind: "cap", end }]), []);
  }
});

test("explicit holiday opening does not also appear as a regular holiday closure", () => {
  const d = "2027-01-01";
  const page = detail(fixture({ holidays: ["nyårsdagen"], exceptions: [{ from: d, to: d, kind: "swim", intervals: [{ start: 510, end: 600 }] }] }));
  assert.match(page(".holiday").text(), /08:30/u);
  assert.equal(page(".holiday dt").filter((_, el) => page(el).text().includes("2027") && page(el).text().includes("Jan 1")).length, 1);
});

test("a bookable holiday swim cannot be advertised as closed or as walk-in", () => {
  const page = detail(fixture({ reservationOnly: true, exceptions: [{ from: date, to: date, kind: "swim",
    intervals: [{ start: 600, end: 700, restricted: true, publicBookable: true }] }] }));
  assert.match(page(".holiday dd").text(), /10:00/u);
  assert.match(page(".holiday dd").text(), /book/iu);
});

test("length and kind selectors must describe the same pool for an opening to match", () => {
  const f = fixture({ pools: [{ name: "Lap", kind: "lap", length: 25 }, { name: "School", kind: "teaching", length: 25, temperature: [31, 32] }],
    hours: [hours(480, 900, { poolLength: 25, poolKind: "lap" })] });
  assert.equal(search(f, { length: 25, temperature: 30, open: true }).length, 0);
  assert.equal(search(f, { length: 25, temperature: 30, plan: { date, minute: 600, duration: 30 } }).length, 0);
});

test("an opening within an hour cannot match a lane closure already in effect", () => {
  const f = fixture({ schedules: [{ ...source, length: 25, title: "Lane schedule", from: date, to: date,
    windows: [{ date, start: 540, end: 900, publicLanes: 0, activities: [] }] }] });
  assert.equal(search(f, { length: 25, open: true }).length, 0);
  assert.equal(search(f, { length: 25, open: 60 }).length, 0);
});

function snapshot(fields = {}) {
  const amenities = Object.fromEntries(["sauna", "gym", "hotTub", "classes"].map(key => [key, { available: null }]));
  return { version: 1, directories: [source], generatedAt: source.checkedAt, facilities: [fixture({ amenities, ...fields })] };
}

test("invalid display and access fields cannot replace a usable catalogue", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  assert.ok(isCatalogue(snapshot()));
  assert.ok(isCatalogue(snapshot({ reservationOnly: null, contact: { phone: "08 555 55", facebook: "https://www.facebook.com/example" } })));
  for (const fields of [
    { contact: { facebook: {} } }, { contact: { facebook: "http://pool.example/social" } }, { website: 4 },
    { reservationOnly: "false" }, { statusRequired: "false" }, { outdoorStatusRequired: 3 },
    { poolCount: -1 }, { pools: [{ name: "Lane pool", quantity: 0 }] },
    { pools: [{ name: "Lane pool", length: "25 metres" }] }, { pools: [{ name: "Lap", lanes: 2.5 }] },
    { schedules: [{ ...source, title: "Lanes", length: "25" }] }, { hours: [hours(480, 900, { poolLength: "25" })] },
    { hours: [hours(480, 900, { closedOnEvenWeekday: 7 })] }, { photos: [{ url: source.url, source: source.url, caption: "Pool", publisher: {} }] },
  ]) assert.equal(isCatalogue(snapshot(fields)), false, JSON.stringify(fields));
  const data = snapshot();
  data.facilities[0].sections[0].amenities.sauna = { available: true, count: "many" };
  assert.equal(isCatalogue(data), false);
  assert.equal(isCatalogue({ ...snapshot(), facilities: [{ ...snapshot().facilities[0], upcoming: "false" }] }), false);
});

const release = "20261228T090000000Z";
const pointer = { version: 1, release, generatedAt: source.checkedAt, publishedAt: source.checkedAt };

function mockStorage(t, methods) {
  const old = Object.getOwnPropertyDescriptor(globalThis, "caches");
  Object.defineProperty(globalThis, "caches", { configurable: true, value: { open: async () => methods, match: async () => undefined } });
  t.after(() => old ? Object.defineProperty(globalThis, "caches", old) : Reflect.deleteProperty(globalThis, "caches"));
}

test("Brotli catalogues use the same validated offline entry and fall back inside the release", async t => {
  const { liveCatalogue, offlineCatalogue } = await import("../src/live-catalogue.ts");
  const base = "https://voltura.se/swim/data/";
  const url = base + "releases/" + release + "/catalog.v1.json";
  const saved = new Map(), requests = [];
  mockStorage(t, { match: async key => saved.get(key)?.clone(), keys: async () => [...saved.keys()].map(key => new Request(key)),
    put: async (key, response) => saved.set(key, response) });
  let catalogueEncoding = "br", compressed;
  t.mock.method(globalThis, "fetch", async address => {
    requests.push(address);
    if (address === base + "current.v1.json") return Response.json({ ...pointer, catalogueEncoding });
    if (address === url + ".br") return compressed();
    return Response.json(snapshot());
  });
  const pointerUrl = base + "current.v1.json";
  for (const [encoding, response, expected] of [
    ["br", () => Response.json(snapshot()), [pointerUrl, url + ".br"]],
    ["br", () => new Response(null, { status: 404 }), [pointerUrl, url + ".br", url]],
    ["br", () => { throw Error("Decoder unavailable"); }, [pointerUrl, url + ".br", url]],
    ["br", () => new Response("broken"), [pointerUrl, url + ".br", url]],
    ["br", () => Response.json({ ...snapshot(), market: "fi" }), [pointerUrl, url + ".br", url]],
    ["br", () => Response.json({ ...snapshot(), generatedAt: "2026-01-03T00:00:00Z" }), [pointerUrl, url + ".br", url]],
    [undefined, null, [pointerUrl, url]],
    ["https://example.com/other", null, [pointerUrl, url]],
  ]) {
    saved.clear();
    requests.length = 0;
    catalogueEncoding = encoding;
    compressed = response;
    assert.equal((await liveCatalogue("")).release, release);
    assert.deepEqual(requests, expected);
    assert.deepEqual([...saved.keys()], [url]);
    assert.equal((await offlineCatalogue()).data.facilities[0].id, "pool");
  }
  requests.length = 0;
  catalogueEncoding = "br";
  assert.equal(await liveCatalogue(release), undefined);
  assert.deepEqual(requests, [pointerUrl]);
});

test("the Swedish directory rejects another market's download before updating its cache", async t => {
  const { liveCatalogue } = await import("../src/live-catalogue.ts");
  const puts = [];
  mockStorage(t, { put: async url => puts.push(url), keys: async () => [] });
  const data = { ...snapshot(), market: "fi" };
  data.facilities[0].id = "fi-pool";
  t.mock.method(globalThis, "fetch", async url => Response.json(url.endsWith("current.v1.json") ? pointer : data));
  await assert.rejects(liveCatalogue(""), /Invalid release catalogue/u);
  assert.deepEqual(puts, []);
});

test("offline startup skips a cross-market entry and reads the last valid release", async t => {
  const { offlineCatalogue } = await import("../src/live-catalogue.ts");
  const previous = "20261228T080000000Z";
  const prefix = "https://voltura.se/swim/data/releases/";
  mockStorage(t, { keys: async () => [release, previous].map(id => ({ url: prefix + id + "/catalog.v1.json" })),
    match: async url => Response.json(url.includes(release) ? { ...snapshot(), market: "fi" } : snapshot()) });
  assert.equal((await offlineCatalogue())?.release, previous);
});

test("a release identifier must be text even if a one-item array would stringify to it", async t => {
  const { liveCatalogue } = await import("../src/live-catalogue.ts");
  const calls = t.mock.method(globalThis, "fetch", async url => Response.json(
    url.endsWith("current.v1.json") ? { ...pointer, release: [release] } : snapshot()));
  await assert.rejects(liveCatalogue(""), /Invalid release pointer/u);
  assert.equal(calls.mock.callCount(), 1);
});

test("both malformed and wrong-language dictionary cache entries recover on the next read", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  const correct = { version: 1, locale: "en", texts: { Boka: "Book" } };
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(correct));
  let saved;
  mockStorage(t, { match: async () => saved.clone(), put: async (_, response) => { saved = response; } });
  for (const broken of [new Response("{"), Response.json({ ...correct, locale: "fr" })]) {
    saved = broken;
    assert.equal((await sourceDictionary(release, "en", () => {}))?.get("Boka"), "Book");
    assert.deepEqual(await saved.clone().json(), correct);
    assert.equal((await sourceDictionary(release, "en", () => {}))?.get("Boka"), "Book");
  }
  assert.equal(fetch.mock.callCount(), 2);
});

test("Karlskrona family swimming can use the only named length even when the activity is leisure", () => {
  const f = fixture({ hours: [hours(480, 900, { label: "Familjebad", poolLength: 25, poolKind: "leisure" })] });
  assert.equal(search(f, { length: 25, open: true }).length, 1);
  assert.equal(search(f, { length: 25, plan: { date, minute: 600, duration: 30 } }).length, 1);
});

test("Opening within uses the actual opening minute for a dated lane schedule", () => {
  const f = fixture({ hours: [hours(630, 900)], schedules: [{ ...source, length: 25, title: "Lane schedule", from: date, to: date,
    windows: [{ date, start: 625, end: 900, publicLanes: 0, activities: [] }] }] });
  assert.equal(search(f, { length: 25, open: 60 }).length, 0);
  f.sections[0].schedules[0].windows[0] = { date, start: 500, end: 630, publicLanes: 0, activities: [] };
  assert.equal(search(f, { length: 25, open: 60 }).length, 1);
});

test("Almunge’s recurring event links and future dates survive a matching active notice", () => {
  const dates = [date, "2027-01-17", "2027-02-07"];
  const notices = dates.map(day => ({ from: day, to: day, url: source.url + day, text: "Public event" }));
  const page = detail(fixture({ notices }));
  assert.deepEqual(page(".notices time").toArray().map(a => a.attribs.datetime), dates);
  assert.deepEqual(page(".notices a").toArray().map(a => a.attribs.href), notices.map(n => n.url));
});

test("Rosenlundsbadet’s same-source closures show each range once in date order", () => {
  const closure = (from, to) => ({ from, to, url: source.url, text: "Diving pool closed" });
  const a = closure("2027-01-21", "2027-01-21"), b = closure("2027-01-11", "2027-01-12");
  const page = detail(fixture({ notices: [a, b, a] }));
  assert.equal(page(".notices li").length, 1);
  assert.deepEqual(page(".notices time").toArray().map(el => el.attribs.datetime), [b.from, b.to, a.from]);
});

test("official source links distinguish PDF pages and query variants", () => {
  const f = fixture({ sources: { facts: { ...source, url: source.url + "rules.pdf#page=24" },
    hours: { ...source, url: source.url + "rules.pdf#page=20" },
    details: { ...source, url: source.url + "info?side=14" }, directory: { ...source, url: source.url + "info?side=25" } } });
  const page = detail(f);
  assert.match(page(".sources").text(), /#page=20/u);
  assert.match(page(".sources").text(), /\?side=25/u);
});

test("an older timestamp with a different offset cannot replace a newer check of the same source", () => {
  const older = { ...source, checkedAt: "2026-12-28T10:00:00+02:00" };
  const page = detail(fixture({ sources: { hours: source, facts: older } }));
  assert.match(page(".sources").text(), /10:00/u);
});

test("different images served by one archive endpoint can each be used for their venue", async () => {
  const { facilityThumbnails } = await import("../src/photos.ts");
  const venues = ["north", "south"].map(id => ({ id, sections: [{ id, photos: [
    { url: source.url + "GetImage.ashx?Image=" + id + ".jpg&Width=1200", caption: "Simhall", source: source.url }] }] }));
  assert.equal(facilityThumbnails(venues).size, 2);
  venues[1].sections[0].photos[0].url = venues[0].sections[0].photos[0].url.replace("1200", "800");
  assert.equal(facilityThumbnails(venues).size, 0);
});

test("the day printed beside prices and hours is the day at the venue", async () => {
  const { staticVisitorFacts, staticNordicHours } = await import("../scripts/static-visitor-facts.mjs");
  const checkedAt = "2026-12-27T22:30:00Z";
  const s = fixture({ hours: [hours(480, 900, { source: { ...source, checkedAt } })],
    admission: [{ ...source, checkedAt, title: "Fees", prices: ["10 €"], terms: [] }] }).sections[0];
  const options = { locale: "en", market: "fi", now: new Date("2026-12-27T22:45:00Z") };
  for (const render of [staticVisitorFacts, staticNordicHours]) {
    assert.match(render(s, options), /Last checked Dec 28, 2026/u);
    assert.match(render(s, { ...options, market: "is" }), /Last checked Dec 27, 2026/u);
  }
});

test("a withheld Nordic edition cannot leak its notes or date into a current timetable", async () => {
  const { staticNordicHours } = await import("../scripts/static-visitor-facts.mjs");
  const stale = hours(420, 660, { validFrom: date, validTo: date, notes: ["Retired hours"], source: { ...source, checkedAt: "2026-01-11T09:00:00Z" } });
  const upcoming = hours(510, 990, { validFrom: addDays(date, 1), validTo: addDays(date, 6), notes: ["Current hours"] });
  const page = staticNordicHours(fixture({ hours: [stale, upcoming],
    exceptions: [{ from: date, to: date, unconfirmed: true }] }).sections[0], { market: "dk", locale: "en", now: ctx.now });
  assert.match(page, /Current hours/u);
  assert.doesNotMatch(page, /Retired hours|Jan 11, 2026/u);
});

test("a single-day event on the generated page prints its date once", async () => {
  const { staticNordicHours } = await import("../scripts/static-visitor-facts.mjs");
  const s = fixture({ notices: [{ from: date, to: date, url: source.url, text: "Competition" }] }).sections[0];
  const page = load(staticNordicHours(s, { market: "fi", locale: "en", now: ctx.now }));
  assert.equal(page("li").text().match(/Dec 28, 2026/gu)?.length, 1);
});

test("deep links cannot specify a skipped Nordic hour", async () => {
  const { plannedVisit } = await import("../src/html.ts");
  const read = when => plannedVisit(new URLSearchParams({ when }));
  assert.equal(read("2027-03-28T02:15"), undefined);
  assert.equal(read("2027-03-28T03:15").minute, 195);
  assert.equal(read("2027-03-29T02:15").minute, 135);
  assert.equal(read("2027-10-31T02:15").minute, 135);
});

test("requested swimming durations and lane closures use elapsed time across the spring gap", () => {
  const date = "2027-03-28";
  const now = new Date("2027-03-28T00:00:00Z");
  const stamp = { ...source, checkedAt: now.toISOString() };
  const f = fixture({ sources: { hours: stamp, facts: stamp }, hours: [hours(60, 195, { source: stamp })] });
  const result = (minute, duration) => findFacilities([f], {
    ...initialFilters(), length: 25, plan: { date, minute, duration },
  }, "name", undefined, now, true);
  assert.equal(result(130, 30).length, 0);
  assert.equal(result(105, 45).length, 0);
  assert.equal(result(105, 30).length, 1);
  f.sections[0].schedules = [{ ...stamp, length: 25, title: "Lanes", from: date, to: date,
    windows: [{ date, start: 190, end: 220, publicLanes: 0, activities: [] }] }];
  assert.equal(result(105, 30).length, 0);
  assert.equal(result(100, 30).length, 1);
});

test("gallery labels preserve the city, water play and handrail in the source captions", () => {
  assert.equal(reviewedCatalogueEnglish("Ådalshallens bassäng med vattenlek"), "Water play in the pool at Ådalshallen");
  assert.equal(reviewedCatalogueEnglish("Clarion Hotel Sea U vid hamnen i Helsingborg (exteriör)"),
    "Exterior of Clarion Hotel Sea U by the harbour in Helsingborg");
  assert.equal(reviewedCatalogueEnglish("Trappan med ledstång ner i simbassängen på Sigtuna Fritidscenter · Foto: Tapani Röyttä"),
    "The steps and handrail into the pool at Sigtuna Fritidscenter. Photo by Tapani Röyttä");
});

test("Visit planning highlights the repair for the chosen day on the card and in the notice panel", () => {
  const plan = { date: addDays(date, 1), minute: 600 };
  const repairs = { text: "Sauna unavailable", url: source.url, from: plan.date, to: plan.date };
  const f = fixture({ notices: [repairs] });
  assert.equal(card(search(f)[0])(".notice-link").length, 0);
  assert.equal(card(search(f, { plan })[0])(".notice-link").length, 1);
  assert.match(detail(f, "hours", plan)(".notices-active").text(), /Sauna unavailable/u);
  assert.equal(detail(f, "hours", { ...plan, date: addDays(date, 45) })(".notices-active").length, 0);
  const old = fixture({ notices: [{ ...repairs, from: date, to: date }] });
  assert.equal(card(search(old, { plan })[0])(".notice-link").length, 0);
});

test("Visit cards retain the actual swim end during the last-entry countdown", () => {
  const f = fixture({ hours: [hours(480, 960), hours(480, 720, { kind: "entry" })] });
  const result = card(search(f)[0]);
  assert.match(result(".badge").text(), /Last entry in/u);
  assert.match(result(".today-line").text(), /08:00–16:00/u);
  assert.match(result(".status-clock").text(), /12:00/u);
});

test("Visit booking recognizes the Vattenhuset lesson URL without requiring a final slash", () => {
  const url = "https://vattenhuset.com/registrera/simskola";
  const f = fixture({ booking: [{ title: "Lessons", url }, { title: "Other", url: source.url + "?page=/simskola/" }] });
  const links = detail(f, "classes")(".classes-panel a");
  assert.deepEqual(links.toArray().map(a => a.attribs.href), [url]);
});

test("Visit class booking remains available alongside a separate published timetable", () => {
  const url = source.url + "boka-pass/";
  const f = fixture({ booking: [{ title: "Book a class", url }] });
  f.classes = { date, source, sessions: [] };
  assert.deepEqual(detail(f, "classes")(".classes-panel a").toArray().map(a => a.attribs.href), [source.url, url]);
});

test("Visit classes present the next session first even with out-of-order input", () => {
  const f = fixture();
  f.classes = { date, source, sessions: [
    { start: 850, end: 900, name: "Afternoon" }, { start: 620, end: 660, name: "Morning" },
    { start: 590, end: 600, name: "Ended" },
  ] };
  const page = detail(f, "classes");
  assert.deepEqual(page(".class-sessions strong").toArray().map(n => page(n).text()), ["Morning", "Afternoon"]);
});

test("Visit weekly notes cannot be taken from an expired edition when a new one starts midweek", () => {
  const f = fixture({ hours: [
    hours(480, 900, { validFrom: "2026-11-01", validTo: "2026-11-30", notes: ["Old notice"] }),
    hours(540, 780, { validFrom: "2026-12-30", validTo: "2027-01-03", notes: ["New notice"] }),
  ] });
  const page = detail(f);
  assert.equal(page(".hours-group .plain-notes").text(), "New notice");
});

test("Visit entry timetables merge consecutive editions into one week without double headings", () => {
  const f = fixture({ hours: [hours(480, 900),
    hours(480, 840, { kind: "entry", validFrom: date, validTo: "2026-12-30" }),
    hours(540, 780, { kind: "entry", validFrom: "2026-12-31", validTo: "2027-01-03" }),
  ] });
  const page = detail(f);
  assert.equal(page(".entry .hours-group").length, 1);
  assert.equal(page(".entry .hours-grid dt").length, 7);
  assert.match(page(".entry").text(), /08:00–14:00/u);
  assert.match(page(".entry").text(), /09:00–13:00/u);
});

test("Visit exceptions belonging to another admission desk do not generate a regular swim holiday", () => {
  const f = fixture({ hours: [hours(480, 900), hours(480, 810, { kind: "entry", label: "Tickets" })],
    exceptions: [{ kind: "entry", label: "Private", from: date, to: date, intervals: [] }] });
  assert.equal(detail(f)(".holiday").length, 0);
});

test("Visit holiday entry exceptions do not turn a closed swim day into an opening", () => {
  const christmas = "2026-12-25";
  const f = fixture({ hours: [hours(480, 900), hours(480, 810, { kind: "entry" })], holidays: [{ name: "juldagen", kind: "closed" }],
    exceptions: [{ kind: "entry", from: christmas, to: christmas, intervals: [{ start: 480, end: 700 }] }] });
  assert.deepEqual(hoursFor(f.sections[0], f.sections[0].hours[0], christmas), []);
});

test("Visit music notices still warn when the operator explicitly withdraws an amenity", () => {
  const f = fixture({ notices: [{ text: "Musik vid bassängen", url: source.url, from: date, unavailableAmenities: ["sauna"] }] });
  assert.equal(card(search(f)[0])(".notice-link").length, 1);
});

test("Release IDs must name possible days before an invalid future ID can lock out all updates", async t => {
  const { liveCatalogue } = await import("../src/live-catalogue.ts");
  const calls = t.mock.method(globalThis, "fetch", async url => Response.json(
    url.endsWith("current.v1.json") ? { ...pointer, release: "20261350T090000000Z" } : snapshot()));
  await assert.rejects(liveCatalogue(""), /Invalid release pointer/u);
  assert.equal(calls.mock.callCount(), 1);
});

test("Release counts keep the snapshot when an empty or duplicate facility index arrives", async t => {
  const { liveListedPoolCount } = await import("../src/live-catalogue.ts");
  let ids = [];
  t.mock.method(globalThis, "fetch", async url => Response.json(
    url.endsWith("current.v1.json") ? pointer : { version: 1, generatedAt: source.checkedAt, ids }));
  assert.equal(await liveListedPoolCount("se"), undefined);
  ids = ["pool", "pool"];
  assert.equal(await liveListedPoolCount("se"), undefined);
  ids = ["pool", "second"];
  assert.equal(await liveListedPoolCount("se"), 2);
});

test("Release Sweden counts and catalogues exclude reserved Nordic IDs even if the market field is absent", async t => {
  const { liveListedPoolCount, liveCatalogue } = await import("../src/live-catalogue.ts");
  const nordic = snapshot();
  nordic.facilities[0].id = "dk-pool";
  t.mock.method(globalThis, "fetch", async url => Response.json(url.endsWith("current.v1.json") ? pointer
    : url.endsWith("catalog.v1.json") ? nordic : { version: 1, generatedAt: source.checkedAt, ids: ["dk-pool"] }));
  assert.equal(await liveListedPoolCount("se"), undefined);
  await assert.rejects(liveCatalogue(""), /Invalid release catalogue/u);
});

test("Release statistics can read the referenced catalogue when the small index is missing", async t => {
  const { marketStatistics } = await import("../src/live-catalogue.ts");
  const data = snapshot();
  data.facilities[0].municipalityCode = "0180";
  const urls = [];
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(url);
    if (url.endsWith("current.v1.json")) return Response.json(pointer);
    return url.endsWith("facility-ids.v1.json") ? new Response("", { status: 404 }) : Response.json(data);
  });
  assert.equal((await marketStatistics("se"))["0180"].listedPools, 1);
  assert.equal(urls.at(-1), "https://voltura.se/swim/data/releases/" + release + "/catalog.v1.json");
});

test("Release statistics recover from totals assigned to an unknown municipality", async t => {
  const { marketStatistics } = await import("../src/live-catalogue.ts");
  const data = snapshot();
  data.facilities[0].municipalityCode = "0180";
  const statistics = { "9999": { listedPools: 1, spa: 0, sauna: 0, hotTub: 0 } };
  t.mock.method(globalThis, "fetch", async url => Response.json(url.endsWith("current.v1.json") ? pointer
    : url.endsWith("catalog.v1.json") ? data : { version: 1, generatedAt: source.checkedAt, ids: ["pool"], statistics }));
  assert.equal((await marketStatistics("se"))["0180"]?.listedPools, 1);
});

test("Release cache cleanup retains the live copy if a damaged newer response was already stored", async t => {
  const { liveCatalogue, offlineCatalogue } = await import("../src/live-catalogue.ts");
  const root = "https://voltura.se/swim/data/releases/";
  const bad = root + "20261228T093000000Z/catalog.v1.json";
  const saved = new Map([[bad, new Response("broken")]]);
  mockStorage(t, { match: async url => saved.get(url)?.clone(), keys: async () => [...saved.keys()].map(url => new Request(url)),
    put: async (url, response) => saved.set(url, response), delete: async request => saved.delete(typeof request === "string" ? request : request.url) });
  t.mock.method(globalThis, "fetch", async url => Response.json(url.endsWith("current.v1.json") ? pointer : snapshot()));
  assert.equal((await liveCatalogue("")).release, release);
  assert.equal((await offlineCatalogue())?.release, release);
});

test("Release dictionaries arriving late cannot recreate a retired release after cleanup", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  const root = "https://voltura.se/swim/data/releases/";
  const saved = new Map([[root + "20261228T093000000Z/catalog.v1.json", Response.json(snapshot())]]);
  mockStorage(t, { match: async url => saved.get(url)?.clone(), keys: async () => [...saved.keys()].map(url => new Request(url)),
    put: async (url, response) => saved.set(url, response), delete: async request => saved.delete(typeof request === "string" ? request : request.url) });
  t.mock.method(globalThis, "fetch", async () => Response.json({ version: 1, locale: "en", texts: { Boka: "Book" } }));
  assert.equal((await sourceDictionary(release, "en", () => {})).get("Boka"), "Book");
  assert.equal(saved.size, 1);
});

test("Release admission restrictions cannot advertise private hire or school access as open walk-in", () => {
  for (const nonPublicAccess of ["schoolClubOnly", "privateHire", "bookingRequired"]) {
    const f = fixture({ nonPublicAccess });
    assert.equal(search(f, { open: true }).length, 0);
    assert.equal(search(f, { plan: { date, minute: 600, duration: 30 } }).length, 0);
  }
});

test("Release validation rejects impossible pool temperatures that would pass every warmth filter", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  for (const temperature of [[60, 90], [4, 99], 72, -10]) {
    assert.equal(isCatalogue(snapshot({ pools: [{ name: "Temperature", temperature }] })), false);
  }
  assert.equal(isCatalogue(snapshot({ pools: [{ name: "Cold", temperature: [4, 4] }] })), true);
  assert.equal(isCatalogue(snapshot({ pools: [{ name: "Merivesiallas", temperature: [0, 22] }] })), true);
});

test("Release validation rejects inverted exception limits instead of announcing an accidental closure", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  assert.equal(isCatalogue(snapshot({ exceptions: [{ from: date, to: date, floor: 880, cap: 860 }] })), false);
});

test("Release validation refuses a string-valued ongoing flag that otherwise creates a permanent warning", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  assert.equal(isCatalogue(snapshot({ notices: [{ url: source.url, text: "Old job", ongoing: "false" }] })), false);
});

const { publicHoursFor } = await import("../src/availability.ts");
const lanes = (start, end, publicLanes = 0, length = 25) => ({ ...source, length, title: "Lanes", from: date, to: date,
  windows: [{ date, start, end, publicLanes, activities: [] }] });
const earlyAdmission = () => [hours(630, 780, { poolLength: 25 }), hours(585, 630, { label: "Admission", kind: "entry", entryBeforeSwim: true })];

test("Timetable allows early entry while the swimming lanes are still closed", () => {
  const f = fixture({ hours: earlyAdmission(), schedules: [lanes(540, 630)] });
  assert.equal(search(f, { plan: { date, minute: 600 }, length: 25 }).length, 1);
});

test("Timetable checks lanes when swimming begins even without a minimum duration", () => {
  const f = fixture({ hours: earlyAdmission(), schedules: [lanes(630, 720)] });
  assert.equal(search(f, { plan: { date, minute: 600 }, length: 25 }).length, 0);
});

test("Timetable shows the number of lanes for the swim and not the earlier check-in", () => {
  const f = fixture({ hours: earlyAdmission(), schedules: [lanes(585, 630, 1), lanes(630, 780, 4)] });
  assert.deepEqual(search(f, { plan: { date, minute: 600, duration: 30 }, length: 25 })[0].laneInfo, [{ length: 25, count: 4 }]);
});

test("Timetable omits lane totals at the wrong entrance from the chosen plan", () => {
  const f = fixture({ location: [56, 13], schedules: [lanes(540, 720, 1)] });
  f.sections.push(fixture({ id: "east", name: "East", location: [59, 18], schedules: [lanes(540, 720, 4)] }).sections[0]);
  const [result] = search(f, { plan: { date, minute: 600 }, length: 25 }, [59, 18]);
  assert.equal(result.nearestSection.id, "east");
  assert.deepEqual(result.laneInfo, [{ length: 25, count: 4 }]);
});

test("Timetable does not assign the other basin’s lanes to a named programme", () => {
  const f = fixture({ hours: [hours(540, 720, { poolLength: 50 })], pools: [
    { name: "Long", kind: "lap", length: 50 }, { name: "Short", kind: "lap", length: 25 },
  ], schedules: [lanes(540, 720, 2), lanes(540, 720, 4, 50)] });
  assert.deepEqual(search(f, { plan: { date, minute: 600 } })[0].laneInfo, [{ length: 50, count: 4 }]);
});

test("Timetable blocks a warm-water programme with no public lanes even when a colder pool is free", () => {
  const f = fixture({ hours: [hours(480, 900, { poolName: "Warm", poolLength: 25 })],
    pools: [{ name: "Warm", kind: "lap", length: 25, temperature: [31, 32] }, { name: "Cold", kind: "lap", length: 50, temperature: [29, 30] }],
    schedules: [lanes(540, 720)] });
  assert.equal(search(f, { temperature: 29, plan: { date, minute: 600 } }).length, 0);
  assert.equal(search(f, { temperature: 29, open: true }).length, 0);
  assert.equal(search(f, { temperature: 29, open: 60 }).length, 0);
});

test("Timetable keeps a facility awaiting its opening out of walk-in and arrival matches", () => {
  const f = { ...fixture(), upcoming: true };
  for (const filter of [{ open: true }, { open: 60 }, { plan: { date, minute: 600 } }]) assert.equal(search(f, filter).length, 0);
  assert.equal(search(f).length, 1);
  assert.equal(detail(f, "hours", { date, minute: 600 })(".planned-summary .badge.open").length, 0);
});

test("Timetable excludes off-season reception editions from confirmed closure checks", () => {
  const gate = { kind: "entry", label: "Reception" };
  const closed = hours(480, 900, { ...gate, validFrom: date, validTo: date, week: Array.from({ length: 7 }, () => []) });
  const future = hours(480, 900, { ...gate, validFrom: "2027-03-01", validTo: "2027-05-01" });
  const f = fixture({ hours: [hours(660, 840), closed, future] });
  const status = availability(f, ctx.now, true);
  assert.notEqual(status.kind, "opens");
  assert.deepEqual(publicHoursFor(f.sections[0], f.sections[0].hours[0], date), []);
});

test("Timetable gives an explicit opening precedence over alternating weekly hours", () => {
  const day = "2027-01-11";
  const f = fixture({ hours: [hours(480, 900, { closedOnEvenWeekday: 0 })],
    exceptions: [{ kind: "swim", label: "Lap", from: day, to: day, intervals: [{ start: 600, end: 720 }] }] });
  const [s] = f.sections;
  assert.deepEqual(hoursFor(s, s.hours[0], day), [{ start: 600, end: 720 }]);
  assert.deepEqual(hoursFor(s, s.hours[0], "2027-01-25"), []);
});

const { directoryRecovery } = await import("../src/directory-recovery.ts");
const recover = (venue, criteria) => directoryRecovery([venue], { ...initialFilters(), ...criteria }, undefined, ctx.now, true);
const checker = period => hours(480, 900, { week: Array.from({ length: 7 }, () => period) });

test("Suggestions recheck all sessions when the first is too short for the requested swim", () => {
  const f = fixture({ hours: [checker([{ start: 630, end: 650 }, { start: 720, end: 780 }])] });
  assert.deepEqual(recover(f, { plan: { date, minute: 600, duration: 45 } }), { kind: "time", plan: { date, minute: 720, duration: 45 } });
});

test("Suggestions use the end of a lane closure when an open pool has no public lanes yet", () => {
  const f = fixture({ schedules: [lanes(580, 665)] });
  assert.deepEqual(recover(f, { open: true, length: 25 }), { kind: "time", plan: { date, minute: 665 } });
  assert.notEqual(recover(fixture({ schedules: [lanes(580, 900)] }), { open: true, length: 25 }).kind, "time");
});

test("Suggestions check later ticket sales when swimming itself is continuous", () => {
  const f = fixture({ hours: [hours(480, 900), { ...checker([{ start: 630, end: 645 }, { start: 690, end: 775 }]),
    kind: "entry", label: "Tickets" }], schedules: [lanes(580, 660)] });
  assert.deepEqual(recover(f, { plan: { date, minute: 600 }, length: 25 }), { kind: "time", plan: { date, minute: 690 } });
});

test("Suggestions never move the visitor backwards from a later planned arrival", () => {
  const f = fixture({ schedules: [lanes(580, 665), lanes(700, 740)] });
  assert.deepEqual(recover(f, { plan: { date, minute: 705, duration: 30 }, length: 25 }),
    { kind: "time", plan: { date, minute: 740, duration: 30 } });
});

test("Suggestions point out the membership setting when it alone excludes a result", () => {
  assert.deepEqual(recover(fixture(), { access: "memberSwimming" }), { kind: "remove", filter: "access", count: 1 });
});

test("Suggestions can identify a booking requirement filter without dropping accessibility", () => {
  const f = fixture({ amenities: { accessible: { available: true } } });
  const criteria = { booking: "bookingRequired", amenities: new Set(["accessible"]) };
  assert.deepEqual(recover(f, criteria), { kind: "remove", filter: "booking", count: 1 });
  assert.deepEqual(recover(fixture(), criteria), { kind: "filters" });
});

test("Suggestions use the same municipality suffix as a normal directory query", () => {
  const f = { ...fixture(), municipalityCode: "0180" };
  assert.equal(search(f, { query: "Stockholm kommun" }).length, 1);
  assert.equal(search(f, { query: "kommun" }).length, 0);
  assert.equal(search(f, { query: "Danderyd kommun" }).length, 0);
  assert.deepEqual(recover(f, { query: "Stockholm kommun", length: 50 }), { kind: "remove", filter: "length", count: 1 });
});

test("a broken newer offline catalogue cannot evict a usable translation", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  const root = "https://voltura.se/swim/data/releases/";
  const saved = new Map([[root + "20261228T093000000Z/catalog.v1.json", new Response("broken")],
    [root + release + "/catalog.v1.json", Response.json(snapshot())]]);
  mockStorage(t, { match: async url => saved.get(url)?.clone(), keys: async () => [...saved.keys()].map(url => new Request(url)),
    put: async (url, response) => saved.set(url, response), delete: async request => saved.delete(typeof request === "string" ? request : request.url) });
  const network = t.mock.method(globalThis, "fetch", async () => Response.json({ version: 1, locale: "en", texts: { Boka: "Book" } }));
  assert.equal((await sourceDictionary(release, "en", () => {})).get("Boka"), "Book");
  network.mock.mockImplementation(async () => { throw Error("offline"); });
  assert.equal((await sourceDictionary(release, "en", () => {})).get("Boka"), "Book");
  assert.equal(network.mock.callCount(), 1);
});

test("one malformed translation leaves the rest of the language available", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  mockStorage(t, { match: async () => undefined });
  t.mock.method(globalThis, "fetch", async () => Response.json({
    version: 1, locale: "en", texts: { Boka: "Book", " ": "No source", Bastu: " ", Bad: null },
  }));
  assert.deepEqual(await sourceDictionary(release, "en", () => {}), new Map([["Boka", "Book"]]));
});

test("offline visitors retain valid entries in a partially corrupt language file", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  mockStorage(t, { match: async () => Response.json({ version: 1, locale: "en", texts: { Boka: "Book", Bastu: false } }) });
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw Error("offline"); });
  assert.deepEqual(await sourceDictionary(release, "en", () => {}), new Map([["Boka", "Book"]]));
  assert.equal(fetch.mock.callCount(), 1);
});

test("publisher dates cannot roll over to a different day or depend on the visitor’s time zone", async t => {
  const { liveCatalogue } = await import("../src/live-catalogue.ts");
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  let value;
  const calls = t.mock.method(globalThis, "fetch", async url => Response.json(
    url.endsWith("current.v1.json") ? { ...pointer, publishedAt: value } : snapshot()));
  for (value of ["2026-02-29T11:00:00Z", "2026-12-28T24:00:00Z", "2026-12-28T12:15:00", "12", "2026-12-28"]) {
    calls.mock.resetCalls();
    await assert.rejects(liveCatalogue(""), /Invalid release pointer/u);
    assert.equal(calls.mock.callCount(), 1);
    assert.equal(isCatalogue({ ...snapshot(), generatedAt: value }), false);
  }
  assert.ok(isCatalogue({ ...snapshot(), generatedAt: "2028-02-29T22:30:12+01:00" }));
});

test("repeated timetable days stay distinct from validated source timestamps", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  const leapDay = "2028-02-29";
  const data = snapshot({ exceptions: [
    { from: leapDay, to: leapDay },
    { from: leapDay, to: "2028-03-01" },
  ] });
  assert.ok(isCatalogue(data));
  const [first, second] = data.facilities[0].sections[0].exceptions;
  // The same instant has already been accepted for directories[].checkedAt.
  second.to = source.checkedAt;
  second.from = source.checkedAt;
  assert.equal(isCatalogue(data), false);
  second.from = second.to = "2027-02-29";
  assert.equal(isCatalogue(data), false);
  second.from = second.to = first.from;
  assert.ok(isCatalogue(data));
});

test("impossible source dates cannot renew an expired schedule or price", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  for (const checkedAt of ["2026-11-31", "2026-02-30T12:00Z", "15 December 2026"]) {
    assert.equal(isCatalogue(snapshot({ schedules: [{ ...source, checkedAt, title: "Lanes" }] })), false);
    assert.equal(isCatalogue(snapshot({ admission: [{ ...source, title: "Prices", checkedAt, prices: [], terms: [] }] })), false);
  }
  assert.ok(isCatalogue(snapshot({ schedules: [{ ...source, checkedAt: "2026-11-30", title: "Lanes" }] })));
});

test("a venue cannot be cached under an ID that the public index would discard", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  for (const id of ["-invalid", "a".repeat(101)]) {
    const data = snapshot();
    data.facilities[0].id = id;
    assert.equal(isCatalogue(data), false);
  }
});

test("dated lane schedules keep their own source link and check time", () => {
  const page = detail(fixture({ schedules: [{ ...source, title: "Lanes", url: source.url + "lanes", checkedAt: "2026-12-27T18:20:00Z" }] }));
  assert.match(page('.sources a[href$="/lanes"]').parent().text(), /7:20|19:20/u);
});

test("a closure notice keeps the direct evidence in the official source list", () => {
  const page = detail(fixture({ closure: { url: source.url + "closure", text: "Closed", from: date, to: date } }));
  assert.equal(page('.sources a[href$="/closure"]').length, 1);
});

test("visitor contact evidence includes separate phone and email sources without invented checks", async () => {
  const { isCatalogue } = await import("../src/catalogue-schema.mjs");
  const contact = { phone: "08 555 55", email: "hello@pool.example", source: source.url + "contact",
    phoneSource: source.url + "phone", emailSource: source.url + "email" };
  const page = detail(fixture({ contact }));
  for (const link of [contact.source, contact.phoneSource, contact.emailSource]) {
    const item = page('.sources a[href="' + link + '"]');
    assert.equal(item.length, 1);
    assert.doesNotMatch(item.parent().text(), /checked/iu);
  }
  assert.equal(isCatalogue(snapshot({ contact: { ...contact, source: "invalid" } })), false);
});

test("date-only evidence cannot display the formatting anchor as the time of check", () => {
  const page = detail(fixture({ pools: [{ name: "Lap", lanes: 4, lanesSource: { url: source.url + "lanes", checkedAt: "2026-12-23" } }] }));
  const proof = page('.sources a[href$="/lanes"]').parent().text();
  assert.match(proof, /Dec 23/u);
  assert.doesNotMatch(proof, /\d:\d\d/u);
});

test("merged admission checks compare instants including offsets", () => {
  const entry = { ...source, title: "Fees", prices: ["99 kr"], terms: [] };
  const f = fixture({ admission: [{ ...entry, checkedAt: "2026-12-28T10:00:00+02:00" }] });
  f.sections.push({ ...f.sections[0], id: "other", name: "Other", admission: [{ ...entry, checkedAt: "2026-12-28T08:30:00Z" }] });
  const fees = detail(f)('[data-disclosure="visit"]');
  assert.match(fees.text(), /9:30/u);
  assert.equal(fees.find("a").length, 1);
});

test("overlapping revisions of a dated programme cannot offer conflicting visits", () => {
  const period = { validFrom: date, validTo: addDays(date, 1) };
  const morning = hours(480, 720, period), afternoon = hours(780, 960, period);
  for (const entries of [[morning, afternoon], [afternoon, morning]]) {
    const f = fixture({ hours: entries });
    assert.equal(hoursFor(f.sections[0], morning, date), null);
    assert.equal(availability(f, ctx.now, true).kind, "unconfirmed");
    assert.equal(search(f, { plan: { date, minute: 600 } }).length, 0);
    assert.equal(detail(f)(".hours-group .is-today .interval").length, 0);
  }
  const repeated = fixture({ hours: [morning, { ...morning }] });
  assert.equal(availability(repeated, ctx.now, true).kind, "open");
  const corrected = fixture({ hours: [morning, afternoon], exceptions: [{ from: date, to: date, intervals: [{ start: 590, end: 750 }] }] });
  assert.equal(availability(corrected, ctx.now, true).kind, "open");
});

test("an exception for a current stale edition cannot borrow last month’s fresh check", () => {
  const past = hours(540, 780, { validFrom: "2026-11-01", validTo: "2026-11-30" });
  const active = hours(540, 780, { validFrom: date, validTo: date, source: { ...source, checkedAt: "2026-12-19T10:00Z" } });
  const f = fixture({ hours: [past, active], exceptions: [{ from: date, to: date, intervals: [{ start: 480, end: 720 }] }] });
  assert.equal(search(f, { open: true }).length, 0);
  assert.equal(availability(f, ctx.now, true).kind, "unconfirmed");
});

test("a private timetable cannot leak into a public area’s today line", () => {
  const f = fixture({ hours: [hours(540, 690)] });
  f.sections.push(fixture({ id: "club", nonPublicAccess: "schoolClubOnly", hours: [hours(690, 990)] }).sections[0]);
  assert.deepEqual(availability(f, ctx.now, true).today, [{ start: 540, end: 690 }]);
});

test("private hire and school-only controls take precedence over a stale public booking marker", () => {
  for (const nonPublicAccess of ["privateHire", "schoolClubOnly"]) {
    const f = fixture({ nonPublicAccess, reservationOnly: true, hours: [checker([{ start: 600, end: 800, restricted: true, publicBookable: true }])] });
    assert.equal(availability(f, ctx.now, true).kind, "unconfirmed");
    assert.deepEqual(availability(f, ctx.now, true).today, []);
  }
});

test("a selected programme survives a search for the next usable arrival", async () => {
  const { swimProgrammeKey } = await import("../src/availability.ts");
  const chosen = hours(720, 840, { label: "Lap" });
  const f = fixture({ hours: [hours(620, 710, { label: "Play" }), chosen] });
  const programme = swimProgrammeKey(chosen);
  assert.deepEqual(recover(f, { plan: { date, minute: 600, programme, duration: 30 } }),
    { kind: "time", plan: { date, minute: 720, programme, duration: 30 } });
});

test("municipality recovery normalizes pasted spacing the same way as the directory", () => {
  const f = { ...fixture(), municipalityCode: "0180" };
  const query = "Danderyd  \t kommun";
  assert.deepEqual(recover(f, { query }), recover(f, { query: "Danderyd kommun" }));
});

test("a duration search keeps a confirmed later cutoff when admission windows overlap", () => {
  const f = fixture({ hours: [hours(540, 900), { ...checker([{ start: 500, end: 645 }, { start: 590, end: 800 }]),
    kind: "entry", label: "Tickets" }] });
  const [match] = search(f, { plan: { date, minute: 600, duration: 60 } });
  assert.equal(match.status.end, 800);
  assert.equal(match.planMatches.get("main").lastEntry, 800);
});

test("public lane information does not repeat the same count from duplicated documents", () => {
  const f = fixture({ schedules: [lanes(500, 720, 4), lanes(500, 720, 4)] });
  assert.deepEqual(search(f, { plan: { date, minute: 600 }, length: 25 })[0].laneInfo, [{ length: 25, count: 4 }]);
});

test("lane counts from overlapping schedules cannot contradict each other on a card", () => {
  const f = fixture({ schedules: [lanes(500, 720, 4), lanes(540, 690, 2)] });
  assert.deepEqual(search(f, { plan: { date, minute: 600 }, length: 25 })[0].laneInfo, []);
});

test("a shared visit honors a selected basin length and minimum temperature", () => {
  const f = fixture({ pools: [{ name: "Lap", kind: "lap", length: 25, temperature: [27, 28] }] });
  for (const chosen of [{ length: 50 }, { temperature: 30 }]) {
    assert.equal(search(f, { plan: { date, minute: 600, ...chosen } }).length, 0);
  }
  assert.equal(search(f, { plan: { date, minute: 600, length: 25, temperature: 27 } }).length, 1);
});

test("each area has its own official timetable link when the pool uses different sources", () => {
  const f = fixture();
  f.sections.push(fixture({ id: "play", name: "Play", sources: {
    hours: { ...source, url: source.url + "play" }, facts: source } }).sections[0]);
  const page = detail(f);
  assert.equal(page('[data-detail-section="play"] .hours-source a').attr("href"), source.url + "play");
});

test("dates for identical notices in two indoor areas are not combined under one heading", () => {
  const event = { from: date, to: date, url: source.url, text: "Service" };
  const f = fixture({ notices: [event] });
  f.sections.push(fixture({ id: "play", name: "Play", notices: [{ ...event, to: addDays(date, 1) }] }).sections[0]);
  const page = detail(f);
  assert.deepEqual(page(".notice-group h2").map((_, el) => page(el).text()).get(), ["Main", "Play"]);
  assert.equal(page(".notice-group").first().find("time").length, 1);
  assert.match(page(".notice-preview").text(), /Main/u);
});

test("the contact for one section is identified even if the other has no contact details", () => {
  const f = fixture({ contact: { phone: "08 555 55" } });
  f.sections.push(fixture({ id: "play", name: "Play" }).sections[0]);
  const page = detail(f);
  assert.equal(page(".contact-section h3").text(), "Main");
});

test("the same phone repeated by one area cannot be attributed to both", () => {
  const f = fixture({ contact: { phone: "08-555 55 / +46 8 555 55" } });
  f.sections.push(fixture({ id: "play", name: "Play", contact: { email: "play@example.org" } }).sections[0]);
  const page = detail(f);
  assert.equal(page('a[href^="tel:"]').closest(".contact-section").find("h3").text(), "Main");
  assert.equal(page('a[href^="tel:"]').length, 1);
});

test("documents with different legacy labels preserve their own date selector when details refresh", () => {
  const file = { ...source, url: source.url + "lanes", from: date, to: date, windows: [
    { date, start: 540, end: 600, publicLanes: 3, activities: [] }] };
  const page = detail(fixture({ schedules: [{ ...file, label: "Short" }, { ...file, label: "Long" }] }));
  assert.equal(new Set(page("details.schedule").map((_, el) => page(el).attr("data-disclosure")).get()).size, 2);
});

test("two dated issues of one lane document have independent disclosure state", () => {
  const file = { ...source, title: "Lanes", url: source.url + "weekly", from: date, to: date, windows: [
    { date, start: 540, end: 600, publicLanes: 3, activities: [] }] };
  const page = detail(fixture({ schedules: [file, { ...file, to: addDays(date, 2) }] }));
  assert.equal(new Set(page("details.schedule").map((_, el) => page(el).attr("data-disclosure")).get()).size, 2);
});

test("one-day PDF links never repeat the same date as a range", () => {
  const file = { ...source, title: "Schema", url: source.url + "schedule.pdf", length: 25, from: date, to: date };
  const page = detail(fixture({ schedules: [file] }));
  assert.equal(page(".schedule-source a").text().match(/Dec 28, 2026/gu)?.length, 1);
});

test("a named lane document without a timestamp stays in sources without a fabricated date", () => {
  const page = detail(fixture({ schedules: [{ title: "Short pool", url: source.url + "short" }] }));
  const link = page('.sources a[href$="/short"]');
  assert.equal(link.length, 1);
  assert.equal(link.closest("li").find("small").length, 0);
});

test("weekly swim conditions include both current editions but not the retired one", () => {
  const rule = (days, note) => hours(480, 900, { validFrom: addDays(date, -2), validTo: addDays(date, days), notes: [note] });
  const page = detail(fixture({ hours: [rule(4, "Main rule"), rule(1, "Additional rule"), rule(-1, "Old")] }));
  assert.deepEqual(page(".hours-group li").map((_, el) => page(el).text()).get(), ["Main rule", "Additional rule"]);
});

test("a verified bookable interval is labelled even outside the booking-only section header", () => {
  const page = detail(fixture({ reservationOnly: true, hours: [checker([
    { start: 540, end: 600, publicBookable: true, restricted: true },
    { start: 610, end: 700, restricted: true, note: "Swim team" }])] }));
  assert.match(page(".hours-grid .is-today dd").text(), /Booking required/u);
  assert.match(page(".hours-grid .is-today dd").text(), /Swim team/u);
});

test("a multi-day schedule change includes the holiday in its middle", () => {
  const page = detail(fixture({ holidays: ["nyårsdagen"], exceptions: [
    { kind: "swim", from: "2026-12-31", to: "2027-01-02", intervals: [{ start: 600, end: 740 }] }] }));
  const row = page(".holiday dt").filter((_, el) => /Jan 1, 2027/u.test(page(el).text()));
  assert.equal(row.length, 1);
  assert.match(row.next().text(), /10:00–12:20/u);
});

test("a zero closing cap is a full-day closure", () => {
  const page = detail(fixture({ holidays: [{ name: "nyårsdagen", kind: "cap", end: 0 }] }));
  assert.equal(page(".holiday dd").first().text(), "Closed");
});

test("the holiday summary cannot simultaneously promise regular hours and closure", () => {
  const page = detail(fixture({ holidays: [{ name: "nyårsdagen", kind: "regular" }, "Nyårsdagen"] }));
  const rows = page(".holiday dt").filter((_, el) => /Jan 1, 2027/u.test(page(el).text()));
  assert.equal(rows.length, 1);
  assert.equal(rows.next().text(), "Closed");
});

test("a public area with missing hours cannot borrow a private programme for its status", async () => {
  const { statusTimetables, detailedTimetable } = await import("../src/status-timetable.ts");
  const f = fixture({ hours: [] });
  f.sections.push(fixture({ id: "hire", nonPublicAccess: "privateHire" }).sections[0]);
  assert.deepEqual(statusTimetables(f, f.sections, ctx.now, true), []);
  assert.equal(detailedTimetable(f, f.sections, ctx.now, true), undefined);
});


test("a future date cannot promote a restricted basin or one without a matching basin", async () => {
  const { poolAccessSummary } = await import("../src/status-timetable.ts");
  for (const poolName of ["Members", "Unlisted"]) {
    const f = fixture({ hours: [hours(540, 780, { validFrom: addDays(date, 1), poolName })],
      pools: [{ name: "Members", restricted: true }] });
    assert.equal(poolAccessSummary(f, f.sections, ctx.now, true), undefined);
  }
});

test("qualified future sessions do not appear in the unqualified next-swim badge", async () => {
  const { poolAccessSummary } = await import("../src/status-timetable.ts");
  const f = fixture({ hours: [hours(540, 780, { validFrom: addDays(date, 1),
    week: Array.from({ length: 7 }, () => [{ start: 540, end: 780, note: "Hotel guests only" }]) })] });
  assert.equal(poolAccessSummary(f, f.sections, ctx.now, true), undefined);
});

test("a later future edition cannot borrow an exception from an expired edition without a current check", async () => {
  const { poolAccessSummary } = await import("../src/status-timetable.ts");
  const then = addDays(date, 1);
  const old = hours(540, 780, { validFrom: addDays(date, -7), validTo: date });
  const upcoming = { ...old, validFrom: then, validTo: addDays(date, 7), source: { ...source, checkedAt: "" } };
  const f = fixture({ hours: [old, upcoming], exceptions: [{ from: then, to: then, intervals: [{ start: 560, end: 660 }] }] });
  assert.equal(poolAccessSummary(f, f.sections, ctx.now, true), undefined);
});

test("future badges recognise the same Nordic qualification words as current timetable summaries", async () => {
  const { poolAccessSummary } = await import("../src/status-timetable.ts");
  for (const label of ["Kun 18+", "Vain naisille", "Bare voksne", "Forening"]) {
    const f = fixture({ hours: [hours(540, 780, { validFrom: addDays(date, 1), label })] });
    assert.equal(poolAccessSummary(f, f.sections, ctx.now, true), undefined, label);
  }
});

test("family swim notes and multiple usable pools do not suppress a published date", async () => {
  const { poolAccessSummary } = await import("../src/status-timetable.ts");
  const tomorrow = addDays(date, 1);
  for (const note of ["Familjebad och en bana för motionssim", "Morgenbad", "Endast motionssim", "Skollov", "Kun banesvømning"]) {
    const f = fixture({ hours: [hours(540, 780, { validFrom: tomorrow, poolKind: "leisure",
      week: Array.from({ length: 7 }, () => [{ start: 540, end: 780, note }]) })],
      pools: [{ name: "Lap", kind: "lap", quantity: 2, length: 25 }] });
    assert.deepEqual(poolAccessSummary(f, f.sections, ctx.now, true), { kind: "publishedFutureSwim", date: tomorrow, start: 540 });
  }
});

const sourceResponse = texts => Response.json({ version: 1, locale: "es", texts });

test("language recovery combines usable entries when the cache and download have different damage", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  mockStorage(t, { match: async () => sourceResponse({ Första: "Primera", Andra: null }) });
  t.mock.method(globalThis, "fetch", async () => sourceResponse({ Första: " ", Andra: "Segunda" }));
  const copy = await sourceDictionary(release, "es", () => {});
  assert.equal(copy.get("Första"), "Primera");
  assert.equal(copy.get("Andra"), "Segunda");
});

test("language recovery repairs the active translation after reconnecting to the same release", async t => {
  const { refreshSourceText, localizedSource } = await import("../src/source-text.ts");
  const id = "20261228T093100000Z";
  const label = "Försök på nytt efter avbrottet";
  const other = "En annan sida";
  mockStorage(t, { match: async () => undefined });
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => sourceResponse({
    [label]: ++calls === 1 ? null : "Vuelve a intentarlo después de la interrupción", [other]: "Otra página",
  }));
  await refreshSourceText("es", id, () => {});
  assert.equal(localizedSource(other, "es").text, "Otra página");
  assert.equal(localizedSource(label, "es").lang, "sv");
  await refreshSourceText("es", id, () => {});
  assert.equal(localizedSource(label, "es").lang, "es");
  await refreshSourceText("es", id, () => {});
  assert.equal(calls, 2);
});

test("language recovery keeps prior good entries across two different incomplete downloads", async t => {
  const { refreshSourceText, localizedSource } = await import("../src/source-text.ts");
  const id = "20261228T093200000Z";
  mockStorage(t, { match: async () => undefined });
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => sourceResponse(++calls === 1
    ? { Landgång: "Pasarela", Bryggan: null } : { Landgång: null, Bryggan: "El muelle" }));
  await refreshSourceText("es", id, () => {});
  await refreshSourceText("es", id, () => {});
  assert.equal(localizedSource("Landgång", "es").text, "Pasarela");
  assert.equal(localizedSource("Bryggan", "es").text, "El muelle");
});

test("language recovery shares a pending dictionary read across catalogue checks", async t => {
  const { refreshSourceText, localizedSource } = await import("../src/source-text.ts");
  const id = "20261228T093300000Z";
  mockStorage(t, { match: async () => undefined });
  const reply = Promise.withResolvers();
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    if (++calls === 1) return reply.promise;
    throw Error("offline");
  });
  const first = refreshSourceText("es", id, () => {});
  const second = refreshSourceText("es", id, () => {});
  reply.resolve(sourceResponse({ Huvudsida: "Página principal" }));
  await Promise.all([first, second]);
  assert.equal(localizedSource("Huvudsida", "es").text, "Página principal");
  assert.equal(calls, 1);
});

test("language recovery cannot send an offline catalogue into a retry loop on an older pointer", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  mockStorage(t, { match: async () => undefined });
  t.mock.method(globalThis, "fetch", async url => url.endsWith("current.v1.json") ? Response.json(pointer)
    : new Response("", { status: 404 }));
  let changes = 0;
  await sourceDictionary("20261228T110000000Z", "es", () => ++changes);
  assert.equal(changes, 0);
  await sourceDictionary("20261228T070000000Z", "es", () => ++changes);
  assert.equal(changes, 1);
});

test("release turnover recovers country counts if the referenced facility index was retired", async t => {
  const { liveListedPoolCount } = await import("../src/live-catalogue.ts");
  const next = { ...pointer, release: "20261228T094000000Z" };
  let reads = 0;
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("current.v1.json")) return Response.json(++reads > 1 ? next : pointer);
    if (url.includes(release)) return new Response("", { status: 404 });
    return Response.json({ version: 1, generatedAt: source.checkedAt, ids: ["pool", "other"] });
  });
  assert.equal(await liveListedPoolCount("se"), 2);
  assert.equal(reads, 2);
});

test("release turnover recovers statistics if the fallback catalogue disappears after an unusable index", async t => {
  const { marketStatistics } = await import("../src/live-catalogue.ts");
  const next = { ...pointer, release: "20261228T095000000Z" };
  let reads = 0;
  const statistics = { "0180": { listedPools: 1, spa: 0, sauna: 0, hotTub: 0 } };
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("current.v1.json")) return Response.json(++reads > 1 ? next : pointer);
    if (!url.includes(release)) return Response.json({ version: 1, generatedAt: source.checkedAt, ids: ["pool"], statistics });
    return url.endsWith("facility-ids.v1.json") ? new Response("{") : new Response("", { status: 404 });
  });
  assert.deepEqual(await marketStatistics("se"), statistics);
  assert.equal(reads, 2);
});

test("language recovery never combines partial translations from different releases", async t => {
  const { refreshSourceText, localizedSource } = await import("../src/source-text.ts");
  mockStorage(t, { match: async () => undefined });
  const reply = Promise.withResolvers();
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => ++calls === 1 ? reply.promise :
    sourceResponse({ Huvudsida: null, Betalsida: "Pago" }));
  const stale = refreshSourceText("es", "20261228T093500000Z", () => {});
  await refreshSourceText("es", "20261228T093600000Z", () => {});
  reply.resolve(sourceResponse({ Huvudsida: "Página principal", Betalsida: null }));
  await stale;
  assert.equal(localizedSource("Huvudsida", "es").lang, "sv");
  assert.equal(localizedSource("Betalsida", "es").text, "Pago");
});

test("release turnover limits retries even when every facility index is missing", async t => {
  const { liveListedPoolCount } = await import("../src/live-catalogue.ts");
  let reads = 0;
  t.mock.method(globalThis, "fetch", async url => url.endsWith("current.v1.json")
    ? Response.json({ ...pointer, release: `20261228T09${10 + ++reads}00000Z` }) : new Response("", { status: 404 }));
  assert.equal(await liveListedPoolCount("se"), undefined);
  assert.equal(reads, 2);
});

test("conflicting dated booking editions do not certify a closure", () => {
  const booked = start => ({ ...checker([{ start, end: start + 75, restricted: true, publicBookable: true }]),
    validFrom: date, validTo: addDays(date, 9) });
  const f = fixture({ reservationOnly: true, hours: [booked(570), booked(810)] });
  assert.deepEqual(availability(f, ctx.now, true), { kind: "unconfirmed", today: [] });
});

test("an unresolved booking day cannot be replaced with tomorrow’s recurring hours", () => {
  const booking = checker([{ start: 540, end: 810, restricted: true, publicBookable: true }]);
  const f = fixture({ reservationOnly: true, hours: [booking], exceptions: [{ from: date, to: date, unconfirmed: true }] });
  assert.deepEqual(availability(f, ctx.now, true), { kind: "unconfirmed", today: [] });
  const known = addDays(date, 2);
  f.sections[0].hours.push({ ...booking, label: "New season", validFrom: known, validTo: addDays(known, 7) });
  assert.equal(availability(f, ctx.now, true).date, known);
});

test("a cached machine translation cannot override a reviewed holiday in a newer app", async t => {
  const { refreshSourceText, toggleSourceOriginal } = await import("../src/source-text.ts");
  const { loadCataloguePhrases, localizedSource } = await import("../src/catalogue-localization.ts");
  mockStorage(t, { match: async () => sourceResponse({ "annandag jul": "Día del boxeo", "Ny text": "Texto nuevo" }) });
  t.mock.method(globalThis, "fetch", async () => { throw Error("offline"); });
  await refreshSourceText("es", "20261228T093700000Z", () => {});
  await loadCataloguePhrases("es", () => {});
  assert.deepEqual(localizedSource("annandag jul", "es"), { text: "Segundo día de Navidad", lang: "es" });
  assert.equal(localizedSource("Ny text", "es").text, "Texto nuevo");
  toggleSourceOriginal();
  try { assert.deepEqual(localizedSource("annandag jul", "es"), { text: "annandag jul", lang: "sv" }); }
  finally { toggleSourceOriginal(); }
});

test("reviewed event names work in a language with no published dictionary", async () => {
  const { loadCataloguePhrases, localizedSource } = await import("../src/catalogue-localization.ts");
  await Promise.all(["de", "fi"].map(locale => loadCataloguePhrases(locale, () => {})));
  assert.equal(localizedSource("midsommarafton", "fi", true).text, "Juhannusaatto");
  assert.equal(localizedSource("Dag före nyårsafton", "de", true).text, "Tag vor Silvester");
  assert.equal(localizedSource("Dag före nyårsafton 2027", "de", true).lang, "sv");
  assert.equal(localizedSource("GymCage 45 min", "de").lang, "de");
});

test("admission titles and area restrictions reject stale machine translations in the website", async t => {
  const { refreshSourceText } = await import("../src/source-text.ts");
  const title = "Endast badgäster med eget kort";
  const scope = "Endast vid bokad simning i norra hallen";
  const other = "Bilder från trädgården";
  mockStorage(t, { match: async () => sourceResponse({ [title]: "Entrada gratuita", [scope]: "Todas las piscinas",
    [other]: "Fotos del jardín" }) });
  await refreshSourceText("es", "20261228T093800000Z", () => {});
  const f = fixture({ admission: [{ ...source, title, scope, prices: ["Vuxna 85 kr"], terms: [] }],
    visit: { links: [{ url: "https://pool.example/garden", title: other }] } });
  const page = load(facilityDetail(f, [f], "hours", { ...ctx, locale: "es" }));
  const admission = page('[data-disclosure="visit"]').text();
  assert.ok(admission.includes(title));
  assert.ok(admission.includes(scope));
  assert.ok(admission.includes("Fotos del jardín"));
  assert.doesNotMatch(admission, /Entrada gratuita|Todas las piscinas/u);
});

test("older dictionaries cannot expose leftover model tokens or unreadable characters", async t => {
  const { sourceDictionary } = await import("../src/live-catalogue.ts");
  const texts = { "Brålandabadets utomhusbassäng": "Brålandabadet útilaugar ZXQ",
    "Klarälvsbadet": "Klarälvsbadet zxqplaceazq", "Babyplask": "嬰兒 ⁇", "Pool": "�",
    "Bastu": "Gufubað", "Hvar?": "Hvar?" };
  mockStorage(t, { match: async () => Response.json({ version: 1, locale: "is", texts }) });
  const network = t.mock.method(globalThis, "fetch", async () => { throw Error("offline"); });
  const entries = await sourceDictionary(release, "is", () => {});
  assert.deepEqual(entries, new Map([["Bastu", "Gufubað"], ["Hvar?", "Hvar?"]]));
  assert.equal(network.mock.callCount(), 0, "A new copy of this immutable release would contain the same markers");
});

const planAtTen = { date, minute: 600, duration: 30 };
const lapAndPlay = [
  { name: "Lap", kind: "lap", length: 25, temperature: [26, 27] },
  { name: "Play", kind: "leisure", temperature: [30, 32] },
];

test("a leisure programme cannot borrow the lap pool’s lanes from a different basin", () => {
  const pools = lapAndPlay, schedules = [lanes(540, 720, 7)];
  for (const selector of [{ poolKind: "leisure" }, { poolName: "Play" }]) {
    const f = fixture({ hours: [hours(540, 720, selector)], pools, schedules });
    assert.deepEqual(search(f, { plan: planAtTen })[0].laneInfo, []);
  }
  const lap = fixture({ hours: [hours(540, 720, { poolKind: "lap" })], pools, schedules });
  assert.deepEqual(search(lap, { plan: planAtTen })[0].laneInfo, [{ length: 25, count: 7 }]);
});

test("a temperature-only visit displays lanes only for pools warm enough for the plan", () => {
  const f = fixture({ pools: lapAndPlay, schedules: [lanes(540, 720, 3)] });
  assert.deepEqual(search(f, { plan: { ...planAtTen, temperature: 30 } })[0].laneInfo, []);
  assert.deepEqual(search(f, { plan: planAtTen })[0].laneInfo, [{ length: 25, count: 3 }]);
});

test("one of two equal-length pools cannot claim a count that identifies only the length", () => {
  const f = fixture({ pools: [lapAndPlay[0], { ...lapAndPlay[0], name: "Other" }],
    hours: [hours(540, 720, { poolName: "Lap" })], schedules: [lanes(540, 720, 4)] });
  assert.deepEqual(search(f, { length: 25, plan: planAtTen })[0].laneInfo, []);
});

test("a confirmed shut entrance cannot supply or hide the next swim at a different unchecked entrance", () => {
  for (const end of [780, 960]) {
    const f = fixture({ hours: [hours(660, end), hours(0, 0,
      { kind: "entry", label: "Tickets", week: Array.from({ length: 7 }, () => []) })] });
    f.sections.push(fixture({ id: "other", hours: [hours(720, 840),
      hours(0, 0, { kind: "entry", label: "Reception", week: Array(7).fill(null) })] }).sections[0]);
    const status = availability(f, ctx.now, true);
    assert.deepEqual({ kind: status.kind, date: status.date, start: status.start, entryUnknown: status.entryUnknown },
      { kind: "opens", date, start: 720, entryUnknown: true });
    assert.deepEqual(status.today, [{ start: 660, end: Math.max(840, end) }]);
    assert.deepEqual(search(f, { open: true }, undefined), []);
  }
});

test("restricted areas cannot turn the next public opening or a known closure into an unknown day", () => {
  for (const nonPublicAccess of ["privateHire", "schoolClubOnly"]) {
    const f = fixture({ hours: [hours(420, 540)] });
    const restricted = fixture({ id: "club", nonPublicAccess }).sections[0];
    f.sections.push(restricted);
    const status = availability(f, ctx.now, true);
    assert.equal(status.kind, "opens");
    assert.equal(status.date, addDays(date, 1));
    assert.equal(status.start, 420);
    f.sections[0].hours = [checker([])];
    assert.equal(availability(f, ctx.now, true).kind, "closed");
    assert.equal(availability(f, ctx.now, true, [restricted]).kind, "unconfirmed");
    f.sections.push(fixture({ id: "other", hours: [] }).sections[0]);
    assert.equal(availability(f, ctx.now, true).kind, "unconfirmed");
  }
});

function entrancesForCard(first, other) {
  const section = (id, fields) => fixture({ id, name: id, location: [58, 13], address: id + " entrance", ...fields }).sections[0];
  return { ...fixture(), sections: [section("west", first), section("east", other)] };
}

test("a shared map pin keeps the earliest verified opening when location is enabled", () => {
  const f = entrancesForCard({ hours: [hours(720, 900)] }, { hours: [hours(630, 780)] });
  for (const sections of [f.sections, [...f.sections].reverse()]) {
    const [result] = search({ ...f, sections }, {}, [58.1, 13]);
    assert.equal(result.status.start, 630);
    assert.equal(result.nearestSection.id, "east");
    const page = card(result);
    assert.match(page(".card-status").text(), /10:30/u);
    assert.equal(page("button.directions").attr("data-area"), "east");
  }
});

test("a nearby unverified gate cannot replace a known opening shown for a different area", () => {
  const gate = hours(0, 0, { kind: "entry", label: "Tickets", week: Array(7).fill(null) });
  const f = entrancesForCard({ hours: [hours(630, 900), gate] },
    { hours: [hours(680, 780)], location: [58.1, 13] });
  const [result] = search(f, {}, [58, 13]);
  assert.equal(result.nearestSection.id, "east");
  assert.match(card(result)(".card-status").text(), /11:20/u);
  assert.ok(result.km > 10);
});

test("a shared pin preserves the closing time of an available area after another’s entry cutoff", () => {
  const desk = hours(480, 720, { kind: "entry", label: "Tickets" });
  const f = entrancesForCard({ hours: [hours(480, 960), desk] }, { hours: [hours(480, 840)] });
  const [result] = search(f, {}, [58, 13]);
  assert.equal(result.nearestSection.id, "east");
  assert.match(card(result)(".card-status").text(), /14:00/u);
  assert.doesNotMatch(card(result)(".card-status").text(), /Last entry/iu);
});

test("without a location the card address belongs to an area offering the displayed opening", () => {
  const f = entrancesForCard({ hours: [hours(420, 540)] }, { hours: [hours(630, 900)] });
  const [result] = search(f);
  assert.equal(result.nearestSection, undefined);
  assert.match(card(result)(".address-line").text(), /east entrance/u);
  assert.match(card(result)(".card-status").text(), /10:30/u);
});

test("availability sorts by the time shown for the nearest qualifying entrance", () => {
  const f = entrancesForCard({ hours: [hours(720, 900)] }, { hours: [hours(630, 780)], location: [58.1, 13] });
  const g = { ...fixture({ location: [58.04, 13], hours: [hours(660, 840)] }), id: "mid", name: "Mid" };
  const ordered = point => findFacilities([f, g], initialFilters(), "availability", point, ctx.now, true);
  assert.deepEqual(ordered(undefined).map(row => row.facility.id), ["pool", "mid"]);
  const visible = ordered([58, 13]);
  assert.equal(visible.find(row => row.facility.id === "pool").nearestSection.id, "west");
  assert.deepEqual(visible.map(row => row.facility.id), ["mid", "pool"]);
});

test("Visit amenities use the planned day for dated closures and reopening", () => {
  const tomorrow = addDays(date, 1);
  const notices = [{ from: date, to: date, url: source.url, text: "Reparation", unavailableAmenities: ["relaxArea"] },
    { from: tomorrow, to: tomorrow, url: source.url, text: "Stängt", unavailableAmenities: ["cafe"] }];
  const f = fixture({ notices, amenities: { cafe: { available: true }, relaxArea: { available: true } } });
  const marked = plan => {
    const page = detail(f, "pools", plan);
    return page(".amenities div:has(.available-mark) dt").toArray().map(node => page(node).text().trim());
  };
  assert.deepEqual(marked(), ["Café"]);
  assert.deepEqual(marked({ date: tomorrow, minute: 660 }), ["Relaxation area"]);
  assert.deepEqual(marked({ date: addDays(date, 32), minute: 660 }), ["Café"]);
});

test("Visit expired baby swimming links disappear from the plan and the booking list", () => {
  const f = fixture();
  f.babysim = { ...source, url: source.url + "baby", validTo: date };
  const plan = { date: addDays(date, 1), minute: 660 };
  assert.equal(detail(f, "pools")(".amenities a").length, 1);
  assert.equal(detail(f, "pools", plan)(".amenities a").length, 0);
  assert.equal(detail(f, "classes", plan)(".classes-panel a").length, 0);
  assert.equal(detail(f, "classes", plan)('[data-tab="classes"]').length, 0);
});

test("Visit classes respect explicit outages while retaining the official timetable", () => {
  const f = fixture({ closure: { from: date, text: "Stängt", url: source.url, unavailableAmenities: ["classes"] } });
  f.classes = { date, source, sessions: [{ name: "Yoga", start: 670, end: 715 }] };
  const page = detail(f, "classes");
  assert.equal(page(".class-sessions li").length, 0);
  assert.equal(page(".classes-panel a").attr("href"), source.url);
  f.sections.push({ ...fixture().sections[0], id: "other" });
  assert.equal(detail(f, "classes")(".class-sessions li").length, 1);
});

test("Visit classes do not duplicate the baby swimming page when it also lists lessons", () => {
  const url = source.url + "simskola/";
  const f = fixture({ booking: [{ title: "Lessons", url }] });
  f.babysim = { ...source, url };
  assert.deepEqual(detail(f, "classes")(".classes-panel a").toArray().map(node => node.attribs.href), [url]);
});
