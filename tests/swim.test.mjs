import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { load } from "cheerio";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { parseWeek, outdoorLandingClosure, applyOutdoorDirectoryClosure, outdoorDirectory, parseOutdoorStatus, parseContact, parseSection, indoorDirectory, indoorNotices, applyIndoorStatus,
  refreshEriksdalAdventure, refreshStockholmFacilityAmenities, refreshStockholmRenovation, refreshStockholmSupportAdmission } from "../scripts/stockholm.mjs";
import { importMedley, medleyHours, medleyRoster, parseMedley } from "../scripts/medley.mjs";
import { fetchFalkenbergCalendar, fetchPirateIslandCalendar, importRegistered, parseRegistered, registeredImages, stromsundPoolBooking } from "../scripts/registered.mjs";
import { botkyrkaPoolDetails, midgardsbadetOutdoorDetails, refreshNamedPoolLaneCounts, refreshNamedPoolTemperatures, skellefteaPoolDetails, vallentunaPoolDetails } from "../scripts/registered-pool-details.mjs";
import { norrtaljePoolDetails } from "../scripts/norrtalje-pools.mjs";
import { sourceTexts } from "../scripts/source-text.mjs";
import { applyClassTimetables, importCityClasses, importMedleyClasses, medleyClassSessions } from "../scripts/classes.mjs";
import { fetchSourceResponse } from "../scripts/source-response.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { addLinkedVisitorAmenities, facilityPageText, publishedFacilityOffers, refreshSpaAmenities, reviewedAmenityOffers, visitorAmenities, visitorInfoLines } from "../scripts/visitor-amenities.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const { availability, fresh, hoursFor, holidayDates, localClock, minutesUntilLocalTime, plannedSwimWindows, publicHoursFor, swimProgrammeKey, upcomingHolidays, visitDisruption } = await import("../src/availability.ts");
const { counties, municipalities } = await import("../src/geography.ts");
const { findFacilities, initialFilters, directions, directionDestinations } = await import("../src/directory.ts");
const { directoryRecovery } = await import("../src/directory-recovery.ts");
const { areaPath, plannedVisit } = await import("../src/html.ts");
const { english, languages, resolveLanguage, translate } = await import("../src/i18n.ts");
const { tourCopy } = await import("../src/tour-copy.ts");
const { englishForSource } = await import("../src/source-english.ts");
const { formatDistance, formatLengths, installGuidance, languageFlags } = await import("../src/preferences.ts");
const { reviewedSource } = await import("../src/source-reviewed.ts");
const { readLocationFix, refineLocation } = await import("../src/location.ts");
const { facilityThumbnails, gallery } = await import("../src/photos.ts");
const { amenityKeys, confirmedAmenitySetting, facilityAmenity, normalizeCatalogueTemperatures } = await import("../src/model.ts");
const fixture = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
const facility = id => fixture.facilities.find(entry => entry.id === id);
const stamp = date => ({ url: "https://example.com/", checkedAt: date.toISOString() });

test("Härnösand uses the linked Christmas poster for pool and reception hours across New Year", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "harnosands-simhall");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const row = cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`;
  const week = [row(["Veckodag", "Bad", "Reception"]), ...days.map(day => row([day, "11.30–19.30", "08.00–20.00"]))];
  const holidays = [row(["Dag", "Bad", "Reception"]), row(["Annandag Jul", "09.00–15.30", "09.00–18.00"]),
    row(["Nyårsafton", "Stängt", "Stängt"]), row(["Nyårsdagen", "Stängt", "Stängt"])];
  const parse = image => {
    const page = `<main class="entry-content"><table>${week.join("")}</table><img src="${image}">` +
      `<h5>Avvikande öppettider 2026</h5><table>${holidays.join("")}</table></main>`;
    return parseRegistered(venue, page, page, "2026-12-06", "2026-12-06T14:00:00Z").sections[0];
  };
  const section = parse(venue.holidayHours.image);
  const [swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 600, end: 1020 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-23"), [{ start: 600, end: 990 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-26"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-05"), [{ start: 600, end: 1110 }]);
  const updated = parse("https://harnosandssimhall.se/new-timetable.jpg");
  assert.deepEqual(hoursFor(updated, updated.hours[0], "2026-12-23"), [{ start: 690, end: 1170 }]);
  assert.deepEqual(hoursFor(updated, updated.hours[1], "2026-12-26"), [{ start: 540, end: 1080 }]);
});

test("Inre hamnen publishes daily summer hours and gives the municipal closure priority", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "inre-hamnens-bassangbad");
  const schedule = "<p>I badplatsområdet finns två bassänger.</p>" +
    "<li>Badet är öppet från 31 maj till 31 augusti, varje dag klockan 7.00-19.00.</li>";
  const parse = (date, closure = "") => {
    const page = `<main class="pagecontent">${schedule}${closure}</main>`;
    return parseRegistered(venue, page, page, date, date + "T08:00:00Z").sections[0];
  };
  const summer = parse("2027-07-12");
  const [hours] = summer.hours;
  assert.equal(hours.validFrom, "2027-05-31");
  assert.equal(hours.validTo, "2027-08-31");
  assert.equal(summer.sources.hours.checkedAt, "2027-07-12T08:00:00Z");
  assert.deepEqual(hoursFor(summer, hours, "2027-07-12"), [{ start: 420, end: 1140 }]);
  assert.equal(hoursFor(summer, hours, "2027-09-01"), null);
  assert.equal(parse("2027-09-01").closure.text, "Stängt för säsongen");
  const preSeason = parse("2027-05-25");
  assert.equal(preSeason.closure.to, "2027-05-30");
  const candidate = { ...facility(venue.id), sections: [preSeason] };
  const now = new Date("2027-05-25T09:00:00Z");
  const today = availability(candidate, now, true);
  assert.equal(today.kind, "opens");
  assert.equal(today.date, "2027-05-31");
  assert.deepEqual(today.today, []);
  const plan = { date: "2027-06-02", minute: 600 };
  assert.equal(availability(candidate, now, true, candidate.sections, plan).kind, "open");
  assert.equal(findFacilities([candidate], { ...initialFilters(), plan }, "availability", undefined, now, true).length, 1);
  const closed = parse("2027-07-12",
    '<div class="factbox">Bassängerna i Inre hamnen är tillfälligt avstängda på grund av algblomning.</div>');
  assert.equal(closed.closure.text, "Tillfälligt stängt på grund av algblomning");
  assert.deepEqual(closed.hours, []);
});

test("facility links retain the pool area and planned time without URLSearchParams.size", () => {
  const size = Object.getOwnPropertyDescriptor(URLSearchParams.prototype, "size");
  Reflect.deleteProperty(URLSearchParams.prototype, "size");
  try {
    const visit = { date: "2026-12-05", minute: 660 };
    assert.equal(areaPath("malmabadet", "indoor", visit), "/bad/malmabadet/?area=indoor&when=2026-12-05T11%3A00");
    assert.equal(areaPath("malmabadet", "indoor"), "/bad/malmabadet/?area=indoor");
    assert.equal(areaPath("malmabadet", undefined, visit), "/bad/malmabadet/?when=2026-12-05T11%3A00");
    assert.equal(areaPath("malmabadet"), "/bad/malmabadet/");
    assert.deepEqual(plannedVisit(new URLSearchParams("when=2026-12-05T11%3A00")), visit);
    const scoped = { ...visit, programme: '["50-m motionssim","",50,""]', length: 50, temperature: 27, duration: 45 };
    const link = new URL(areaPath("malmabadet", "indoor", scoped), "https://example.com");
    assert.deepEqual(plannedVisit(link.searchParams), scoped);
  } finally {
    if (size) Object.defineProperty(URLSearchParams.prototype, "size", size);
  }
});

const malmabadetOpening = `<main>
  <div class="sv-text-portlet"><h2>Avvikande öppettider</h2>
    <p>Ons 30 Dec 06.45-08.00 Morgonsim, 10.00-20.00</p>
    <p>Tor 31 Dec-Fre 1 Jan Stängt</p>
    <p>Lör 2 Jan 10.00-14.00</p><p>Mån 4 Jan 10.00-20.00</p>
    <p>Ons 6 Jan 10.00-14.00 (Trettondag jul)</p>
    <p>Tors 7 Jan 10.00-19.30</p><p>Fre 8 Jan 06.45-08.00, 10.00-20.00</p>
  </div>
  <div class="sv-text-portlet">
    <table><tr><th>Dag</th><th>Öppettider</th><th>Morgon/kvällssim – endast motionssim</th></tr>
      <tr><td>Måndag</td><td>15.00-20.00</td><td>17.30-20.00</td></tr>
      <tr><td>Tisdag</td><td>15.00-19.30</td><td></td></tr>
      <tr><td>Onsdag</td><td>15.00-20.00</td><td>06.45-08.00</td></tr>
      <tr><td>Torsdag</td><td>15.00-19.30</td><td></td></tr>
      <tr><td>Fredag</td><td>15.00-20.00</td><td>06.45-08.00</td></tr>
      <tr><td>Lördag</td><td>10.00-14.00</td><td></td></tr>
      <tr><td>Söndag</td><td>Stängt</td><td></td></tr>
    </table>
    <p>Kassan stänger en timme före stängningstid och bassängen stänger 30 minuter innan stängning. Stängt röda dagar.</p>
  </div>
  <time datetime="2026-12-02T11:12:44+01:00">02 december 2026</time>
</main>`;

async function malmabadetFromSource(today = "2026-12-04") {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "malmabadet");
  const checkedAt = today + "T15:00:00Z";
  return parseRegistered(venue, malmabadetOpening, undefined, today, checkedAt);
}

test("Malmabadet's December timetable applies standalone January dates to the new year", async () => {
  const venue = await malmabadetFromSource();
  const [section] = venue.sections;
  const [swim, lap] = section.hours;
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-31"), []);
  assert.deepEqual(publicHoursFor(section, swim, "2027-01-01"), []);
  assert.deepEqual(publicHoursFor(section, swim, "2027-01-04"), [{ start: 600, end: 1140 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2027-01-06"), [{ start: 600, end: 780 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2027-01-07"), [{ start: 600, end: 1110 }]);
  assert.deepEqual(publicHoursFor(section, lap, "2027-01-08"), [{ start: 405, end: 480, note: "Endast motionssim" }]);
  assert.equal(section.exceptions.some(override => override.from.startsWith("2026-01-")), false);

  const plan = { date: "2027-01-04", minute: 660 };
  const filters = { ...initialFilters(), query: "Malmabadet", plan };
  assert.equal(findFacilities([venue], filters, "name", undefined, new Date("2026-12-04T15:00:00Z"), true).length, 1);
  const refreshed = await malmabadetFromSource("2027-01-03");
  assert.deepEqual(refreshed.sections[0].exceptions, section.exceptions);
});

test("Malmabadet's public Saturday admission matches a 25 m swim plan", async () => {
  const venue = await malmabadetFromSource();
  const plan = { date: "2026-12-05", minute: 660 };
  const now = new Date("2026-12-04T15:00:00Z");
  const find = (length, minute = plan.minute) => findFacilities([venue],
    { ...initialFilters(), query: "Malmabadet", length, plan: { ...plan, minute } }, "name", undefined, now, true);

  assert.equal(find(0).length, 1);
  assert.equal(find(25).length, 1);
  assert.equal(find(50).length, 0);
  assert.equal(find(25, 780).length, 0);
});

test("spa search matches a verified hotel name and the existing operator", () => {
  const now = new Date("2026-12-04T09:00:00Z");
  const search = (query, operator = "") => findFacilities(fixture.facilities,
    { ...initialFilters(), query, operator }, "name", undefined, now, true).map(result => result.facility.id);

  assert.deepEqual(search("The Dock Hotel"), ["paloma-pool-club-spa"]);
  assert.deepEqual(search("Elite Hotel Marina Tower", "Vana Spa by Elite Hotels"), ["vana-spa-saltsjoqvarn"]);
  assert.deepEqual(search("SkiStar Lodge Hundfjallet"), ["frost-spa-hundfjallet"]);
});

test("registered spa amenities use official spa content independently of admission", async () => {
  const id = "villa-foresta-acqua-di-foresta";
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === id);
  const overview = venue.factsUrl;
  const sauna = "https://villaforesta.se/spa/bastu";
  const firstCheck = "2026-12-04T10:00:00Z";
  const secondCheck = "2026-12-04T10:30:00Z";
  const collect = async (pages, prior, checkedAt) => {
    const fetch = async url => {
      if (pages.has(url)) return pages.get(url);
      throw new Error("HTTP 503 for " + url);
    };
    const facilities = await importRegistered(fetch, async (label, run) => {
      if (label !== venue.name && !label.startsWith(venue.name + " amenities ") && !pages.has(label)) return;
      try { return await run(); } catch { return undefined; }
    }, { facilities: [prior] }, checkedAt, "2026-12-04");
    return facilities.find(entry => entry.id === id);
  };
  const spa = '<main><nav><p>Gym och träningspass</p></nav><h1>Acqua di Foresta</h1>' +
    '<p>I entrén ingår våra pooler, bastur och relaxområden.</p>' +
    '<p>Kallduschen är uppfriskande med eller utan bastubad.</p>' +
    '<p>Poolen vid terrassen är tillgänglighetsanpassad, medan bubbelpoolerna nås med ledsagning.</p></main>';
  const initial = await collect(new Map([[overview, spa], [sauna, "<main><h1>Våra bastur</h1></main>"]]), facility(id), firstCheck);
  const first = initial.sections[0];
  for (const key of ["sauna", "hotTub", "relaxArea", "accessible"]) {
    assert.deepEqual(first.amenities[key], { available: true, source: { url: overview, checkedAt: firstCheck } });
  }
  assert.equal(first.amenities.gym.available, null);
  assert.deepEqual(first.sources.hours, facility(id).sections[0].sources.hours);

  const outage = await collect(new Map([[sauna, "<main><h1>Våra bastur</h1></main>"]]), initial, secondCheck);
  assert.deepEqual(outage.sections[0].amenities.hotTub, first.amenities.hotTub);
  assert.deepEqual(outage.sections[0].amenities.sauna, { available: true, source: { url: sauna, checkedAt: secondCheck } });

  const closed = '<main><h1>Acqua di Foresta</h1><p>Bubbelpoolen är tillfälligt stängd.</p>' +
    '<p>Ångbastun är tillfälligt ur funktion.</p><p>Torrbastun är öppen.</p></main>';
  const refreshed = await collect(new Map([[overview, closed], [venue.url, "<main><p>Boka dagspa</p></main>"]]), outage, secondCheck);
  assert.deepEqual(refreshed.sections[0].amenities.hotTub, { available: false, source: { url: overview, checkedAt: secondCheck } });
  assert.equal(refreshed.sections[0].amenities.accessible, undefined);
  assert.equal(refreshed.sections[0].amenities.sauna.available, true);

  const removed = '<main><h1>Acqua di Foresta</h1><nav><p>Bastu</p></nav>' +
    '<p>Vår spasvit har en jacuzzi.</p><p>Finns det bubbelpool?</p></main>';
  const current = await collect(new Map([[overview, removed], [sauna, removed]]), refreshed, secondCheck);
  assert.equal(current.sections[0].amenities.hotTub.available, null);
  assert.equal(current.sections[0].amenities.sauna.available, null);
});

test("VIDA's spa card confirms the hot tub and an unreadable response retains reviewed evidence", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "sodra-berget-vida-spa");
  const [section] = facility(venue.id).sections;
  const checkedAt = "2026-12-04T15:00:00Z";
  const html = `<main><section><a href="/spa"><h3>VIDA Spa</h3>
    <p>Ångbastu, torrbastu &amp; japansk tvagning</p><p>Kall-, varm-, bubbel, ute-- &amp; terrasspool</p>
    </a></section></main>`;
  const read = async (_label, run) => {
    try { return await run(); } catch { return undefined; }
  };
  const refreshed = await refreshSpaAmenities(section, section, venue, async () => html, read, checkedAt);
  const retained = await refreshSpaAmenities(section, section, venue, async () => '<div id="root"></div>', read, checkedAt);
  for (const key of ["sauna", "hotTub"]) {
    assert.deepEqual(refreshed[key], { available: true, source: { url: venue.spaAmenityPages[0].url, checkedAt } });
    assert.deepEqual(retained[key], section.amenities[key]);
  }
});

test("reviewed spa amenities can come from individual captions", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "varbergs-stadshotell-asia-spa");
  const html = `<main>
    <figure><figcaption>Som gäst på Asia Spa har du tillgång till sköna <a>yogaklasser och träningspass</a>.</figcaption></figure>
    <figure><figcaption><strong>Gym</strong> – vill du träna mer finns även ett gym i anslutning till Asia Spa.</figcaption></figure>
  </main>`;
  const pages = venue.spaAmenityPages.filter(page => page.selector && page.keys.some(key => key === "classes" || key === "gym"));
  const [section] = facility(venue.id).sections;
  const stamp = "2026-12-06T09:30:00Z";
  const amenities = await refreshSpaAmenities(section, section, { ...venue, spaAmenityPages: pages },
    async () => html, (_label, apply) => apply(), stamp);
  for (const key of ["classes", "gym"]) {
    assert.deepEqual(amenities[key], { available: true, source: { url: pages[0].url, checkedAt: stamp } });
  }
});

test("Furuboda lists public swimming separately from the sauna and rehabilitation", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "furuboda-simhall");
  const page = `<main>
    <h4>Öppettider – allmänbad</h4>
    <p>Bastun är endast öppen torsdagar 14.00-17.00 mot extra avgift.</p>
    <p><strong>Torsdagar:</strong> 14.00–17.45<br><strong>Fredagar:</strong> 14.00–18.45</p>
    <p>Vi har stängt på röda dagar.</p>
    <h4>Rehab-bad</h4>
    <p>Måndagar: 11.30–13.30<br>Onsdagar: 17.30–20.00</p>
  </main>`;
  const checkedAt = "2026-12-04T13:00:00Z";
  const parse = html => parseRegistered(venue, html, html, "2026-12-04", checkedAt);
  const facility = parse(page);
  const section = facility.sections[0];
  assert.deepEqual(section.hours.map(group => [group.label, group.week]), [
    ["Allmänbad", [[], [], [], [{ start: 840, end: 1065 }], [{ start: 840, end: 1125 }], [], []]],
  ]);
  assert.deepEqual(section.sources.hours, { url: venue.url, checkedAt });
  assert(section.holidays.some(rule => rule.name === "juldagen" && rule.kind === "closed"));
  assert.throws(() => parse(page.replace("Öppettider – allmänbad", "Bastutider")), /Missing Furuboda public swim hours/u);
  assert.throws(() => parse(page.replace("14.00–17.45", "se separat anslag")), /Invalid Furuboda public swim hours/u);
});

test("a source timeout retains verified facts and publishes independently reviewed photos", async () => {
  const seed = structuredClone(facility("hagabadet-haga"));
  const existing = structuredClone(seed);
  const photos = existing.sections[0].photos;
  assert(photos.length);
  delete existing.sections[0].photos;
  existing.sections[0].sources.facts.checkedAt = "2026-12-04T10:00:00Z";
  const checkedAt = "2026-12-04T12:00:00Z";
  const fetchUnavailable = async () => { throw new Error("Source timed out"); };
  const trySource = async (label, run) => {
    if (label !== seed.name && label !== "Photos for " + seed.name) return;
    try { return await run(); } catch { return undefined; }
  };
  const collect = async facilities => {
    const refreshed = await importRegistered(fetchUnavailable, trySource, { facilities }, checkedAt, "2026-12-04",
      { facilities: [seed] });
    applyReviewedPhotos(refreshed);
    return refreshed;
  };
  const galleryExpected = structuredClone(seed);
  applyReviewedPhotos([galleryExpected]);
  assert.deepEqual(galleryExpected.sections[0].photos.slice(0, photos.length), photos);
  assert.deepEqual(await collect([]), [galleryExpected]);
  const [retained] = await collect([existing]);
  assert.deepEqual(retained, { ...existing, sections: [{ ...existing.sections[0], photos: galleryExpected.sections[0].photos }] });
  assert.equal(existing.sections[0].photos, undefined);
});

test("Sturebadet reads the selected operator page from its published website data", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "sturebadet");
  const dayPass = { props: { name: "Sturebadsdag", path: "/produkter/sturebadsdag", config: { props: { rows: [
    { props: { html: "<h2>En dag av harmoni</h2><p>När du ankommer till din bokade tid.</p>" } },
    { props: { html: "<h2>Bassängbad</h2><p>Vår 14 meter långa bassäng håller en temperatur på 29 grader.</p>" } },
  ] } } } };
  const rivalPage = { props: { name: "Annat erbjudande", path: "/produkter/annat", config: { props: {
    html: "<h2>Bassängbad</h2><p>Vår 25 meter långa bassäng håller en temperatur på 31 grader.</p>",
  } } } };
  const html = routes => `<html><head><script>window.HOMEPAGE_CONFIG = ${JSON.stringify({ config: { routes } })};</script></head></html>`;
  const parse = routes => parseRegistered(venue, html(routes), html(routes), "2026-12-04", "2026-12-04T12:00:00Z");
  const section = parse([rivalPage, dayPass]).sections[0];
  assert.equal(section.reservationOnly, true);
  assert.equal(section.pools[0].length, 14);
  assert.deepEqual(section.pools[0].temperature, [29, 29]);
  assert.equal(section.pools[0].temperatureSource.url, venue.url);
  assert.equal(section.sources.facts.url, venue.url);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.throws(() => parse([rivalPage]), /Missing Sturebadet day pass/u);
});

test("Oasen refreshes the member timetable link without supplying public swim hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "oasen-bad-motion-kungsholmen");
  const terms = "<main><p>Motionssimning ingår enligt bassängschema.</p><p>Gjörwellsgatan 34</p></main>";
  const facts = "<main><p>Storlek: 16.5m x 11m</p><p>Temperatur: 27-29 grader</p><p>Gjörwellsgatan 34</p></main>";
  const date = "2026-12-04";
  const checkedAt = date + "T12:00:00Z";
  const parse = links => parseRegistered(venue, terms, facts, date, checkedAt, undefined, undefined, links);
  const index = '<a href="/uploads/public/POOL.pdf">Bassängschema</a><a href="/uploads/other/JUL.pdf">Julschema</a>';
  const oasen = parse(index);
  const section = oasen.sections[0];
  assert.equal(section.memberSwimming, true);
  assert.deepEqual(section.schedules, [{ title: "Bassängschema (PDF)", url: new URL("/uploads/public/POOL.pdf", venue.url).href }]);
  assert.deepEqual(parse('<a href="https://example.com/uploads/fake/POOL.pdf">Bassängschema</a>').sections[0].schedules,
    [{ title: "Bassängschema", url: venue.hoursCalendarUrl }]);
  assert.equal(section.pools[0].length, 16.5);
  assert.deepEqual(section.pools[0].temperature, [27, 29]);
  assert.equal(section.sources.hours.checkedAt, "");
  const find = filters => findFacilities([oasen, facility("furuboda-simhall")], { ...initialFilters(), ...filters },
    "name", undefined, new Date(checkedAt), true).map(result => result.facility.id);
  assert.equal(find({}).length, 2);
  assert.deepEqual(find({ access: "memberSwimming" }), [venue.id]);
  assert.deepEqual(find({ access: "withoutMembership" }), ["furuboda-simhall"]);
  assert.deepEqual(find({ access: "memberSwimming", open: true }), []);
});

test("the Visby pool schedule is limited to the operator's published season and holidays", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const page = `<main><p>Poolerna på Terra Nova (Terra Nova torg) och Melonen (Irisdalsgatan)</p>
    <h2>Öppettider 2026</h2><p>Öppet varje dag mellan 15 juni och 17 augusti kl. 11-18 (Midsommarafton stängt).</p>
    <h2>Priser</h2><p>Endagsbiljett</p></main>`;
  for (const id of ["melonenbadet", "terra-novabadet"]) {
    const venue = venues.find(entry => entry.id === id);
    const parse = date => parseRegistered(venue, page, page, date, date + "T12:00:00Z").sections[0];
    const section = parse("2026-06-18");
    const [swim] = section.hours;
    assert.equal(section.sources.hours.checkedAt, "2026-06-18T12:00:00Z");
    assert.deepEqual(publicHoursFor(section, swim, "2026-06-18"), [{ start: 660, end: 1080 }]);
    assert.deepEqual(publicHoursFor(section, swim, "2026-06-19"), []);
    assert.equal(publicHoursFor(section, swim, "2026-08-18"), null);
    assert.equal(parse("2026-12-04").closure.text, "Stängt för säsongen");
    assert.equal(parse("2027-06-18").hours.length, 0);
    assert.equal(parse("2027-06-18").sources.hours.checkedAt, "");
  }
});

test("Sävsjö baby swim stays restricted and its holiday uncertainty leaves public hours intact", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "familjebadet-savsjo");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const row = (date, hours) => `<tr><td>${date}</td><td>${hours}</td></tr>`;
  const block = (title, rows) => `<h2>${title}</h2><div class="sv-text-portlet"><table>${rows}</table></div>`;
  const opening = "<main>" +
    block("Ordinarie öppettider", weekdays.map(day => row(day, "10.00–16.00")).join("")) +
    block("Öppettider jullovet 2026/2027", row("Lördag 26 december", "10.00–15.30") +
      row("Lördag 2 januari", "Stängt") + row("Lördag 9 januari", "10.00–15.30")) + "</main>";
  const babyPage = `<main><h1>Babybad</h1>
    <p>Babybad på lördagar är en drop-in-grupp. Din baby ska vara minst cirka 12 veckor gammal, frisk och väga över fyra kilo.
    Naveln ska vara läkt. Ni är välkomna till att barnet har blivit 18 månader.</p>
    <table><tr><th>Tid</th><td>Lördagar klockan 8.45 till 9.45.</td></tr></table>
    <p>Insläpp till babybadet är från klockan 8.45 - 9.15 och ni ska vara ombytta och klara klockan 10.00.</p>
    <p>Från och maj till sommaruppehållet finns ingen babysimsinstruktör på plats.</p>
    </main>`;
  const date = "2026-12-04";
  const checkedAt = date + "T10:00:00Z";
  const parse = calendar => parseRegistered(venue, opening, undefined, date, checkedAt, undefined, undefined, calendar);
  const facility = parse(babyPage);
  const section = facility.sections[0];
  const baby = section.hours.find(group => group.label === "Babybad");
  assert.deepEqual(baby.source, { url: venue.hoursCalendarUrl, checkedAt });
  assert.match(baby.notes[0], /cirka 12 veckor upp till 18 månader/u);
  assert.match(baby.notes[1], /ingen instruktör på plats/u);
  assert.deepEqual(hoursFor(section, baby, "2026-12-05"),
    [{ start: 525, end: 585, restricted: true, note: "Drop-in för bebisar. Insläpp 08.45–09.15." }]);
  assert.equal(hoursFor(section, baby, "2026-12-26"), null);
  assert.deepEqual(hoursFor(section, baby, "2027-01-02"), []);
  assert.equal(hoursFor(section, baby, "2027-01-09"), null);
  for (const saturday of ["2026-12-05", "2026-12-26"]) {
    const status = availability(facility, new Date(checkedAt), true, undefined, { date: saturday, minute: 540 });
    assert.equal(status.kind, "opens");
    assert.equal(status.start, 600);
  }
  assert.equal(parse(undefined).sections[0].hours.some(group => group.label === "Babybad"), false);
  assert.equal(parse(babyPage.replace("8.45 till 9.45", "8.45 till 29.45")).sections[0].hours.length, 3);
});

test("Rosenlundsbadet dates public diving closures without changing other pool hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "rosenlundsbadet");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const row = (day, time, basin) => `<tr><td>${day}</td><td>${time}</td><td>${basin}</td><td>Julklappshoppet</td></tr>`;
  const holidays = [
    "Nyårsdagen stängt", "Trettondedag jul 10.00-17.00", "Skärtorsdag 06.30-20.00", "Långfredag 10.00–17.00",
    "Påskafton 10.00–15.00", "Påskdagen 10.00–17.00", "Annandag påsk 10.00–17.00", "Första maj 10.00–17.00",
    "Kristi himmelsfärdsdag 10.00–17.00", "Nationaldagen 10.00–17.00", "Midsommarafton stängt",
    "Midsommardagen 10.00-17.00", "Alla helgons dag 10.00-17.00", "Julafton stängt", "Juldagen stängt",
    "Annandag jul 10.00–17.00", "Nyårsafton 10.00–15.00",
  ];
  const pane = (title, inner) => `<div><div class="sv-script-portlet"><div class="sol-js-collapsible-header">
    <h2>${title}</h2></div></div><div class="sol-decoration-expand"><div class="sv-decoration-content">${inner}</div></div></div>`;
  const calendar = (year, context, rows) => pane("Avvikande öppettider i bassäng " + year,
    `<p>${context}</p><table><tr><th>Datum</th><th>Tid</th><th>Bassäng</th><th>Aktivitet</th></tr>${rows}</table>`);
  const holidaysPage = pane("Avvikande öppettider i samband med helgdagar", "<p>Öppettiderna gäller receptionen. " +
    "Badtiden upphör 30 minuter efter receptionen har stängt.</p><ul>" +
    holidays.map(item => "<li>" + item + "</li>").join("") + "</ul>");
  const scope = "Under nedanstående datum, tider och bassänger är det stängt för allmänheten";
  const page = `<link rel="canonical" href="${venue.hoursUrl}"><main><h1>Öppettider och kontakt</h1><h3>Receptionens öppettider</h3>${weekdays.map(day => `<p>${day}: 10.00–18.00</p>`).join("")}
    <table><tr><th>Dag</th><th>Öppettider</th></tr>
    ${weekdays.map(day => `<tr><td>${day}</td><td>Motionssim: 10.00–18.30. Äventyrsbad: 10.00–18.30.</td></tr>`).join("")}</table>
    ${calendar(2026, scope, row("Fre 4/12", "13.00-20.30", "Hoppbassängen") +
      row("Lör 5/12", "10.00-17.30", "Hoppbassängen") + row("Lör 6/12", "10.00-14.00", "Hoppbassängen"))}
    ${holidaysPage}
    ${calendar(2027, scope + ".</p><p>*Hopptornen på avsatserna 5–10 meter är avstängda.",
      row("Lör 11/12", "10.00-17.30", "Hoppbassängen") + row("Sön 12/12", "10.00-17.30", "Simbassängen *"))}
    ${calendar(2028, "Hopptornen på avsatserna 5–10 meter är avstängda.", row("Mån 11/12", "10.00-17.30", "Hoppbassängen"))}
    </main>`;
  const parse = today => parseRegistered(venue, page, undefined, today, today + "T10:00:00Z").sections[0];
  const section = parse("2026-12-04");
  assert.deepEqual(section.notices.map(({ from, to, text, url }) => [from, to, text, url]), [
    ["2026-12-04", "2026-12-04", "Hoppbassängen är stängd för allmänheten kl. 13.00–20.30.", venue.hoursUrl],
    ["2026-12-05", "2026-12-05", "Hoppbassängen är stängd för allmänheten kl. 10.00–17.30.", venue.hoursUrl],
    ["2027-12-11", "2027-12-11", "Hoppbassängen är stängd för allmänheten kl. 10.00–17.30.", venue.hoursUrl],
    ["2027-12-12", "2027-12-12", "Motionsbassängen (50 m) är stängd för allmänheten kl. 10.00–17.30.", venue.hoursUrl],
  ]);
  assert.equal(section.closure, undefined);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-04"), [{ start: 600, end: 1110 }]);
  assert.deepEqual(parse("2026-12-06").notices.map(notice => notice.from), ["2027-12-11", "2027-12-12"]);
  assert.deepEqual(parse("2027-12-13").notices, []);
});

test("Småland venue sources scope Strandvägen contact and verify Kaskad's reopening plan independently of closure", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const nybro = venues.find(entry => entry.id === "strandvagens-varmvattenbassang");
  const kaskad = venues.find(entry => entry.id === "vattenpalatset-kaskad");
  const followup = kaskad.visitPages[0].url;
  const booking = `<main><p>${nybro.requiredText}</p><div id="contact"><div class="contactContent"><h3>Sport och fritid</h3>
    <p>Telefon: 0481-453 21<br>E-post: <a href="mailto:fritid@nybro.se">fritid@nybro.se</a></p></div></div></main>
    <footer><a href="tel:048145000">0481-45 000</a></footer>`;
  const renovation = `<main><article class="c-article"><h1>Vattenpalatset Kaskad har stängt för renovering</h1>
    <div><div dir="auto">Den 30 juni stängde Kaskad för renovering. Den beräknade renoveringstiden är 12 till 18 månader och innebär att både bad och gym hålls stängt.</div></div>
    <div dir="auto">Det kommunala bolaget TUFAB äger fastigheten och är ansvarig för genomförandet av renoveringen.</div>
  </article></main>`;
  const project = opening => `<main><div class="c-article"><p>Planering inför ${opening}.</p></div></main>`;
  const collect = (opening, prior) => importRegistered(async url => {
    if (url === nybro.contactUrl && prior) throw new Error("Contact request failed");
    if (url === nybro.url || url === nybro.contactUrl) return booking;
    if (url === kaskad.url) return renovation;
    if (url === followup) return project(opening);
    throw new Error("Unexpected source " + url);
  }, async (label, run) => {
    if (![nybro.name, kaskad.name, nybro.contactUrl, followup, kaskad.url].includes(label)) return;
    try { return await run(); }
    catch (error) {
      if (label !== nybro.contactUrl || !prior) throw error;
    }
  }, prior, "2026-12-04T10:00:00Z", "2026-12-04");
  const sections = facilities => Object.fromEntries(facilities.flatMap(facility => facility.sections.map(section => [section.id, section])));
  const original = await collect("det planerade öppnandet i början av år 2028");
  const first = sections(original);
  assert.equal(first[nybro.id].contact.phone, "0481-453 21");
  assert.equal(first[nybro.id].contact.email, "fritid@nybro.se");
  assert.equal(first[nybro.id].contact.source, nybro.contactUrl);
  assert.equal(first[nybro.id].reservationOnly, true);
  const renovationNotes = [
    "Både bad och gym är stängda sedan 30 juni 2026.",
    "Tingsryds kommunala fastighetsbolag TUFAB äger fastigheten och ansvarar för renoveringen.",
  ];
  assert.deepEqual(first[kaskad.id].visit.notes, ["Kommunen planerar att öppna igen i början av 2028.", ...renovationNotes]);
  assert.ok(first[kaskad.id].visit.links.some(link => link.url === kaskad.url));
  const legacy = original.find(facility => facility.id === nybro.id);
  const previous = { facilities: [{ ...legacy, sections: [{
    ...legacy.sections[0], contact: { phone: "0481-45 000", source: nybro.url },
  }] }] };
  const changed = sections(await collect("ett nytt beslut", previous));
  assert.equal(changed[nybro.id].contact, undefined);
  assert.deepEqual(changed[kaskad.id].visit.notes, renovationNotes);
  assert.deepEqual(changed[kaskad.id].closure, {
    text: "Stängt för renovering", url: kaskad.url, unavailableAmenities: ["hotTub", "gym", "classes"],
  });
});

test("Umeå-area pools retain public schedules and mark restricted sessions", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const parse = (id, html) => parseRegistered(venues.find(venue => venue.id === id), html, html,
    "2026-12-04", "2026-12-04T10:00:00Z").sections[0];
  const vindeln = parse("vindelns-simhall", `<main>
    <h2>Öppettider 1 oktober 2026 - 30 april 2027.</h2>
    <ul><li>Torsdag kl. 15.00–20.00: Endast motionssim</li><li>Fredag kl. 16.00–19.00: Allmänhetens bad</li>
    <li>Söndag<br>Kl. 11.00–12.30: Bad för småbarnsfamiljer med barn upp till 5 år<br>Kl. 12.30–15.00: Allmänhetens bad</li></ul>
    <p>Kassan stänger för insläpp 30 minuter innan badtiden slutar.</p>
    </main>`);
  assert.deepEqual(vindeln.hours[0].week[4], [{ start: 960, end: 1140 }]);
  assert.deepEqual(vindeln.hours[0].week[6], [{ start: 750, end: 900 }]);
  assert.deepEqual(vindeln.hours[2].week[6], [{ start: 660, end: 750, restricted: true, note: "Barn upp till 5 år" }]);

  const nordmaling = parse("hammarhallens-simhall", `<main><h2>Öppettider 2026</h2><table>
    <tr><th>Dag</th><th>Tid</th><th>Typ av bad</th></tr>
    <tr><td>Måndag</td><td>16.00–20.00</td><td>Allmänhetens bad</td></tr>
    <tr><td>Tisdag</td><td>16.00–18.00</td><td>Allmänhetens bad</td></tr>
    <tr><td></td><td>18.00–20.00</td><td>Motionssim vuxna (18.15-19:00 endast djupa delen av bassängen)</td></tr>
    <tr><td>Onsdag</td><td>06.00–08.00</td><td>Morgonsim</td></tr>
    <tr><td>Torsdag</td><td>13.00–20.00</td><td>Allmänhetens bad</td></tr>
    <tr><td>Fredag</td><td>14.00–19.00</td><td>Vuxensim</td></tr>
    <tr><td>Lördag</td><td>09.00–15.00</td><td>Allmänhetens bad</td></tr>
    </table></main>`);
  assert.deepEqual(nordmaling.hours.map(group => group.validTo), ["2026-12-31", "2026-12-31"]);
  assert.deepEqual(nordmaling.hours[0].week[5], [{ start: 540, end: 900 }]);
  assert.equal(nordmaling.hours[1].week[1][0].restricted, true);
  assert.equal(nordmaling.hours[1].week[2][0].restricted, undefined);
  assert.deepEqual(nordmaling.hours[1].week[4], [{ start: 840, end: 1140, note: "Vuxensim", restricted: true }]);

  const vilhelmina = parse("vilhelmina-simhall", `<main>
    <h2>Motionssim</h2><p>Morgonsim: Tisdagar och torsdagar klockan 6.30-8.00. Motionssim i 25meters-bassängen och virtuell vattenträning med 130cm djup i terapibassängen.</p>
    <h2>Öppettider simhallen</h2>
    <p>Måndag: Stängt<br>Tisdag: 06.30–08.00 och 16.00–20.00<br>Onsdag: 16.00–20.00*<br>Torsdag: 06.30–08.00 och 16.00–20.00<br>
    Fredag: 14.30–18.30<br>Lördag: 11:00–15:00<br>Söndag: Stängt</p>
    <p>*Onsdagar efter kl. 18.00 inga barn under 16 år.</p><h2>Kontakta anläggningar</h2></main>`);
  assert.deepEqual(vilhelmina.hours[0].week[1], [{ start: 960, end: 1200 }]);
  assert.deepEqual(vilhelmina.hours[0].week[2], [
    { start: 960, end: 1080 }, { start: 1080, end: 1200, note: "Från 16 år", restricted: true },
  ]);
  assert.equal(vilhelmina.hours[1].poolLength, 25);
  assert.deepEqual(vilhelmina.hours[1].week[1], [{ start: 390, end: 480 }]);
  assert.deepEqual(vilhelmina.hours[1].week[3], [{ start: 390, end: 480 }]);
});

test("Piteå holiday hours preserve pool activities and Hortlax's dated calm swim", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const weeklyRows = days.map(day => `<p>${day}:<br>06.00-08.00 Simma<br>14.00-19.00 Leka*</p>`).join("");
  const holiday = `<main><h2>Jullovsevent</h2>
    <p>JULAFTONSÖPPET Tisdag 24/12 07.00-12.00<br>📍 Munksund simhall<br>07.00-09.00 Simma - 09.00-12.00 Leka</p>
    <h2>Öppettider</h2>
    <p>ONSDAG 23/12<br>MUNKSUND<br>06.00-08.00 Simma*<br>10.00-14.00 Hinderbad<br>HORTLAX<br>08.00-10.00 Simma*<br>10.00-14.00 Leka</p>
    <p>Torsdag 24/12<br>07.00-12.00<br>MUNKSUND JULAFTONSÖPPET</p><p>ONSDAG 6/1<br>Alla simhallar stängda</p></main>`;
  const parse = (id, html, special = holiday) => parseRegistered(venues.find(venue => venue.id === id), html, html,
    "2026-12-04", "2026-12-04T10:00:00Z", special).sections[0];
  const munksund = parse("munksunds-simhall", `<main class="mainbody"><p>Öppettider Munksund</p><p>31 augusti - 28 maj 2027</p>${weeklyRows}</main>`);
  assert.deepEqual(munksund.exceptions.map(item => [item.from, item.intervals]), [
    ["2026-12-23", [{ start: 600, end: 840, note: "Hinderbad" }]],
    ["2026-12-24", [{ start: 420, end: 540, note: "Motionssim" }, { start: 540, end: 720, note: "Lekbad" }]],
    ["2027-01-06", []],
  ]);
  const hortlax = parse("hortlax-simhall", `<main class="mainbody">
    <p>*En nyhet är lugna vågor. Lugna vågor kommer finnas 1 gång/månaden dessa datum: 2/10, 23/10, 20/11 och 18/12 kl 14-16.</p>
    <p>Öppettider Hortlax simhall 5/10 - 25/4</p>${weeklyRows}</main>`);
  const calm = hortlax.exceptions.find(item => item.from === "2026-12-18");
  assert.deepEqual(calm.intervals, [
    { start: 360, end: 480 }, { start: 840, end: 960, note: "Lugna vågor, från 5 år i målsmans sällskap", restricted: true },
    { start: 960, end: 1140 },
  ]);
  assert.deepEqual(hortlax.exceptions.find(item => item.from === "2026-12-24").intervals, []);
});

test("Midgårdsbadet keeps separate weekly and dated teaching and rehab hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "midgardsbadet");
  const table = (caption, rows) => '<table><caption>' + caption + '</caption><tr><th>Dag</th><th>Tid</th></tr>'
    + rows.map(([day, range]) => "<tr><td>" + day + "</td><td>" + range + "</td></tr>").join("") + "</table>";
  const group = "Motions- och barnbassänger, friskvård och relaxavdelning";
  const teaching = "Undervisningsbassäng för allmänheten";
  const rehab = "Rehabbassäng för allmänhet med rehabbehov";
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const opening = "<main>" + table(group, [["Måndagar till fredagar*", "06.00-21.30*"], ["Lördagar och söndagar", "10.00-18.00"]])
    + table(teaching, [["Måndag", "17.00-21.30"], ["Fredag", "16.00-18.30"]])
    + table(rehab, weekdays.map(day => [day, "07.00-08.00<br>11.00-12.00"])) + "</main>";
  const special = '<meta name="rek:moddate" content="2026-11-27T09:14:55.000Z"><main>'
    + table(group, [["Fredag 1 januari", "10.00-16.00"]])
    + table(rehab, [["Tisdag 22 december", "10.00-13.30, 16.00-21.00"]])
    + table(teaching, [["Tisdag 22 december", "10.00-21.00"], ["Fredag 1 januari", "10.00-16.00"],
      ["Lördag 3 januari", "11.00-14.00"]]) + "</main>";
  const parse = today => parseRegistered(venue, opening, undefined, today, today + "T10:00:00Z", special).sections[0];
  const section = parse("2026-12-03");
  const [hall, teachingPool, rehabPool] = section.hours;
  assert.deepEqual(hoursFor(section, teachingPool, "2026-12-15"), []);
  assert.deepEqual(hoursFor(section, teachingPool, "2026-12-22"), [{ start: 600, end: 1260 }]);
  assert.deepEqual(hoursFor(section, hall, "2026-12-22"), [{ start: 360, end: 1290 }]);
  assert.deepEqual(hoursFor(section, rehabPool, "2026-12-22").map(({ start, end, restricted }) => [start, end, restricted]),
    [[600, 810, true], [960, 1260, true]]);
  assert.deepEqual(hoursFor(section, teachingPool, "2027-01-01"), [{ start: 600, end: 960 }]);
  assert.deepEqual(hoursFor(section, teachingPool, "2027-01-03"), []);
  const later = parse("2027-12-03");
  assert.deepEqual(hoursFor(later, later.hours[1], "2027-12-22"), []);
});

test("Avesta and Vellinge refresh secondary public teaching-pool schedules independently", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const avesta = venues.find(entry => entry.id === "metropoolen");
  const vellinge = venues.find(entry => entry.id === "vanningen");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const row = (...cells) => "<tr>" + cells.map(cell => "<td>" + cell + "</td>").join("") + "</tr>";
  const avestaPool = '<main class="page-content-main"><p>Tiderna nedan är undervisningbassängen öppen för allmänheten.</p><table>'
    + row("0,85 m djup (Lek och skoj).", "1,8 m djup (Endast träning och relax).")
    + weekdays.map(day => row(day + " 17:00-19:00", day === "Måndag" ? "Måndag 06:00-08:00" : "")).join("")
    + "</table></main>";
  const avestaMain = '<main class="page-content-main"><table>'
    + weekdays.map(day => row(day, "06.00-21.00")).join("") + "</table></main>";
  const vellingePool = '<main><p>Bassängen är öppen för barn under sju år och har särskilda öppettider för allmänheten.</p>'
    + '<div class="sv-collapsible-content"><h3>Öppettider undervisningsbassängen</h3><table>'
    + weekdays.map(day => row(day, day === "Onsdag" ? "Stängt" : "12.00-14.00")).join("") + "</table></div></main>";
  const vellingeMain = '<main><table>' + weekdays.map(day => row(day, "10.00-16.00 Lek och bad")).join("")
    + '</table><table>' + row("25 december", "Stängt") + row("26 december", "10.00-16.00 (kassan stänger 15.00)")
    + '</table><time datetime="2026-11-27">27 november</time></main>';
  const secondary = new Set([avesta.secondaryPoolHoursUrl, vellinge.secondaryPoolHoursUrl]);
  const pages = new Map([
    [avesta.url, avestaMain], [avesta.secondaryPoolHoursUrl, avestaPool],
    [vellinge.hoursUrl, vellingeMain], [vellinge.secondaryPoolHoursUrl, vellingePool],
  ]);
  const run = (checkedAt, previous) => importRegistered(async url =>
    previous && secondary.has(url) ? "<main>Simskola och bokning</main>" : pages.get(url) ?? "<main></main>",
  async (source, fn) => {
    if (source !== avesta.name && source !== vellinge.name && !secondary.has(source)) return;
    try { return await fn(); } catch { return undefined; }
  }, previous, checkedAt, "2026-12-03");
  const checkedAt = "2026-12-03T08:30:00Z";
  const facilities = await run(checkedAt);
  const sectionFor = (result, id) => result.find(facility => facility.id === id).sections[0];
  const section = sectionFor(facilities, avesta.id);
  const teachingPool = section.hours.find(group => group.poolKind === "teaching");
  assert.deepEqual(teachingPool.source, { url: avesta.secondaryPoolHoursUrl, checkedAt });
  assert.deepEqual(hoursFor(section, teachingPool, "2026-12-07"), [
    { start: 360, end: 480, note: "1,8 m djup (Endast träning och relax)" },
    { start: 1020, end: 1140, note: "0,85 m djup (Lek och skoj)" },
  ]);
  const vanningen = sectionFor(facilities, vellinge.id);
  const childrenPool = vanningen.hours.find(group => group.poolKind === "teaching");
  assert.equal(hoursFor(vanningen, childrenPool, "2026-12-07")[0].restricted, true);
  assert.deepEqual(hoursFor(vanningen, childrenPool, "2026-12-09"), []);
  assert.deepEqual(hoursFor(vanningen, childrenPool, "2026-12-25"), []);
  assert.equal(hoursFor(vanningen, childrenPool, "2026-12-26"), null);
  const newer = "2026-12-03T09:00:00Z";
  const retry = await run(newer, { facilities });
  for (const id of [avesta.id, vellinge.id]) {
    const updated = sectionFor(retry, id);
    assert.equal(updated.hours[0].source.checkedAt, newer);
    assert.equal(updated.hours.find(group => group.poolKind === "teaching").source.checkedAt, checkedAt);
  }
});

test("Stockholm scopes pool access notes and does not turn a play restriction into another opening window", () => {
  const normalWeek = "<p>Måndag–söndag 09.00–20.00</p>";
  const group = (title, body) => `<button class="accordion-item__header"><span class="accordion-item__title">${title}</span></button>
    <div class="accordion-item__body">${body}</div>`;
  const read = (id, body) => parseSection(`<main><h1>${id}</h1><div><h2>Öppettider</h2>${group("Simhall (ordinarie tider)", body)}</div></main>`,
    { id, name: id, environment: "indoor", url: "https://example.com/" }, "2026-12-03T20:20:00Z");
  const play = "Lördagar 12.30–15.00 är hela stora bassängen reserverad för hopp och lek och inga simbanor är tillgängliga då.";
  const vastertorp = read("vastertorps-simhall", "<h3>Stora bassängen</h3>" + normalWeek + `<ul><li>${play}</li></ul>`);
  assert.deepEqual(vastertorp.hours[0].week[5], [{ start: 540, end: 1200 }]);
  assert.ok(vastertorp.hours[0].notes.includes(play));
  const forsgrenska = read("forsgrenska-badet", "<h3>25-metersbassängen</h3>" + normalWeek
    + "<h3>Undervisningsbassängerna</h3><p>En av våra två undervisningsbassänger är öppen för allmänheten samma tider som 25-metersbassängen förutom dessa tider:</p>"
    + "<p>Tisdag: stängd 17.15–18.00</p>");
  assert.ok(forsgrenska.hours[1].notes.includes("De angivna tiderna för allmänheten gäller en av de två undervisningsbassängerna."));
  assert.deepEqual(forsgrenska.hours[1].week[1], [{ start: 540, end: 1035 }, { start: 1080, end: 1200 }]);
  const skarholmen = read("skarholmens-simhall", "<h3>Undervisningsbassängen</h3>" + normalWeek
    + "<p>Övriga tider är det simskola i bassängen.</p>");
  assert.ok(skarholmen.hours[0].notes.includes("Övriga tider är det simskola i bassängen."));
});

test("Eriksdalsbadet refreshes the adventure pool timetable independently", async () => {
  const now = "2026-12-03T20:20:00Z";
  const section = { hours: [], pools: [] };
  const html = `<main><h1>Äventyrsbadet</h1><h2>Fakta om äventyrsbadet</h2><ul><li>Vattnet är cirka 29 grader varmt.</li></ul>
    <button class="accordion-item__header"><span class="accordion-item__title">Öppettider Äventyrsbadet</span></button>
    <div class="accordion-item__body"><p>Måndag–torsdag: 09.00–20.00<br>Fredag: 09.00–19.00<br>Lördag–söndag: 09.00–18.00</p></div></main>`;
  await refreshEriksdalAdventure(section, undefined, async () => html, (_url, read) => read(), now);
  assert.deepEqual(section.pools[0].temperature, [29, 29]);
  const [hours] = section.hours;
  assert.equal(hours.poolName, "Äventyrsbadet");
  assert.deepEqual(hours.week[0], [{ start: 540, end: 1200 }]);
  assert.deepEqual(hours.week[4], [{ start: 540, end: 1140 }]);
  assert.deepEqual(hours.week[5], [{ start: 540, end: 1080 }]);
  const fallback = { hours: [], pools: [] };
  await refreshEriksdalAdventure(fallback, section, undefined, async () => undefined, "2026-12-03T20:50:00Z");
  assert.equal(fallback.hours[0].source.checkedAt, now);
  assert.equal(fallback.pools[0].temperatureSource.checkedAt, now);
});

test("Bredängsbadet refreshes pre-swim guest admission and entry prices", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "bredangsbadet");
  const parse = prices => parseRegistered(venue, `<main>
    <p>Vi har badtid i Bredängsbadet klockan 20.00 – 21.00 på söndagar 4 oktober 2026 – 25 april 2027.</p>
    <p>Insläpp kl 19.30-20.00.</p>
    <p>${prices}</p></main>`, undefined, "2026-12-03", "2026-12-03T20:00:00Z");
  const admission = parse("Priser: Eos-medlemmar 50:-, Medlem i annan naturistförening 60:- och gäster 90:-. Barn/ungdomar under 16 år gratis i målsmans sällskap.");
  const notes = admission.sections[0].visit.notes;
  assert.ok(notes.includes("Gästbiljett kostar 90 kr."));
  assert.ok(notes.includes("Barn och unga under 16 år badar gratis i målsmans sällskap."));
  assert.ok(!parse("Se gällande priser på plats.").sections[0].visit.notes.some(note => /Gästbiljett kostar|badar gratis/iu.test(note)));
  const [section] = admission.sections;
  const date = "2026-12-06";
  assert.deepEqual(hoursFor(section, section.hours[0], date), [{ start: 1200, end: 1260 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], date), [{ start: 1170, end: 1200 }]);
  const now = new Date("2026-12-03T20:10:00Z");
  const arrival = availability(admission, now, true, [section], { date, minute: 1185 });
  assert.equal(arrival.kind, "open");
  assert.equal(arrival.lastEntry, true);
  const afterAdmission = availability(admission, now, true, [section], { date, minute: 1215 });
  assert.equal(afterAdmission.kind, "opens");
  assert.equal(afterAdmission.date, "2026-12-13");
  const plan = minute => findFacilities([admission], { ...initialFilters(), plan: { date, minute } }, "name", undefined, now, true);
  assert.equal(plan(1185).length, 1);
  assert.equal(plan(1215).length, 0);
});

test("Långbrohallen keeps dated youth open house separate from general public swimming", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "langbrohallen");
  const opening = `<div class="entry-content"><p>Öppettider simhallen allmänhetens bad:</p>
    <p>HT 2026 25/8-18/12</p><p>Tis:07:00-08:00</p><p>Fre:15:00-16:00</p><p>Tider gäller för tillgången till poolen.</p></div>`;
  const club = `<main><section><p>Alla barn och ungdomar upp till 20 år är välkomna.</p>
    <p>Fredagar kl. 17.00–18.00</p><p>Gratis, ingen anmälan</p><p>Tider gäller höstterminen 2026.</p></section>
    <section><h2>Veckoprogram för Öppet hus</h2>
    <div><p>Vecka 40</p><p>Provträning Vuxen</p></div>
    <div><p>Vecka 44</p><p>Halloweensim</p></div>
    <div><p>Vecka 50</p><p>Provträning barn</p></div>
    <div><p>Vecka 51</p><p>Terminsavslut</p></div></section></main>`;
  const contactHtml = `<div class="entry-content"><p>Telefon: 08-88 11 00</p>
    <p>Stora Kvinns väg 93. 125 59 Älvsjö</p><p>info@langbrohallen.se</p></div>`;
  const sources = new Set([venue.name, venue.clubHoursUrl, venue.contactUrl]);
  const run = (today, previous, clubPage = club) => importRegistered(async url => {
    if (url === venue.url) return opening;
    if (url === venue.clubHoursUrl) return clubPage;
    if (url === venue.contactUrl) return contactHtml;
    throw new Error("Unrelated test source");
  }, async (source, fn) => {
    if (!sources.has(source)) return;
    try { return await fn(); } catch { return undefined; }
  }, previous, today + "T08:30:00Z", today);
  const facilities = await run("2026-12-03");
  const section = facilities[0].sections[0];
  const [publicSwim, youth] = section.hours;
  assert.deepEqual(section.contact, { phone: "08-88 11 00", email: "info@langbrohallen.se", source: venue.contactUrl });
  assert.deepEqual(publicSwim.source, { url: venue.url, checkedAt: "2026-12-03T08:30:00Z" });
  assert.deepEqual(youth.source, { url: venue.clubHoursUrl, checkedAt: "2026-12-03T08:30:00Z" });
  assert.deepEqual(hoursFor(section, publicSwim, "2026-12-18"), [{ start: 900, end: 960 }]);
  const youthWindow = [{ start: 1020, end: 1080, restricted: true, note: "Gratis för barn och unga upp till 20 år. Ingen föranmälan." }];
  assert.deepEqual(hoursFor(section, youth, "2026-10-02"), null);
  assert.deepEqual(hoursFor(section, youth, "2026-10-30"), youthWindow);
  assert.deepEqual(hoursFor(section, youth, "2026-12-04"), null);
  assert.deepEqual(hoursFor(section, youth, "2026-12-18"), youthWindow);
  assert.deepEqual(hoursFor(section, youth, "2026-12-25"), null);
  assert.deepEqual(hoursFor(section, youth, "2027-01-01"), null);
  assert.notEqual(availability(facilities[0], new Date("2026-12-18T16:30:00Z"), true, [section],
    { date: "2026-12-18", minute: 1050 }).kind, "open");
  const retry = (await run("2026-12-04", { facilities }, "<main>Simskola</main>"))[0].sections[0];
  assert.equal(retry.hours[0].source.checkedAt, "2026-12-04T08:30:00Z");
  assert.deepEqual(retry.hours[1].source, youth.source);
  assert.deepEqual(hoursFor(retry, retry.hours[1], "2026-12-18"), youthWindow);
  const undated = '<link rel="canonical" href="/oppet-hus"><main><section>' +
    '<h1>Öppet hus – simma, lek och träna i Långbrohallen</h1><p>Öppet hus kostar inget och ingen föranmälan behövs.</p>' +
    '<p>Fredagar kl. 17.00–18.00</p></section></main>';
  const carried = (await run("2026-12-14", { facilities }, undated))[0].sections[0];
  assert.deepEqual(carried.hours[1].source, youth.source);
  const publicOpening = availability({ ...facilities[0], sections: [carried] }, new Date("2026-12-14T08:30:00Z"), true);
  assert.equal(publicOpening.kind, "opens");
  assert.equal(publicOpening.date, "2026-12-15");
  assert.equal(publicOpening.start, 420);
  assert.equal(hoursFor(carried, carried.hours[1], "2026-12-25"), null);
  assert.equal((await run("2026-12-19", { facilities }, undated))[0].sections[0].hours.length, 1);
  assert.equal((await run("2026-12-19", { facilities }))[0].sections[0].hours.length, 1);
});

test("Skogåshallen applies posted holiday closures and per-session admission cutoffs", () => {
  const venue = { id: "skogas-simhall", name: "Skogåshallen", municipalityCode: "0126", format: "clubWeek",
    url: "https://www.sodertornsim.se/sida/?ID=504515" };
  const row = day => `<tr><td>${day}</td><td>12:00–15:00</td><td>Motionssim</td></tr>`;
  const page = `<table><tr><td rowspan="2">Måndagar</td><td>06:30–08:30</td><td>Motionssim</td></tr>
    <tr><td><p>14:30–16:00</p><p>18:30:21:00</p></td><td><p>Motionssim</p><p>Motionssim</p></td></tr>
    ${row("Tisdagar")}<tr><td rowspan="2">Onsdagar</td><td>14:00–15:45<br>18:30–20:00</td>
    <td>Kvinnosim (åldersgräns 12 år)<br>Familjebad (2 banor)</td></tr>
    <tr><td>18:30–21:00</td><td>Motionssim (2 banor)</td></tr>
    ${["Torsdagar", "Fredagar", "Lördagar", "Söndagar"].map(row).join("")}</table>
    <p>Insläpp stänger 30min före bassängtidens slut.</p>
    <div><h2 class="sa-paragraph__title">Avvikande öppettider</h2><p>Stängt följande helgdagar:</p><ul>
    <li>24 december – Julafton</li><li>25 december – Juldagen</li><li>26 december – Annandag jul</li>
    <li>31 december – Nyårsafton</li><li>1 januari – Nyårsdagen</li><li>6 januari – Trettondedag jul</li></ul></div>`;
  const section = parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00:00Z").sections[0];
  const [swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-21"), [
    { start: 390, end: 510 }, { start: 870, end: 960 }, { start: 1110, end: 1260 },
  ]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-21"), [
    { start: 390, end: 480 }, { start: 870, end: 930 }, { start: 1110, end: 1230 },
  ]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [
    { start: 840, end: 945, restricted: true, note: "Kvinnosim (åldersgräns 12 år)" },
    { start: 1110, end: 1200 }, { start: 1110, end: 1260 },
  ]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-23"), [
    { start: 840, end: 915, restricted: true, note: "Kvinnosim (åldersgräns 12 år)" },
    { start: 1110, end: 1230 },
  ]);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"]) {
    assert.deepEqual(hoursFor(section, swim, date), []);
    assert.deepEqual(hoursFor(section, entry, date), []);
  }
});

test("Gustavsbergsbadet dates published holiday hours and preserves the adventure pool's later opening", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "gustavsbergsbadet");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const group = (title, start, end) => `<h3>${title}</h3><p>${weekdays.map(day => day + ": " + start + "–" + end).join("<br>")}</p>`;
  const page = '<meta name="rek:moddate" content="2026-11-24T13:17:09.000Z"><main><div>'
    + group("Kassa, café och shop", "06.15", "20.00") + group("Simbassäng", "06.15", "20.30")
    + group("Äventyrsbad", "09.00", "19.30")
    + "<h3>Avvikande öppettider</h3><h4>Vecka 51</h4><p>18/12 - Relaxavdelningen öppen 06:15 - 17:00</p>"
    + "<h4>Vecka 52</h4><p>23/12 - 06:15 - 16:00<br>24/12 - Stängt</p>"
    + "<h4>Vecka 53</h4><p>31/12 - 06:15 - 16:00<br>1/1 - Stängt</p>"
    + "<h4>Vecka 1</h4><p>6/1 - 08:00 - 18:00</p></div>"
    + "<div><h3>Gustavsbergsbadet är helt stängt:</h3><ul><li>Nyårsdagen</li><li>Midsommarhelgen (fredag - söndag)</li>"
    + "<li>Julafton</li><li>Juldagen</li></ul></div></main>";
  const parse = today => parseRegistered(venue, page, undefined, today, today + "T10:00:00Z").sections[0];
  const section = parse("2026-12-03");
  const [entry, lap, adventure] = section.hours;
  assert.deepEqual(hoursFor(section, lap, "2026-12-18"), [{ start: 375, end: 1230 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-23"), [{ start: 375, end: 960 }]);
  assert.deepEqual(hoursFor(section, adventure, "2026-12-23"), [{ start: 540, end: 960 }]);
  assert.deepEqual(hoursFor(section, adventure, "2027-01-06"), [{ start: 540, end: 1080 }]);
  assert.deepEqual(hoursFor(section, lap, "2027-01-01"), []);
  assert.deepEqual(hoursFor(section, lap, "2027-06-27"), []);
  const later = parse("2027-12-03");
  assert.deepEqual(hoursFor(later, later.hours[1], "2027-12-23"), [{ start: 375, end: 1230 }]);
  assert.deepEqual(hoursFor(later, later.hours[1], "2027-12-25"), []);
});

test("Bosön requires pool-specific confirmation before displaying training hall hours as swimming hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "bosons-simbassang");
  const page = `<meta property="article:modified_time" content="2026-12-03T18:31:19+00:00">
    <main><div><h3>Öppettider</h3><p>Måndag-Fredag 07.00-21.30</p><p>Lördag-Söndag 08:00-21:00</p>
    <p>Fredag 4/12 poolen ledig hela dagen!</p><p>Lördag 5/12 poolen är bokad:</p><p>10:00–13:00, 14:30–16:00</p>
    <p>Söndag 6/12 poolen är stängd</p><p>Tisdag 7/12 poolen ledig hela dagen!</p>
    <p>Söndag 13/12 är poolen bokad:</p><p>Inga bokade tider 🙂</p></div></main>`;
  const parse = today => parseRegistered(venue, page, undefined, today, today + "T10:00:00Z").sections[0];
  const section = parse("2026-12-03");
  const [pool] = section.hours;
  assert.equal(hoursFor(section, pool, "2026-12-03"), null);
  assert.deepEqual(hoursFor(section, pool, "2026-12-04"), [{ start: 420, end: 1290 }]);
  assert.deepEqual(hoursFor(section, pool, "2026-12-05"), [{ start: 480, end: 600 }, { start: 780, end: 870 }, { start: 960, end: 1260 }]);
  assert.deepEqual(hoursFor(section, pool, "2026-12-06"), []);
  assert.equal(hoursFor(section, pool, "2026-12-07"), null);
  assert.deepEqual(hoursFor(section, pool, "2026-12-13"), [{ start: 480, end: 1260 }]);
  const malformed = page.replace("Inga bokade tider 🙂", "Inga bokade tider i gymmet");
  assert.throws(() => parseRegistered(venue, malformed, undefined, "2026-12-13", "2026-12-13T10:00:00Z"), /Invalid Bosön pool booking/u);
  assert.deepEqual(parse("2026-12-14").exceptions, []);
  const later = parse("2037-12-03");
  assert.equal(hoursFor(later, later.hours[0], "2037-12-04"), null);
});

test("Bosön keeps the verified same-day pool interval on an early rollover without restamping it", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "bosons-simbassang");
  const source = venue.hoursUrl;
  const page = body => '<meta property="article:modified_time" content="2026-12-13T18:31:19+01:00"><link rel="canonical" href="' +
    source + '"><main><div><h3>Öppettider</h3><p>Måndag-Fredag 07.00-21.30</p><p>Lördag-Söndag 08:00-21:00</p>' +
    body + "</div></main>";
  const day = "2026-12-13", old = day + "T17:38:00Z", current = day + "T18:38:00Z";
  const first = parseRegistered(venue, page("<p>Söndag 13/12 poolen ledig hela dagen!</p>"), null, day, old).sections[0];
  const next = page("<p>Måndag 14/12 poolen är bokad:</p><p>Inga bokade tider 🙂</p>");
  const parsed = (html, stamp = current, prior = first) => parseRegistered(venue, html, null, day, stamp, undefined, prior).sections[0];
  const carried = parsed(next);
  assert.equal(carried.hours.length, 2);
  assert.deepEqual(hoursFor(carried, carried.hours[1], day), [{ start: 480, end: 1260 }]);
  assert.equal(carried.hours[1].source.checkedAt, old);
  assert.equal(carried.hours[0].source.checkedAt, current);
  assert.deepEqual(hoursFor(carried, carried.hours[0], "2026-12-14"), [{ start: 420, end: 1290 }]);
  const later = parsed(next, day + "T19:31:00Z", carried);
  assert.equal(later.hours[1].source.checkedAt, old);
  for (const html of [next.replace(source, "https://example.test/"), next.replace("</div>", "<p>Söndag 13/12 poolen är stängd</p></div>"),
    next.replace("</div>", "<p>Söndag 13/12 poolen osäker</p></div>"), next.replace("</div>", "<p>Poolen är stängd för underhåll.</p></div>")]) {
    assert.equal(parsed(html).hours.length, 1);
  }
  assert.equal(parsed(next, day + "T20:01:00Z").hours.length, 1);
});

test("Alfta public-swim closure expires after the published months", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "alfta-sim-och-sporthall");
  const page = "<h1>Alfta simhall håller stängt september - december 2026</h1>";
  const parse = today => parseRegistered(venue, page, page, today, today + "T12:00:00Z").sections[0];
  for (const date of ["2026-12-03", "2026-12-31"]) {
    assert.deepEqual(parse(date).closure, {
      from: "2026-09-01", to: "2026-12-31", text: "Stängt för allmänheten.", url: venue.url,
      unavailableAmenities: ["sauna", "accessible"],
    });
  }
  const january = parse("2027-01-01");
  assert.equal(january.closure, undefined);
  assert.deepEqual(january.hours, []);
  assert.equal(january.sources.hours.checkedAt, "");
});

test("Valhallabadet shows a dated closure for Relaxbadet while swimming hours remain available", () => {
  const url = "https://gotevent.se/arenor/valhallabadet/oeppettider/";
  const venue = { id: "valhallabadet", name: "Valhallabadet", municipalityCode: "1480", format: "valhallaHours", url };
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const closure = "Från torsdag 3 december t o m. tisdag 8 december är Relaxbadet stängt.";
  const page = "<main><p>" + weekdays.map(day => day + ": 10.00–17.00").join("<br>")
    + "</p><p>" + closure + "</p><h2>Avvikande öppettider 2026</h2></main>";
  const parsed = (html, date) => parseRegistered(venue, html, html, date, date + "T12:00:00Z").sections[0];
  const during = parsed(page, "2026-12-03");
  assert.deepEqual(during.notices, [{ from: "2026-12-03", to: "2026-12-08", text: closure, url, unavailableAmenities: ["relaxArea"] }]);
  assert.deepEqual(hoursFor(during, during.hours[0], "2026-12-03"), [{ start: 600, end: 1020 }]);
  assert.deepEqual(parsed(page, "2026-12-09").notices, []);
  assert.deepEqual(parsed(page.replace("torsdag", "fredag"), "2026-12-03").notices, []);
});

test("Valhallabadet plans warm family swimming separately from dated referral sessions", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "valhallabadet-varmbadet");
  const hall = venues.find(entry => entry.id === venue.facilityId);
  const page = `<main><div><h2>Familjebad i varmbadet</h2></div><div class="rich-text">
    <p>I varmbadet måste alla barn ha sällskap av minst en vuxen, som får ha med sig max tre barn.
    Alla medföljande barn ska vara under sju år.</p>
    <p>Ordinarie öppettider</p><p>Måndag kl. 17.00-18.00</p><p>Torsdag kl. 13.30-15.00</p>
    <p>Fredag kl. 14.00-19.00</p><p>Söndag kl. 12.00-15.00</p><p>Bassängtid en halvtimme därefter.</p>
    <p>Ändrade öppettider för Familjebad V51-3 (14 december- 22 januari)</p>
    <p>Tisdag&nbsp; kl. 09.00 - 13.00</p><p>Torsdag kl. 09.00 - 13.00</p><p>Bassängtid en halvtimme därefter.</p>
    <p>Dagar med ändrade öppettider</p><p>Torsdag 24/12 Julafton Stängt</p>
    <h3>Priser</h3><p>Ett besök kostar 100 kronor.</p></div></main>`;
  const hallPage = `<main><p>${["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => day + ": 10.00–17.00").join("<br>")}</p><p>Simhall och bastur stänger en halvtimme därefter.</p>
    <h2>Avvikande öppettider 2026</h2></main>`;
  const facts = `<main><ul><li>Temperatur: 34°.</li></ul>
    <div class="contact-person__content"><p>Frågor? Kontakta oss på varmbadet!</p>
    <a href="mailto:varmbadet@gotevent.se">varmbadet@gotevent.se</a><a href="tel:031 368 45 26">031 368 45 26</a></div>
    <div class="contact-person__content"><p>Got Event</p><a href="tel:031 368 45 00">031 368 45 00</a></div></main>`;
  const referral = `<main><h1>Remissbad</h1><h2>Bassängträning i varmbadet</h2>
    <p class="article-page__preamble">Du som har fysisk aktivitet på recept (FaR) eller ett badintyg från legitimerad vårdpersonal är välkommen att nyttja varmbadet för bassängträning.</p>
    <div class="rich-text"><p>Ordinarie öppettider</p><p>Tisdag kl.14.00-18.00</p>
    <p>Torsdag kl. 10.00-13.00 och 17.00-18.00</p><p>Fredag kl. 09.00-13.00</p><p>Bassängtid en halvtimme därefter.</p>
    <p>Ändrade öppettider för Remissbad V51-3 (14 december- 22 januari)</p><p>Måndag kl. 09.00 - 13.00</p>
    <p>Onsdag kl. 09.00 - 13.00</p><p>Fredag kl. 09.00 - 13.00</p><p>Bassängtid en halvtimme därefter.</p>
    <p>Dagar med ändrade öppettider</p><p>Fredag 25/12 Juldagen Stängt</p><p>Fredag 1/1 Nyårsdagen Stängt</p>
    <p>Onsdag 6/1 Trettondagen kl. 12.00 - 15.00</p><h3>Priser</h3></div></main>`;
  const today = "2026-12-03", checkedAt = today + "T11:00:00Z";
  const fetch = async url => ({ [hall.url]: "<main></main>", [hall.hoursUrl]: hallPage, [venue.url]: facts,
    [venue.hoursUrl]: page, [venue.referralHoursUrl]: referral })[url];
  const imported = await importRegistered(fetch, async (label, run) => {
    try { return await run(); }
    catch (error) {
      if ([hall.name, venue.name].includes(label)) throw error;
    }
  }, undefined, checkedAt, today);
  const facility = imported.find(entry => entry.id === hall.id);
  const [mainHall, warm] = facility.sections;
  assert.equal(mainHall.id, hall.id);
  assert.equal(warm.id, venue.id);
  assert.deepEqual(warm.contact, { phone: "031 368 45 26", email: "varmbadet@gotevent.se", facebook: undefined, source: venue.url });
  assert.deepEqual(warm.pools[0].temperature, [34, 34]);
  assert.equal(warm.pools[0].temperatureSource.url, venue.url);
  assert.equal(warm.pools[0].length, 16.8);
  const [swim] = warm.hours;
  assert.deepEqual(swim.notes, ["Familjebad för en vuxen med ett till tre barn under sju år."]);
  assert.deepEqual(hoursFor(warm, swim, "2026-12-10"), [{ start: 810, end: 930 }]);
  assert.deepEqual(publicHoursFor(warm, swim, "2026-12-10"), [{ start: 810, end: 900 }]);
  assert.deepEqual(publicHoursFor(warm, swim, "2026-12-14"), []);
  assert.deepEqual(publicHoursFor(warm, swim, "2026-12-15"), [{ start: 540, end: 780 }]);
  assert.deepEqual(publicHoursFor(warm, swim, "2026-12-24"), []);
  assert.deepEqual(publicHoursFor(warm, swim, "2027-01-21"), [{ start: 540, end: 780 }]);
  assert.deepEqual(publicHoursFor(warm, swim, "2027-01-22"), []);
  assert.deepEqual(publicHoursFor(warm, swim, "2027-01-24"), [{ start: 720, end: 900 }]);
  const [schedule] = warm.schedules;
  const sessions = date => schedule.windows.filter(window => window.date === date)
    .map(({ start, end, activities, publicLanes }) => [start, end, activities[0], publicLanes]);
  assert.equal(schedule.url, venue.referralHoursUrl);
  assert.equal(schedule.checkedAt, checkedAt);
  assert.equal(schedule.to, "2027-01-22");
  assert.deepEqual(sessions("2026-12-03"), [
    [600, 780, "Insläpp med FaR eller badintyg", null], [1020, 1080, "Insläpp med FaR eller badintyg", null],
    [600, 810, "Bassängtid med FaR eller badintyg", null], [1020, 1110, "Bassängtid med FaR eller badintyg", null],
  ]);
  assert.deepEqual(sessions("2026-12-25"), []);
  assert.deepEqual(sessions("2027-01-01"), []);
  assert.deepEqual(sessions("2027-01-06"), [
    [720, 900, "Insläpp med FaR eller badintyg", null], [720, 930, "Bassängtid med FaR eller badintyg", null],
  ]);
  const january = parseRegistered(venue, page, facts, "2027-01-01", "2027-01-01T11:00:00Z").sections[0];
  assert.deepEqual(publicHoursFor(january, january.hours[0], "2027-01-05"), [{ start: 540, end: 780 }]);
  const later = parseRegistered(venue, page, facts, "2027-12-03", "2027-12-03T11:00:00Z").sections[0];
  assert.deepEqual(later.exceptions, []);
  const plan = (date, minute, criteria) => findFacilities([facility],
    { ...initialFilters(), ...criteria, plan: { date, minute } }, "name", undefined, new Date(checkedAt), true);
  assert.deepEqual(plan("2026-12-15", 560, { temperature: 32 })[0].sections.map(section => section.id), [venue.id]);
  assert.equal(plan("2026-12-15", 800, { temperature: 32 }).length, 0);
  assert.equal(plan("2026-12-03", 630, { temperature: 32 }).length, 0);
  assert.equal(plan("2026-12-14", 700, { temperature: 32 }).length, 0);
  assert.equal(plan("2026-12-14", 700, { length: 50 }).length, 1);
});

test("Valhallabadet hides only the closed 25 m hall from competition-weekend swim plans", () => {
  const url = "https://gotevent.se/arenor/valhallabadet/oeppettider/";
  const schedule = "https://gotevent.se/arenor/valhallabadet/50-metershallen/";
  const venue = { id: "valhallabadet", name: "Valhallabadet", municipalityCode: "1480", format: "valhallaHours", url, schedule,
    pools: [25, 50].map(length => ({ name: `${length} m`, kind: "lap", length })) };
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const closure = "Fredag 11 december t o m. söndag 13 december är 25M-hallen (25M-bassäng, barnbassäng och plaskpool) stängd för genomförandet av tävlingen Barracuda race. Endast motionssimning i 50M-bassängen och simkunnighet krävs.";
  const page = `<main><p>${weekdays.map(day => day + ": 10.00–17.00").join("<br>")}</p>
    <p>Simhall och bastur stänger en halvtimme därefter.</p><p>${closure}</p>
    <h2>Avvikande öppettider 2026</h2><p>Annandag Jul: 11:00–15:00</p></main>`;
  const parse = (date, html = page) => parseRegistered(venue, html, undefined, date, date + "T11:00:00Z");
  const during = parse("2026-12-12");
  assert.deepEqual(during.sections[0].notices, [{
    from: "2026-12-11", to: "2026-12-13", text: closure, url, unavailableAmenities: ["divingTower"],
  }]);
  assert.equal(during.sections[0].schedules[0].url, schedule);
  const section = during.sections[0];
  const [swim, entry] = section.hours;
  assert.equal(entry.kind, "entry");
  assert.deepEqual(hoursFor(section, swim, "2026-12-13"), [{ start: 600, end: 1050 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-13"), [{ start: 600, end: 1020 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-26"), [{ start: 660, end: 900 }]);
  const now = new Date("2026-12-12T11:00:00Z");
  const matches = (length, filters) => findFacilities([during], { ...initialFilters(), length, ...filters }, "name", undefined, now, true).length;
  for (const filters of [{ plan: { date: "2026-12-13", minute: 720 } }, { open: true }]) {
    assert.equal(matches(25, filters), 0);
    assert.equal(matches(50, filters), 1);
  }
  assert.equal(matches(25, { plan: { date: "2026-12-14", minute: 720 } }), 1);
  assert.equal(parse("2026-12-14").sections[0].schedules.length, 1);
  assert.equal(parse("2026-12-12", page.replace("Fredag 11", "Lördag 11")).sections[0].schedules.length, 1);
});

test("Harads requests its event calendar from the start of the current Stockholm date", async () => {
  const date = "2026-12-03";
  const venueUrl = "https://edeforsbygden.se/venue/edefors-bad-och-sporthall/";
  const event = { "@type": "Event", name: "Badhuset har öppet", eventStatus: "https://schema.org/EventScheduled",
    startDate: date + "T17:00:00+01:00", endDate: date + "T20:00:00+01:00", description: "Bassängen stänger 30 min innan stängning." };
  const monday = "2026-12-07";
  const adultLap = { ...event, name: "Motionssim", startDate: monday + "T09:00:00+01:00",
    endDate: monday + "T10:00:00+01:00", description: "Alla över 18 år är välkomna att simma." };
  const article = (title, day) => `<article><h3 class="tribe-events-calendar-list__event-title">${title}</h3>
    <time class="tribe-events-calendar-list__event-datetime" datetime="${day}"></time></article>`;
  const read = async extra => (await importRegistered(async url => {
    assert.equal(url, venueUrl + "?tribe-bar-date=" + date);
    return `<main class="tribe-events"><input id="tribe-events-top-bar-date" value="${date}">
      ${article(event.name, date)}${article(adultLap.name, monday)}${extra}
      <script type="application/ld+json">${JSON.stringify([event, adultLap])}</script></main>`;
  }, (name, read) => name === "Harads badhus" ? read() : undefined, undefined, "2026-12-03T19:00:00Z", date))[0].sections[0];
  const section = await read("");
  assert.deepEqual(hoursFor(section, section.hours[0], date), [{ start: 1020, end: 1170 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-04"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], monday), []);
  assert.equal(section.hours[1].label, "Motionssim");
  assert.deepEqual(hoursFor(section, section.hours[1], monday),
    [{ start: 540, end: 600, restricted: true, note: "Motionssim för personer över 18 år" }]);
  assert.equal(hoursFor(section, section.hours[0], "2026-12-08"), null);
  const incomplete = await read(article("Badhuset har öppet", "2026-12-04"));
  assert.equal(hoursFor(incomplete, incomplete.hours[0], "2026-12-04"), null);
});

test("Stockholm indoor activity can continue after last admission when the operator says so", () => {
  const rows = "<p>Måndag–söndag 09.00–20.00</p>";
  const block = (title, body) => `<button class="accordion-item__header"><span class="accordion-item__title">${title}</span></button>
    <div class="accordion-item__body">${body}</div>`;
  const read = (id, name, markup) => parseSection(`<main><h1>${name}</h1><div><h2>Öppettider</h2>${markup}</div></main>`,
    { id, name, environment: "indoor", url: `https://motionera.stockholm/trana-gymma-simma/${id}/` }, "2026-12-03T19:45:00Z");
  const day = "2026-12-07", saturday = "2026-12-12";
  const limit = "<p>Vardagar är aktivitet tillåten i 30 minuter efter stängningstid. Dusch och ombyte är tillåtet i 60 minuter efter stängningstid.</p>";
  const husby = read("husbybadet", "Husbybadet", block("Motionsbassäng, undervisningsbassäng (ordinarie tider)", rows + limit)
    + block("Gym (ordinarie tider)", rows + limit));
  const [swim, entry, gym] = husby.hours;
  assert.deepEqual(hoursFor(husby, swim, day), [{ start: 540, end: 1230 }]);
  assert.deepEqual(hoursFor(husby, gym, day), [{ start: 540, end: 1230 }]);
  assert.deepEqual(hoursFor(husby, entry, day), [{ start: 540, end: 1200 }]);
  assert.deepEqual(publicHoursFor(husby, swim, day), [{ start: 540, end: 1200 }]);
  assert.deepEqual(hoursFor(husby, swim, saturday), [{ start: 540, end: 1200 }]);

  const vastertorp = read("vastertorps-simhall", "Västertorps simhall", block("Simhall (ordinarie tider)", rows)
    + block("Reception och gym (ordinarie tider)", rows + "<p>Gymmet är öppet 30 minuter efter att receptionen stängs.</p>"));
  const [indoor, fitness, reception] = vastertorp.hours;
  assert.deepEqual(hoursFor(vastertorp, indoor, saturday), [{ start: 540, end: 1200 }]);
  assert.deepEqual(hoursFor(vastertorp, fitness, saturday), [{ start: 540, end: 1230 }]);
  assert.deepEqual(hoursFor(vastertorp, reception, saturday), [{ start: 540, end: 1200 }]);
});

test("Stockholm teaching-pool booking restrictions supplement the named public hours", () => {
  const cases = [
    { id: "farsta-simhall", name: "Farsta simhall", hours: "06.30–09.00 och 14.15–16.00",
      monday: [{ start: 390, end: 540 }, { start: 855, end: 960 }],
      rule: "Under simskolan är undervisningsbassängen upptagen." },
    { id: "gih-badet", name: "GIH-badet", hours: "06.30–09.00, 11.30–15.15",
      monday: [{ start: 390, end: 540 }, { start: 690, end: 915 }],
      rule: "Undervisningsbassängen är stängd för allmänheten när det är simskola." },
    { id: "hogdalens-simhall", name: "Högdalens simhall", hours: "06.30–08.30, 11.00–12.00, 14.30–15.45, 19.00–20.30",
      monday: [{ start: 390, end: 510 }, { start: 660, end: 720 }, { start: 870, end: 945 }, { start: 1140, end: 1230 }],
      rule: "Undervisningsbassängen är stängd för allmänheten när det är simundervisning.",
      more: " Allmänhetens tider i undervisningsbassängen finns bland öppettiderna på den här sidan." },
  ];
  const warning = "Öppettiderna kan variera på grund av simskola och andra aktiviteter, se separata anslag på anläggningen för mer information.";
  const safetyPath = "/trana-gymma-simma/trivsel-och-trygghet/";
  for (const { id, name, hours, monday, rule, more = "" } of cases) {
    const url = `https://motionera.stockholm/trana-gymma-simma/${id}/`;
    const item = { id, name, url, environment: "indoor" };
    const extra = more ? `<h3>Bra att veta</h3><ul><li>${warning}</li></ul>` : "";
    const regular = `<h3>Undervisningsbassängen</h3><p>Måndag ${hours}<br>Tisdag–söndag 09.00–15.00</p>`;
    const markup = teaching => `<main><h1>${name}</h1><div><h2>Öppettider</h2>
      <button class="accordion-item__header"><span class="accordion-item__title">Simhall (ordinarie tider)</span></button>
      <div class="accordion-item__body"><h3>Stora bassängen</h3><p>Måndag–söndag 06.30–20.30</p>${teaching}${extra}</div></div>
      <h2>Bra att veta</h2><ul><li>${rule}${more}</li></ul><a href="${safetyPath}">Trivsel och trygghet</a></main>`;
    const checkedAt = "2026-12-03T19:47:00Z";
    const section = parseSection(markup(regular), item, checkedAt);
    const [mainPool, teaching] = section.hours;
    assert.deepEqual(mainPool.notes, [], id);
    assert.equal(teaching.poolKind, "teaching", id);
    assert.deepEqual(teaching.notes, [rule], id);
    assert.deepEqual(publicHoursFor(section, teaching, "2026-12-07"), monday, id);
    assert.equal(section.visit.notes.includes(warning), Boolean(more), id);
    assert.deepEqual(section.visit.links, [{ title: "Trivsel och trygghet", url: `https://motionera.stockholm${safetyPath}` }], id);
    assert.equal(parseSection(markup(""), item, checkedAt).hours.length, 1, id);
  }
});

test("Skärholmen keeps basin closing times separate from the gym and reception", () => {
  const id = "skarholmens-simhall", name = "Skärholmens simhall";
  const block = (title, body) => `<button class="accordion-item__header"><span class="accordion-item__title">${title}</span></button>
    <div class="accordion-item__body">${body}</div>`;
  const regular = `<ul><li>Måndag–torsdag: 06.30–21.00</li><li>Fredag: 06.30–20.00 (bassängerna stänger 17.30)</li>
    <li>Lördag: 10.00–17.00 (endast kvinnor 08.30–10.00 och bassängerna stänger 16.00)</li><li>Söndag: 10.00–17.00</li></ul>
    <p>Efter receptionens stängning är aktivitet möjlig i 30 minuter och dusch och omklädning i 60 minuter.</p>`;
  const html = `<main><h1>${name}</h1><div><h2>Öppettider</h2>${block("Gym och simhall (ordinarie tider)", regular)}
    ${block("Undervisningsbassängen (ordinarie tider)", "<p>Måndag–söndag 12.00–16.00</p>")}</div></main>`;
  const section = parseSection(html, { id, name, environment: "indoor", url: `https://motionera.stockholm/trana-gymma-simma/${id}/` },
    "2026-12-03T19:47:00Z");
  const [swim, gym, admission, teaching] = section.hours;
  assert.equal(hoursFor(section, swim, "2026-12-07")[0].end, 1290);
  assert.equal(hoursFor(section, gym, "2026-12-11")[0].end, 1230);
  assert.equal(publicHoursFor(section, swim, "2026-12-11")[0].end, 1050);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-12").map(({ start, end, restricted }) => [start, end, restricted]),
    [[510, 600, true], [600, 960, undefined]]);
  assert.deepEqual(hoursFor(section, gym, "2026-12-12"), [{ start: 600, end: 1050 }]);
  assert.equal(hoursFor(section, admission, "2026-12-12").at(-1).end, 1020);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-12"), [{ start: 720, end: 960 }]);
});

test("Stockholm outdoor pools retain the published half hour after their last admission", () => {
  const url = "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/kampementsbadet/";
  const item = { id: "kampementsbadet", name: "Kampementsbadet", url, environment: "outdoor" };
  const date = "2026-07-07";
  const page = rule => `<main><h1>Kampementsbadet</h1><h2>Bra att veta</h2><ul><li>${rule}</li></ul>
    <div><h2>Öppettider</h2><dl class="regular-opening-hours-list"><dt>Måndag–söndag</dt><dd>09:00–18:00</dd></dl></div></main>`;
  for (const rule of ["Du får träna och simma en halvtimme efter receptionens stängning.",
    "Aktivitet möjlig en halvtimme efter receptionens stängning."]) {
    const section = parseSection(page(rule), item, date + "T10:00:00Z");
    const [swim, entry] = section.hours;
    assert.equal(entry.kind, "entry");
    assert.deepEqual(hoursFor(section, swim, date), [{ start: 540, end: 1110 }]);
    assert.deepEqual(publicHoursFor(section, swim, date), [{ start: 540, end: 1080 }]);
  }
  const section = parseSection(page("Receptionen tar endast kort."), item, date + "T10:00:00Z");
  assert.equal(section.hours.length, 1);
});

test("Stockholm outdoor pool facts verify refreshments separately from an unspecified kiosk", () => {
  const checkedAt = "2026-07-07T10:00:00Z";
  const parse = (id, name, facts, note, heading = "Bra att veta") => {
    const url = `https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/${id}/`;
    const html = `<main><h1>${name}</h1><p>Anläggningen är stängd för säsongen.</p>
      <h2>Fakta om anläggningen</h2><ul><li>${facts}</li></ul><h2>${heading}</h2><ul><li>${note}</li></ul></main>`;
    return parseSection(html, { id, name, url, environment: "outdoor" }, checkedAt);
  };
  const kiosk = "Det finns en kiosk på området som drivs i privat regi.";
  const withServing = parse("jarvabadet", "Järvabadet", "Servering", kiosk);
  assert.deepEqual(withServing.amenities.cafe, { available: true, source: withServing.sources.facts });
  const withKiosk = parse("jarvabadet", "Järvabadet", "Livräddningskunnig personal på området", kiosk);
  assert.equal(withKiosk.amenities.cafe, undefined);
  assert.ok(withKiosk.visit.notes.includes(kiosk));
  for (const [id, name] of [["kampementsbadet", "Kampementsbadet"], ["vanadisbadet", "Vanadisbadet"]]) {
    const section = parse(id, name, "Toaletter finns.", kiosk);
    assert.deepEqual(section.amenities.cafe, { available: true, source: section.sources.facts });
    assert.ok(section.visit.notes.includes(kiosk));
    assert.equal(parse(id, name, "Toaletter finns.", kiosk, "Andra bassänger").amenities.cafe, undefined);
  }
});

test("Stockholm outdoor pool amenities follow the named facilities and their access boundaries", async () => {
  const checkedAt = "2026-12-03T22:13:00Z";
  const root = "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/";
  const parse = (id, body, environment = "outdoor") => parseSection(
    `<main><h1>${id}</h1>${body}</main>`, { id, name: id, url: `${root}${id}/`, environment }, checkedAt);
  const closed = "<p>Anläggningen är stängd för säsongen.</p>";
  const eriksdal = parse("eriksdalsbadets-utomhusbassanger", `${closed}
    <h2>Fakta om anläggningen</h2><ul><li>Bastu</li></ul>
    <h2>Bra att veta</h2><p>Utomhusbassängerna är en del av Eriksdalsbadet, som också har gruppträning och gym.</p>`);
  assert.deepEqual(eriksdal.amenities.sauna, { available: true, source: eriksdal.sources.facts });
  assert.equal(eriksdal.amenities.gym.available, null);
  assert.equal(eriksdal.amenities.classes.available, null);
  const outdoorGym = "I anslutning till badet finns även ett anpassat utegym och motionsspår.";
  const skondal = parse("stora-skondals-bassangbad", `${closed}<h2>Bra att veta</h2><ul><li>${outdoorGym}</li></ul>`);
  assert.equal(skondal.amenities.gym.available, null);
  assert.ok(skondal.visit.notes.includes(outdoorGym));

  const fitness = "I anslutning till badet ligger Nälsta Motion där gruppträning och bastu finns.";
  const nalsta = parse("nalstabadet", `<div><h2>Öppettider</h2><button class="accordion-item__header">
    <span class="accordion-item__title">Ordinarie tider</span></button><div class="accordion-item__body">
    <h3>Stora bassängen</h3><p>Måndag–söndag 09.00–16.00</p>
    <h3>Gym, bastu och reception</h3><p>Måndag–söndag 09.00–18.00</p></div></div>
    <h2>Bra att veta</h2><ul><li>${fitness}</li></ul>`, "indoor");
  for (const key of ["gym", "sauna", "classes"]) {
    assert.deepEqual(nalsta.amenities[key], { available: true, source: nalsta.sources.facts });
  }
  assert.ok(nalsta.visit.notes.includes(fitness));

  const kamp = parse("kampementsbadet", closed);
  const firstChecked = "2026-08-03T12:00:00Z";
  const official = "https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/kommunfullmaktige/mote-2026-06-15/agenda/" +
    "r2r7-utl-renovering-och-utveckling-av-kampementsbadet-norra-djurgarden-11-reviderat-inriktningsbeslutpdf?downloadMode=open#page=7";
  const prior = { amenities: { sauna: { available: true, source: { url: official, checkedAt: firstChecked } } } };
  const outage = async () => undefined;
  await refreshStockholmFacilityAmenities(kamp, prior, undefined, outage, checkedAt);
  assert.deepEqual(kamp.amenities.sauna, prior.amenities.sauna);
  const renovation = parse("kampementsbadet", "<p>Badet är stängt för renovering.</p>");
  await refreshStockholmFacilityAmenities(renovation, prior, undefined, outage, checkedAt);
  assert.equal(renovation.amenities.sauna.available, null);
});

test("Stockholm outdoor pool temperatures retain the City’s weather qualification", () => {
  const date = "2026-07-07";
  const checkedAt = date + "T10:00:00Z";
  const skondal = "stora-skondals-bassangbad";
  const parse = (id, facts, notes = "") => {
    const url = `https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/${id}/`;
    const html = `<main><h1>${id}</h1><p>Anläggningen är stängd för säsongen.</p>
      <h2>Fakta om anläggningen</h2><ul>${facts}</ul><h2>Bra att veta</h2><ul>${notes}</ul></main>`;
    return parseSection(html, { id, name: id, url, environment: "outdoor" }, checkedAt);
  };
  const basin = "<li>25-metersbassäng. Djup 1,60 meter.</li>";
  const reading = "<li>Temperaturen ligger på cirka 30 grader, beroende på väder och vind.</li>";
  const section = parse(skondal, basin + reading, "<li>Vattnet i Drevviken mättes till 22 grader.</li>");
  assert.deepEqual(section.pools, [{ name: "25-metersbassäng", kind: "lap", length: 25,
    temperatureApproximate: 30, temperatureSource: section.sources.facts }]);
  assert.equal(section.pools[0].temperatureSource.checkedAt, checkedAt);
  assert.deepEqual(section.visit.notes, ["Vattentemperaturen varierar med väder och vind."]);
  assert.equal(parse(skondal, basin, reading).pools[0].temperatureApproximate, undefined);
  assert.equal(parse(skondal, basin + "<li>Plaskdamm.</li>" + reading).pools[0].temperatureApproximate, undefined);
  assert.equal(parse("vanadisbadet", basin + reading).pools[0].temperature, undefined);

  const heating = "Bassäng och duschvatten värms upp av solceller och varierar därför i temperatur beroende på väder.";
  const hagersten = parse("hagerstensbadet", basin + "<li>Plaskdamm.</li>", `<li>${heating}</li>`);
  assert.deepEqual(hagersten.visit.notes, [heating]);
  assert.ok(hagersten.pools.every(pool => pool.temperature === undefined && pool.temperatureApproximate === undefined));
  const venue = { ...facility(skondal), sections: [section] };
  assert.equal(findFacilities([venue], { ...initialFilters(), temperature: 30 }, "name", undefined, new Date(checkedAt), true).length, 0);
});

test("Karlsrobadet preserves reception hours and imports pre-purchased pass entry during the holiday", () => {
  const venue = { id: "karlsrobadet", name: "Karlsrobadet", municipalityCode: "1285", format: "karlsrobadet",
    url: "https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/oppettider/" };
  const table = (title, rows, after = "") => `<div class="c-accordion__item"><h3>${title}</h3><table>
    <tr><th>Dag</th><th>Öppettider</th></tr>${rows.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}
    </table>${after}</div>`;
  const ordinary = ["Mån", "Tis", "Ons", "Tors", "Fre", "Lör", "Sön"].map(day => [day, "10:00–16:00"]);
  const dates = ["Onsdag 23/12", "Onsdag 30/12", "Torsdag 31/12", "Onsdag 6/1", "Torsdag 7/1"];
  const holiday = times => dates.map((day, index) => [day, times[index]]);
  const page = `<main><time datetime="2026-12-01">1 december 2026</time>
    ${["Äventyrsbadet", "Simhallen & Undervisningsbassängen", "Reception"].map(title => table(title, ordinary)).join("")}
    ${table("Äventyrsbadet", holiday(["10:00–16:00", "10:00–19:30", "Stängd", "10:00–19:30", "10:00–19:30"]))}
    ${table("Simhallen & Undervisningsbassängen", holiday(["06:00–16:00", "06:15–19:30", "Stängd", "06:15–19:30", "08:00–19:30"]))}
    ${table("Reception", holiday(["06:00–15:30", "10:00–19:00", "Stängd", "10:00–19:00", "10:00–19:00"]),
      "<p>Måndag, tisdag, onsdag & fredag erbjuder vi alla som har förköpt badkort att motionsimma mellan 08-10 när receptionen är obemannad.</p>")}</main>`;
  const section = parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00:00Z").sections[0];
  const [leisure, swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, entry, "2026-12-23"), [{ start: 360, end: 930 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-31"), []);
  assert.deepEqual(hoursFor(section, entry, "2027-01-07"), [{ start: 600, end: 1140 }]);
  for (const date of ["2026-12-30", "2027-01-06"]) {
    assert.deepEqual(hoursFor(section, swim, date), [{ start: 375, end: 1170 }]);
    assert.deepEqual(publicHoursFor(section, swim, date), [
      { start: 480, end: 600, restricted: true, note: "Förköpt badkort krävs" }, { start: 600, end: 1140 },
    ]);
    assert.deepEqual(publicHoursFor(section, leisure, date), [{ start: 600, end: 1140 }]);
  }
});

test("Fittjabadet imports the age restriction for holiday Softsim and the published reception cutoff", () => {
  const venue = { id: "fittjabadet", name: "Fittjabadet", municipalityCode: "0127", format: "botkyrkaTable",
    url: "https://www.botkyrka.se/uppleva-och-gora/simhallar/fittjabadet/oppettider-fb" };
  const row = (day, lap = "06:30–21:00") => `<tr><td>${day}</td><td>${lap}</td><td>10:00–18:00</td>
    <td>06:30–21:00</td><td>06:30–20:30</td></tr>`;
  const table = rows => `<table><tr><th>Dag</th><th>Motionssim</th><th>Bad & lek</th><th>Gym</th><th>Reception</th></tr>${rows}</table>`;
  const page = `<main>${table(["Mån", "Tis", "Ons", "Tors", "Fre", "Lör", "Sön"].map(day => row(day)).join(""))}
    <p>*Softsim från kl. 19.00. Lugn & ro. Åldersgräns från 16 år.</p><h2>Julöppettider 2026 - 2027</h2>
    ${table(row("Måndag<br>21 dec", "06:30–21:00<br>Softsim 19-21") + row("Tisdag<br>22 dec") +
      row("Måndag<br>28 dec", "06:30–21:00<br>Softsim 19-21") + row("Måndag<br>4 jan", "06:30–21:00<br>Softsim 19-21"))}</main>`;
  const section = parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00:00Z").sections[0];
  const [lap, family] = section.hours;
  for (const date of ["2026-12-21", "2026-12-28", "2027-01-04"]) {
    assert.deepEqual(hoursFor(section, lap, date), [
      { start: 390, end: 1140 }, { start: 1140, end: 1260, restricted: true, note: "Softsim från 16 år" },
    ]);
    assert.deepEqual(publicHoursFor(section, lap, date), [
      { start: 390, end: 1140 }, { start: 1140, end: 1230, restricted: true, note: "Softsim från 16 år" },
    ]);
    assert.deepEqual(publicHoursFor(section, family, date), [{ start: 600, end: 1080 }]);
  }
  assert.deepEqual(publicHoursFor(section, lap, "2026-12-22"), [{ start: 390, end: 1230 }]);
  const followingYear = parseRegistered(venue, page, undefined, "2027-12-20", "2027-12-20T10:00:00Z").sections[0];
  assert.deepEqual(followingYear.exceptions, []);
});

test("Ösmo holiday hours distinguish children’s play, lap lanes and weekend swimming", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "osmo-simhall");
  const page = `<h3>Ordinarie öppettider</h3>
    <p>Måndag<br>14.30-20.00 Motionssim<br>Tisdag<br>14.30-17.00 Allmänhetens bad<br>
      Onsdag<br>14.00-19.00 Allmänheten<br>Torsdag<br>Stängt<br>Fredag<br>13.15-18.00 Allmänheten<br>
      Lördag och söndag<br>11.00-15.00 Allmänheten</p>
    <h2>Öppettider under Jullovet 21 december - 8 januari</h2>
    <p>Måndag 21 och 28 december<br>11.00-18.00 Allmänhten<br>18.00-20.00 Motionssim<br>
      Julafton 24 december och Juldagen 25 december<br>Stängt<br>
      Onsdag 6 januari<br>11.00-15.00 GRATISBAD för alla barn (endast lek, ingen motionsbana)<br>
      Lördagar och söndagar<br>11.00-15.00 Allmänheten</p>
    <p>Sidan senast ändrad: <time datetime="2026-12-01T13:53:44+01:00">2026-12-01</time></p>`;
  const parse = today => parseRegistered(venue, page, undefined, today, today + "T10:00:00Z").sections[0];
  const section = parse("2026-12-03");
  const [swim, lap] = section.hours;
  assert.deepEqual(hoursFor(section, lap, "2026-12-21"), [{ start: 660, end: 1080 }, { start: 1080, end: 1200 }]);
  assert.deepEqual(hoursFor(section, lap, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, lap, "2026-12-26"), [{ start: 660, end: 900 }]);
  assert.deepEqual(hoursFor(section, lap, "2027-01-06"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-06"), [
    { start: 660, end: 900, restricted: true, note: "Gratisbad för barn utan motionsbana" },
  ]);
  assert.deepEqual(parse("2027-12-21").exceptions, []);
});

test("Ösmo Race closes both swimming programmes on only the verified day", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "osmo-simhall");
  const page = '<link rel="canonical" href="/uppleva/se--gora/osmo-simhall"><h1>Ösmo simhall</h1>' +
    '<p>På söndag 13 december är simhallen stängd med anledning av den årliga simtävlingen Ösmo Race.</p>' +
    '<h3>Ordinarie öppettider</h3><p>Måndag<br>14.30-20.00 Motionssim<br>Tisdag<br>14.30-17.00 Allmänhetens bad<br>Onsdag<br>14.00-19.00 Allmänheten<br>Torsdag<br>Stängt<br>Fredag<br>13.15-18.00 Allmänheten<br>Lördag och söndag<br>11.00-15.00 Allmänheten</p>' +
    '<p>Sidan senast ändrad: <time datetime="2026-12-09T09:23:43+01:00">2026-12-09</time></p>';
  const parse = (html, day) => parseRegistered(venue, html, undefined, day, day + "T07:00:00Z").sections[0];
  const closed = parse(page, "2026-12-13");
  assert.deepEqual(closed.exceptions.map(x => [x.from, x.label, x.intervals]), [
    ["2026-12-13", "Simhall", []], ["2026-12-13", "Motionssim", []],
  ]);
  assert.equal(closed.notices.some(x => x.from === "2026-12-13" && x.text.includes("Ösmo Race")), true);
  assert.deepEqual(parse(page, "2026-12-14").exceptions, []);
  assert.deepEqual(parse(page.replace("2026-12-09", "2025-12-09"), "2026-12-13").exceptions, []);
});

test("Sigtuna Fritidscenter limits lap lanes and applies published holiday adult evenings", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "sigtuna-fritidscenter");
  const page = `<main><h2>Ordinarie öppettider</h2>
    <table><tr><th>Dag</th><th>Tid</th></tr>
      <tr><td>Måndag till fredag*</td><td>06.30–08.00<br>14.00–21.30</td></tr>
      <tr><td>Lördag och söndag**</td><td>10.00–18.00</td></tr></table>
    <p>* Endast för vuxna över 16 år på tisdagar och torsdagar från klockan 18.30.</p>
    <p>** Inga motionsbanor på lördagar och söndagar mellan klockan 12.00–16.00 då det är hopp och lek i hela bassängen.</p>
    <h2>Öppettider Jullov 2026</h2><table><tr><th></th><th>Dag</th><th>Tid</th></tr>
      <tr><td></td><td>Torsdag 24 december</td><td>Stängt</td></tr>
      <tr><td></td><td>Tisdag 5 januari</td><td>06.30-08.00, 10.00-21.30*</td></tr>
      <tr><td></td><td>Onsdag 6 januari</td><td>06.30-08.00<br>10.00-21.30</td></tr></table>
    <p>Hopp och lek inga motionsbanor vardagar 11.00-15.00 och helg 12.00-16.00 under lov.</p></main>`;
  const parse = today => parseRegistered(venue, page, undefined, today, today + "T10:00:00Z").sections[0];
  const section = parse("2026-12-03");
  const [swim, lap] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2027-01-05"), [{ start: 390, end: 480 }, { start: 600, end: 1110 },
    { start: 1110, end: 1290, restricted: true, note: "Endast för vuxna över 16 år" }]);
  assert.deepEqual(hoursFor(section, lap, "2027-01-05"), [{ start: 390, end: 480 }, { start: 600, end: 660 },
    { start: 900, end: 1110 }, { start: 1110, end: 1290, restricted: true, note: "Endast för vuxna över 16 år" }]);
  assert.deepEqual(hoursFor(section, lap, "2027-01-06"), [
    { start: 390, end: 480 }, { start: 600, end: 660 }, { start: 900, end: 1290 },
  ]);
  assert.deepEqual(hoursFor(section, lap, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, lap, "2026-12-12"), [{ start: 600, end: 720 }, { start: 960, end: 1080 }]);
  assert.deepEqual(parse("2027-12-20").exceptions, []);
});

test("Strömsund refreshes indoor admission, visitor rules and district-specific pool booking contacts", () => {
  const venue = { id: "hammerdals-simhall", name: "Hammerdals simhall", municipalityCode: "2313", district: "Hammerdal",
    operator: "Strömsunds kommun", format: "datedStromsundIndoor", url: "https://www.stromsund.se/bad" };
  const page = `<main><p>Gratis bad i alla simhallar!</p><h2>Öppettider allmänna badet i Hammerdal</h2>
    <p>(31 augusti–21 december 2026 och 11 januari–30 maj 2027) med reservation för ändringar</p>
    <p>Måndag<br>19.00–20.00 Familjebad</p><h2>Ordningsregler i simhallarna</h2>
    <ul><li>Max 30 personer får bada samtidigt.</li></ul><p>Barn under 12 år måste bada med en ansvarig vuxen.</p></main>`;
  const visit = html => parseRegistered(venue, html, html, "2026-12-03", "2026-12-03T10:00:00Z").sections[0].visit;
  assert.deepEqual(visit(page).notes, ["Gratis bad i alla simhallar!", "Max 30 personer får bada samtidigt.",
    "Barn under 12 år måste bada med en ansvarig vuxen."]);
  assert.deepEqual(visit(page.replace("Gratis bad i alla simhallar!", "Betalning i kassan").replace("30 personer", "25 personer")).notes,
    ["Max 25 personer får bada samtidigt.", "Barn under 12 år måste bada med en ansvarig vuxen."]);
  const bookings = `<main><h2 id="h-Gaddede">Gäddede</h2><p>Simhall</p><ul><li>Bokning: A</li></ul>
    <h2 id="h-Hammerdal">Hammerdal</h2><p>Sporthall</p><ul><li>Bokning: B</li></ul>
    <p>Grevåkerskolan</p><p>Simhall</p><ul><li>Bokning: Hammerdals IF, 0644-102 06</li></ul></main>`;
  assert.deepEqual(stromsundPoolBooking(bookings, "Hammerdal"), { title: "Bokning av simhallen: Hammerdals IF, 0644-102 06",
    url: "https://www.stromsund.se/1666.html#h-Hammerdal" });
  assert.equal(stromsundPoolBooking(bookings.replace("<p>Simhall</p><ul><li>Bokning: Hammerdals", "<p>Tennishall</p><ul><li>Bokning: Hammerdals"), "Hammerdal"), undefined);
});

test("municipal pool pages separate basin notices, venues and treatment water", () => {
  const section = name => ({ name });
  const listing = (name, lanes) => `<div class="sv-text-portlet"><h2>${name}</h2></div>
    <div class="sv-text-portlet"><p>En 25-meters bassäng med ${lanes} banor och en grundare bassäng för barn.</p></div>`;
  const botkyrka = "<main>" + listing("Fittjabadet", 4) + listing("Storvretsbadet", 7) + "</main>";
  assert.equal(botkyrkaPoolDetails(section("Fittjabadet"), botkyrka).pools[0].lanes, 4);
  assert.equal(botkyrkaPoolDetails(section("Storvretsbadet"), botkyrka).pools[0].lanes, 7);
  const outdoor = midgardsbadetOutdoorDetails(load(`<main><h2>Bassänger</h2><ul><li>en hoppbassäng om cirka 650 kvadratmeter</li>
    <li>en reningsbassäng om cirka 2 000 kvadratmeter</li></ul><p>Temperaturen i utomhusbassängerna är omkring 22-24 grader.</p></main>`));
  assert.deepEqual(outdoor.pools, [{ name: "Hoppbassäng", kind: "diving", temperatureRangeApproximate: [22, 24] }]);
  const towerAccess = "Hopptornet, svikten och klätterväggen är öppna när personal finns på plats, främst på lördagar och söndagar mellan klockan 11.00 - 16.00.";
  const source = `<main><h2>Rekreationsbassängen stängd även den 3/12</h2><time datetime="2026-12-02"></time>
    <h4>25-metersbassängen</h4><p>Temperaturen är cirka 27 grader.</p><p>${towerAccess}</p><div><h3>Bassängschema</h3>
    <a href="https://ekero.interbook.se/DisplayBookingList?c=new">Bokningar i multibassängen</a></div></main>`;
  const venue = { id: "ekero-badhus", name: "Ekerö", operator: "Ekerö", municipalityCode: "0125", url: "https://example.com/",
    format: "factsOnly", poolDetailsFormat: "ekero", requiredText: "Bassängschema" };
  const parsed = date => parseRegistered(venue, source, source, date, date + "T12:00:00Z").sections[0];
  const today = parsed("2026-12-03");
  assert.equal(today.schedules[0].url, "https://ekero.interbook.se/DisplayBookingList?c=new");
  assert.deepEqual(today.visit.notes, [towerAccess]);
  assert.equal(today.notices[0].to, "2026-12-03");
  assert.equal(today.closure, undefined);
  assert.deepEqual(parsed("2026-12-04").notices, []);
});

test("Huddingehallen refreshes the basin list separately from opening hours", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(v => v.id === "huddingehallen");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const opening = "<main><table><caption>Reception</caption><tr><th>Dag</th></tr>" +
    days.map(day => "<tr><td>" + day + "</td>" + "<td>08.00–16.00</td>".repeat(3) + "</tr>").join("") + "</table></main>";
  const guaranteed = "Två motionsbanor är alltid öppna för allmänheten under simhallens öppettider.";
  const extraCrawl = "När det finns plats kan vi även öppna banor för crawl.";
  const divingHours = "På lördagar och söndagar är svikten och hoppbassängen öppna under simhallens öppettider.";
  const divingNote = "Hoppbassängen har en enmeterssvikt. Svikt och hoppbassäng är öppna under simhallens öppettider på lördagar och söndagar.";
  const facts = '<main><h2>Våra bassänger</h2><ul><li><strong>25-metersbassäng:</strong> åtta banor, 27 grader. ' +
    guaranteed + " " + extraCrawl + "</li>" +
    '<li><strong>Hoppbassäng:</strong> 27 grader, 3,5 meter djup. Där finns en enmeterssvikt.</li><li><strong>Bubbelpool:</strong> 37 grader.</li></ul>' +
    '<h2>Hoppbassängen</h2><p>' + divingHours + '</p>' +
    '<h2>Bubbelpoolen</h2><p>Åldersgränsen för bubbelpoolen är 16 år.</p>' +
    '<h2>Andra anläggningar</h2><ul><li>Undervisningsbassäng: 29 grader.</li></ul></main>';
  const parse = (page, stamp, prior) => parseRegistered(venue, opening, page, "2026-12-03", stamp, undefined, prior).sections[0];
  const first = parse(facts, "2026-12-03T08:00:00Z");
  assert.deepEqual(first.pools, [{ name: "25-metersbassäng", kind: "lap", length: 25, lanes: 8, temperature: [27, 27] },
    { name: "Hoppbassäng", kind: "diving", temperature: [27, 27], depth: [3.5, 3.5] }, { name: "Bubbelpool", kind: "leisure", temperature: [37, 37] }]);
  assert.equal(first.amenities.hotTub.available, true);
  assert.equal(first.amenities.divingTower, undefined);
  assert.ok(first.visit.notes.some(note => /16 år/u.test(note)));
  assert.ok(first.visit.notes.includes(guaranteed + " " + extraCrawl));
  assert.ok(first.visit.notes.includes(divingNote));
  assert.deepEqual(first.schedules, []);
  const updated = parse(facts.replace("åtta banor, 27", "6 banor, 28").replace(" " + extraCrawl, ""),
    "2026-12-03T08:30:00Z", first);
  assert.equal(updated.pools[0].lanes, 6);
  assert.deepEqual(updated.pools[0].temperature, [28, 28]);
  assert.ok(updated.visit.notes.includes(guaranteed));
  const moved = parse(facts.replace(guaranteed, "").replace("37 grader.", "37 grader. " + guaranteed), "2026-12-03T08:40:00Z", first);
  assert.ok(!moved.visit.notes.some(note => note.includes(guaranteed)));
  const changedDivingHours = parse(facts.replace(divingHours, "Hoppbassängen är stängd på söndagar."), "2026-12-03T08:45:00Z", first);
  assert.ok(!changedDivingHours.visit.notes.includes(divingNote));
  const outage = parse(undefined, "2026-12-03T09:00:00Z", updated);
  assert.deepEqual(outage.pools, updated.pools);
  assert.ok(outage.visit.notes.includes(guaranteed));
  assert.deepEqual(outage.sources.facts, updated.sources.facts);
  assert.equal(outage.sources.hours.checkedAt, "2026-12-03T09:00:00Z");
});

test("Huddingehallen uses self-service admission and the published swim cutoff", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "huddingehallen");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const machine = "Du som inte har ett giltigt kort måste komma när reception är öppen eller lösa en engångsbiljett i vår självbetjäningsautomat i entrén.";
  const html = `<main><table><tr><th>Dag</th><th>Reception</th><th>Simhall</th><th>Gym</th></tr>
    ${weekdays.map((day, i) => `<tr><td>${day}</td>
      <td>${i < 4 ? "07.00–21.00" : "09.00–17.00"}</td><td>${i < 4 ? "06.30–21.30" : "09.00–16.00"}</td><td>07.00–21.30</td></tr>`).join("")}</table>
    <ul><li>Sista insläpp till simhallen och gymmet är 30 minuter innan stängning.</li><li>${machine}</li></ul>
    <table><tr><th>Datum</th><th>Namn</th><th>Reception</th><th>Simhall</th><th>Gym</th></tr>
      <tr><td>23 december</td><td>Dagen före julafton</td><td>* - 15.30</td><td>* - 16.00</td><td>* - 16.00</td></tr>
      <tr><td>24 december</td><td>Julafton</td><td>Stängt</td><td>Stängt</td><td>Stängt</td></tr></table></main>`;
  const parse = html => parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T10:00Z").sections[0];
  const section = parse(html);
  const [entry, swim] = section.hours;
  assert.equal(entry.label, "Insläpp");
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-03"), [{ start: 390, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-04"), [{ start: 540, end: 960 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-04"), [{ start: 540, end: 930 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-23"), [{ start: 390, end: 930 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-24"), []);
  const staffed = parse(html.replace(machine, ""));
  assert.equal(staffed.hours[0].label, "Reception");
  assert.deepEqual(publicHoursFor(staffed, staffed.hours[1], "2026-12-03"), [{ start: 420, end: 1260 }]);
});

test("Sports Club Vallentuna links the pool schedule published by the operator", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "sports-club-vallentuna");
  const row = cells => `<section class="elementor-top-section"><div class="elementor-container">
    ${cells.map(cell => `<div class="elementor-column">${cell}</div>`).join("")}</div></section>`;
  const regular = row(["", "må-to", "fre", "lör", "sön"]) + row(["Simhall Badgäst", "07.00–20.00", "07.00–19.00", "08.00–17.00", "08.00–17.00"]);
  const parse = url => parseRegistered(venue, `<main>${regular}</main><footer><a href="${url}">Schema simhall</a></footer>`,
    undefined, "2026-12-03", "2026-12-03T10:00Z").sections[0];
  const schedule = "https://sportsclubvallentuna.se/wp-content/uploads/2026/09/Simhallsschema-HT26_Sida_1-2.jpg";
  assert.deepEqual(parse(schedule).visit.links.at(-1), { title: "Schema för motionssim och Plask & Lek", url: schedule });
  assert.equal(parse(schedule.replace("sportsclubvallentuna.se", "other.example")).visit.links.length, venue.visit.links.length);
});

test("Stockholm County named children's pools have their own closing times", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const parse = (id, opening) => parseRegistered(registry.find(venue => venue.id === id),
    `<main>${opening}</main>`, undefined, "2026-12-03", "2026-12-03T12:00:00Z").sections[0];
  const poolHours = (section, name) => section.hours.find(group => group.poolName === name);
  const ekero = parse("ekero-badhus", `<h3>Våra ordinarie öppettider är:</h3>
    <p>Måndag–fredag: 06.00–20.00</p><p>Lördag–söndag: 09.00–17.00</p>
    <p>OBS! Rekreationen, barnland, multi- och undervisningsbassängen stänger 19:30 på vardagar.</p>`);
  assert.deepEqual(poolHours(ekero, "Barnbassängen").week[0], [{ start: 360, end: 1170 }]);
  assert.deepEqual(poolHours(ekero, "Barnbassängen").week[5], [{ start: 540, end: 1020 }]);
  assert.equal(ekero.hours[0].week[0][0].end, 1200);

  const week = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const huddinge = parse("huddingehallen", `<table><tr><th>Dag</th><th>Reception</th><th>Simhall</th><th>Gym</th></tr>
    ${week.map(day => `<tr><td>${day}</td><td>07.00–21.00</td><td>06.30–21.30</td><td>06.15–21.30</td></tr>`).join("")}</table>
    <ul><li>Torsdag: Sista insläppet för barn under 16 år är klockan 17.00. Efter 17.30 får inga barn vistas i simhallen.</li>
    <li>Djungellandet har samma öppettider som simhallen med undantag torsdagar jämna veckor då djungellandet är stängt hela dagen.</li></ul>`);
  const jungleland = poolHours(huddinge, "Djungellandet");
  assert.deepEqual(hoursFor(huddinge, jungleland, "2026-12-03"), [{ start: 390, end: 1050 }]);
  assert.deepEqual(hoursFor(huddinge, jungleland, "2026-12-10"), []);
  assert.deepEqual(hoursFor(huddinge, jungleland, "2026-12-31"), [{ start: 390, end: 1050 }]);
  assert.deepEqual(hoursFor(huddinge, jungleland, "2027-01-07"), [{ start: 390, end: 1050 }]);
  assert.deepEqual(hoursFor(huddinge, jungleland, "2027-01-14"), []);
  const huddingeSwim = huddinge.hours.find(group => group.label === "Simhall");
  const huddingeEntry = huddinge.hours.find(group => group.kind === "entry");
  assert.deepEqual(huddingeSwim.week[3], [{ start: 390, end: 1050 },
    { start: 1050, end: 1290, restricted: true, note: "Motionssim från 16 år" }]);
  assert.deepEqual(huddingeEntry.week[3], [{ start: 420, end: 1020 },
    { start: 1020, end: 1260, restricted: true, note: "Insläpp från 16 år" }]);
  assert.deepEqual(publicHoursFor(huddinge, huddingeSwim, "2026-12-03").filter(window => !window.restricted),
    [{ start: 420, end: 1020 }]);

  const sigtuna = parse("sigtuna-fritidscenter", `<table><tr><th>Dag</th><th>Tid</th></tr>
    <tr><td>Måndag till fredag*</td><td>06.30–08.00<br>14.00–21.30</td></tr>
    <tr><td>Lördag och söndag</td><td>10.00–18.00</td></tr></table>
    <p>* Endast för vuxna över 16 år på tisdagar och torsdagar från klockan 18.30.</p>
    <h2>Öppettider Jullov 2026</h2>
    <table><tr><th>Dag</th><th>Tid</th></tr><tr><td>Tisdag 22 december</td><td>11.00–20.00*</td></tr>
    <tr><td>Torsdag 24 december</td><td>Stängt</td></tr>
    <tr><td>Tisdag 29 december</td><td>11.00–20.00</td></tr></table>`);
  assert.deepEqual(poolHours(sigtuna, "Barnbassäng").week[1], [{ start: 390, end: 480 }, { start: 840, end: 1110 }]);
  assert.equal(poolHours(sigtuna, "Barnbassäng").week[2][1].end, 1290);
  assert.deepEqual(sigtuna.exceptions.filter(override => override.label === "Barnbassäng").map(override => override.intervals),
    [[{ start: 660, end: 1110 }], [], [{ start: 660, end: 1200 }]]);
});

test("Norrtälje measurements belong to the named basin and exclude attractions", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "norrtalje-badhus");
  const source = `<main><h1>Fakta om Norrtälje badhus</h1>
    <h2>Stora bassängen</h2><p>Bassängen är för motionssim och bad och är 25 x 20,5 meter och har åtta simbanor.</p>
    <h2>Hopplagunen</h2><p>Här finns ett hopptorn och en vattenrutschbana.</p>
    <h2>Vattenrutschbanan</h2><p>Banan är 95 meter lång.</p>
    <h2>Torrbastu</h2><p>Bastun håller 80 grader.</p>
    <h2>Varmpool</h2><p>Varmpoolen i relaxavdelningen är öppen för dig över 19 år, måndag–fredag.</p>
    <h2>Undervisningsbassäng</h2><p>Bassängen är 10 x 6 meter. Kontakta badhuset för mer information om när bassängen är ledig.</p></main>`;
  const details = norrtaljePoolDetails(venue, source);
  assert.deepEqual(details.pools, [{ ...venue.pools[0], lanes: 8, width: 20.5 },
    { name: "Hopplagunen", kind: "diving" },
    { name: "Varmpool", kind: "leisure" },
    { ...venue.pools[1], length: 10, width: 6 }]);
  const current = source.replace("och har åtta simbanor.", "och har åtta simbanor. Vattnet håller 29 grader.");
  assert.deepEqual(norrtaljePoolDetails(venue, current).pools[0],
    { name: "Stora bassängen", kind: "lap", length: 25, lanes: 8, width: 20.5, temperature: [29, 29] });
  assert.deepEqual(details.amenities, ["sauna"]);
  assert.deepEqual(details.notes, ["Kontakta badhuset för besked om när undervisningsbassängen är ledig."]);
  const privateChanging = "På badet finns ett bokningsbart enskilt omklädningsrum med plats för cirka 3 personer. " +
    "I omklädningsrummet finns tillgång till egen dusch och toalett.";
  const withChanging = norrtaljePoolDetails(venue, source.replace("</main>", "<p>" + privateChanging + "</p></main>"));
  assert.equal(withChanging.notes[0], "Ett enskilt omklädningsrum för cirka tre personer med egen dusch och toalett kan bokas hos badhuset.");
  assert.deepEqual(withChanging.pools, details.pools);
  const rimbo = { id: "rimbo-badhus", name: "Rimbo badhus" };
  const source2 = `<main><h1>Fakta om Rimbo badhus</h1><h2>Bassänger</h2><p>En stor bassäng med 25–metersbanor.</p>
    <p>En liten undervisningsbassäng med en temperatur runt cirka 32–34 grader.</p></main>`;
  const landing = `<main><p class="ingress">Här finns en 25-metersbassäng med fyra banor. Vattnet håller 27 grader.</p></main>`;
  assert.deepEqual(norrtaljePoolDetails(rimbo, source2, landing).pools.map(p => p.temperature), [[27, 27], [32, 34]]);
  assert.equal(norrtaljePoolDetails(rimbo, source2).pools[0].temperature, undefined);
  assert.throws(() => norrtaljePoolDetails(rimbo, source), /facility heading/u);
});

test("facility schedules and pool measurements follow the current operator page", () => {
  const site = "https://example.com/swim/";
  const club = (file, temp) => load(`<p>Stora bassängen: 6 banor – 25×12,5 meter – 120-180cm djup – ${temp}°C<br>
    Bubbelpoolen: För max 9 personer – 35-36°C</p><a href="${file}">Schema simhall</a>
    <a href="${file}">Schema simhall</a><a href="/gym">Schema gym</a><a href="https://elsewhere.test/">Schema simhall</a>`);
  const first = vallentunaPoolDetails(club("/autumn.jpg", 27), site);
  const next = vallentunaPoolDetails(club("/spring.pdf", 28), site);
  assert.deepEqual(first.pools[0], { name: "Stora bassängen", kind: "lap", length: 25, lanes: 6, temperature: [27, 27] });
  assert.deepEqual(next.pools[0].temperature, [28, 28]);
  assert.deepEqual(next.pools[1].temperature, [35, 36]);
  assert.deepEqual(next.schedules.map(s => s.url), ["https://example.com/spring.pdf"]);
  const venue = { id: "club", name: "Club", municipalityCode: "0115", operator: "Club", format: "factsOnly",
    poolDetailsFormat: "vallentuna", url: site, requiredText: "Stora bassängen" };
  const imported = parseRegistered(venue, club("/spring.pdf", 28).html(), "<main>Kontakt</main>", "2026-12-03", "2026-12-03T10:00:00Z").sections[0];
  assert.deepEqual(imported.schedules, next.schedules);
  assert.deepEqual(imported.hours, []);
  assert.equal(imported.sources.hours.checkedAt, "");
  const municipal = load(`<h2>Besöksregler</h2><p>Simma minst 25 meter</p>
    <div class="sol-collapsible"><h2><button>Våra bassänger</button></h2><div class="sv-decoration-content">
    <p>Vi har en 16,6 meters simbassäng och en härlig bubbelpool och en barnbassäng.</p>
    <p><strong>Varmvattenbassängen</strong>, en 34 grader varm bassäng. Dom allmänna tiderna är bara för dig med speciella behov.</p>
    <p><a href="/schema">Här hittar du schemat för varmvattenbassängen</a></p></div></div>`);
  const details = skellefteaPoolDetails(municipal, site);
  assert.deepEqual(details.pools.map(p => p.length), [16.6, undefined, undefined, undefined]);
  assert.match(details.pools[3].name, /särskilda behov/u);
  assert.deepEqual(details.pools[3].temperature, [34, 34]);
  assert.equal(details.schedules[0].url, "https://example.com/schema");
  assert.equal(details.pools[3].restricted, true);
});

test("Ersbodabadet imports public Valei sessions separately from baby swimming", () => {
  const venue = {
    id: "ersbodabadet", name: "Ersbodabadet", operator: "Umeå Simsällskap", municipalityCode: "2480",
    format: "ersbodabadet", url: "https://example.com/facility", hoursUrl: "https://ersbodabadet.valei.com/",
  };
  const schedule = `<p>Öppettider</p>
    <p>Torsdag motionssim 7:40-8:10,8:10-8:40 132 cm djupt</p>
    <p>Torsdag babybad 120 cm djupt 11:15-12:45</p>
    <p>Fredagar motionssim 10:15-11:00 132 cm djupt</p>
    <p>Fredagar allmänbad 14:45-16:30 90 cm djupt</p>
    <p>Söndagar allmänbad 10:15-12 och 12-15 90 cm djupt</p>
    <p>Övriga dagar och tider så har vi babysim/minisim/simskola/kalas/uthyrningar mm.</p>`;
  const page = `<main><h1>Badet stängt idag söndag den 15/11 pga låga klorvärden.</h1>${schedule}${schedule}</main>`;
  const now = new Date("2026-12-03T07:00:00Z");
  const parse = html => parseRegistered(venue, html, undefined, "2026-12-03", now.toISOString());
  const pool = parse(page);
  const [section] = pool.sections;
  assert.equal(section.sources.hours.url, venue.hoursUrl);
  assert.equal(section.sources.hours.checkedAt, now.toISOString());
  assert.deepEqual(section.hours.map(group => group.label), ["Motionssim", "Allmänbad", "Babybad"]);
  assert.deepEqual(section.hours[0].week[3], [{ start: 460, end: 490 }, { start: 490, end: 520 }]);
  assert.deepEqual(section.hours[1].week[6], [{ start: 615, end: 720 }, { start: 720, end: 900 }]);
  assert.deepEqual(section.hours[2].week[3], [{ start: 675, end: 765, restricted: true }]);
  assert.deepEqual(section.exceptions, []);
  assert.equal(availability(pool, now, true).kind, "open");
  assert.equal(availability(pool, now, true, [section], { date: "2026-12-03", minute: 700 }).kind, "opens");
  const closed = parse(`<h1>Badet stängt idag torsdag den 3/12.</h1>${schedule}`);
  assert.equal(availability(closed, now, true).kind, "opens");
  assert.throws(() => parse("<h1>Just a moment...</h1>"), /Missing Ersbodabadet weekly schedule/u);
});

test("Fyrishov confirms closure only from the aquatic timetable header", async () => {
  const registered = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registered.find(entry => entry.id === "fyrishov");
  const now = new Date("2026-12-03T13:00:00Z");
  const parse = (status, previous) => parseRegistered(venue, `<main>
    <p>Tidigare meddelande: Hela badet är stängt tills vidare.</p>
    <table class="tablepress tablepress-id-92"><thead><tr class="row-1">
      <th class="column-1">Öppettider</th><th class="column-2"><strong>${status}</strong></th></tr></thead>
      <tbody><tr><td colspan="2"><strong>Stugby och camping reception</strong></td></tr>
      <tr><td>1 oktober–28 april</td><td>9.00–17.00</td></tr>
      <tr><td colspan="2"><strong>Sporthallar</strong></td></tr>
      <tr><td>Måndag–fredag</td><td>6.30–21.30</td></tr></tbody></table>
    </main>`, undefined, "2026-12-03", now.toISOString(), undefined, previous);

  for (const header of ["Hela badet är stängt", "Hela badet är stängt tills vidare"]) {
    const closed = parse(header);
    const section = closed.sections[0];
    assert.equal(section.closure.url, venue.hoursUrl);
    assert.equal(section.sources.hours.checkedAt, now.toISOString());
    assert.deepEqual(section.hours, []);
    assert.equal(availability(closed, now, true).kind, "closed");

    const reopened = parse("Ordinarie öppettider", section);
    assert.equal(reopened.sections[0].closure, undefined);
    assert.deepEqual(reopened.sections[0].hours, []);
    assert.equal(availability(reopened, now, true).kind, "unconfirmed");
  }
});

test("Oskarshamn exposes the maintenance closure dates alongside the swimming timetables", () => {
  const url = "https://example.com/simhall/oppettider/";
  const venue = { id: "arena-oskarshamn-simhall", name: "Arena Oskarshamn simhall", municipalityCode: "0882", format: "oskarshamnSwim", url };
  const table = caption => `<table><caption>${caption}</caption><tr><th>Dag</th><th>Tid</th></tr>
    <tr><td>Måndag–söndag</td><td>09.00–15.00</td></tr></table>`;
  const opening = `<main>${table("Ordinarie öppettider")}${table("Öppettider äventyrsdelen")}
    <table><tr><th>Veckodag</th><th>Datum</th><th>Öppettider</th><th>Anledning</th></tr>
      <tr><td>&nbsp;</td><td>30 nov-11 dec</td><td>Stängt</td><td>Underhållsarbeten</td></tr>
      <tr><td>Torsdag</td><td>24 december</td><td>07.00–11.00</td><td>Julafton</td></tr>
    </table>
    <p>Receptionen stänger 30 minuter innan simhallen stänger.</p>
    <p>Under skollov och studiedagar som infaller måndag–torsdag öppnar äventyrsbadet klockan 10.00.</p></main>`;
  const now = new Date("2026-12-03T13:00:00Z");
  const pool = parseRegistered(venue, opening, undefined, "2026-12-03", now.toISOString());
  const [section] = pool.sections;
  assert.deepEqual(section.notices, [{ from: "2026-11-30", to: "2026-12-11", url,
    text: "Simhallen är stängd för underhållsarbeten 30 nov–11 dec." }]);
  const [notice] = section.notices;
  assert.equal(visitDisruption(section, notice, "2026-12-03"), true);
  assert.equal(visitDisruption(section, notice, "2026-12-12"), false);
  for (const group of section.hours) {
    assert.deepEqual(hoursFor(section, group, "2026-11-30"), []);
    assert.deepEqual(hoursFor(section, group, "2026-12-11"), []);
    assert.ok(hoursFor(section, group, "2026-12-12").length);
  }
  assert.equal(availability(pool, now, true).kind, "closed");
});

test("Landbadet can confirm its published off-season without the separate regular-hours page", () => {
  const venue = { id: "landbadet", name: "Landbadet", municipalityCode: "1485", operator: "Uddevalla Sim",
    format: "datedLandbadet", url: "https://example.com/landbadet", environment: "outdoor" };
  const page = "<main><p>Vi öppnar för säsongen 2026 den 5 juni 15:00 och håller sedan öppet tom 30 augusti.</p></main>";
  const checkedAt = "2026-12-03T08:00:00Z";
  const [closed] = parseRegistered(venue, page, undefined, "2026-12-03", checkedAt).sections;
  assert.equal(closed.closure.from, "2026-08-31");
  assert.equal(closed.closure.to, "2026-12-31");
  assert.equal(closed.sources.hours.checkedAt, checkedAt);
  assert.deepEqual(closed.hours, []);
  assert.throws(() => parseRegistered(venue, page, undefined, "2026-06-07", checkedAt), /Incomplete Landbadet/u);
  assert.throws(() => parseRegistered(venue, page, undefined, "2027-01-03", checkedAt), /Incomplete Landbadet/u);
});

test("Skara Sommarland's park-closed calendar applies only to the displayed date", async () => {
  const registered = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registered.find(entry => entry.id === "skara-sommarland-vattenpark");
  const page = '<main><p data-contentful-label-id="parkClosedHeading">Tyvärr är parken stängd 3 december 😕</p></main>';
  const facts = `<link rel="canonical" href="${venue.factsUrl}"><main><h1>Attraktioner</h1>
    <a href="/attraktioner/vagpoolen">Vågpoolen</a><a href="/attraktioner/ovre-sagopool">Övre Sagopool</a>
    <a href="/attraktioner/mellan-sagopool">Mellan Sagopool</a><a href="/attraktioner/nedre-sagopool">Nedre Sagopool</a></main>`;
  const stamp = "2026-12-03T08:30:00Z";
  const [closed] = parseRegistered(venue, page, facts, "2026-12-03", stamp).sections;
  assert.deepEqual(closed.closure, { from: "2026-12-03", to: "2026-12-03", text: "Stängt", url: venue.hoursUrl });
  assert.equal(availability({ ...venue, sections: [closed] }, new Date(stamp), true).kind, "closed");
  assert.deepEqual(closed.pools.map(pool => pool.name), ["Vågpoolen", "Övre Sagopool", "Mellan Sagopool"]);
  assert.deepEqual(closed.sources.facts, { url: venue.factsUrl, checkedAt: stamp });

  const [unconfirmed] = parseRegistered(venue, page, undefined, "2026-12-04", "2026-12-04T08:30:00Z").sections;
  assert.equal(unconfirmed.closure, undefined);
  assert.equal(unconfirmed.sources.hours.checkedAt, "");
});

test("visitor amenities require evidence in the venue content or a related official page", async () => {
  const directory = load("<main><h1>Bad</h1><p>Vi har ett gym.</p><div><h3>Dalbybadet</h3></div><p>En simbassäng.</p>" +
    "<div><h3>Källbybadet</h3></div><p>En hoppbassäng med hopptorn.</p></main>");
  assert.deepEqual(visitorAmenities(facilityPageText(directory, "Dalbybadet")), {});
  assert.deepEqual(visitorAmenities(facilityPageText(directory, "Källbybadet")), { divingTower: { available: true } });
  assert.deepEqual(publishedFacilityOffers(facilityPageText(directory, "Dalbybadet")), {});
  assert.deepEqual(publishedFacilityOffers(["Som gäst har du tillgång till vårt välutrustade gym."]), { gym: { available: true } });
  assert.deepEqual(publishedFacilityOffers(["Här kan du simma i vår bassäng, delta i vattengympa och gruppträning eller träna i gymmet."]), { classes: { available: true } });
  assert.deepEqual(publishedFacilityOffers(["Här kan du inte delta i vattengympa och gruppträning."]), {});
  assert.deepEqual(publishedFacilityOffers(["Vi erbjuder vattengympa på Korsavads simhall genom den digitala träningslösningen Hydrohex."]), {});
  for (const evidence of ["Entré och entréhall för rullstolsburen", "Anläggningen är väl anpassad för personer med rörelse- och hörselnedsättning."]) {
    assert.deepEqual(visitorAmenities([evidence]).accessible, { available: true });
  }
  assert.equal(visitorAmenities(["Anläggningen är inte anpassad för personer med rörelsenedsättning.", "Tillgänglighet i lokalerna"]).accessible, undefined);
  const homepage = `<main><nav><h2>Café</h2></nav><p>Här finns ingen cafeteria.</p>
    <a href="/webb/tillganglighetsdeklaration/">Tillgänglighetsdeklaration</a>
    <a href="https://elsewhere.example/cafe/">Café</a></main>`;
  assert.deepEqual(visitorAmenities(visitorInfoLines(load(homepage))), {});

  const section = { amenities: {} };
  const url = "https://www.medley.se/centralbadet/tillganglighetsinformation/";
  await addLinkedVisitorAmenities(section, homepage, "https://www.medley.se/centralbadet/", undefined,
    async target => {
      assert.equal(target, url);
      return "<main><p>Här finns en bassänglift.</p><p>Café Jacky's erbjuder mat och fika.</p></main>";
    }, (_name, run) => run(), { officialLinks: [{ title: "Tillgänglighetsinformation", url }] });
  assert.deepEqual(section.amenities, { accessible: { available: true }, cafe: { available: true } });
  assert.equal(section.visit.links[0].url, url);
});

test("registered municipal amenities stay within the named pool on a shared page", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "arabadet-lima");
  const { url } = venue.amenitiesPages.find(page => page.heading === "Äråbadet");
  const firstCheck = "2026-12-04T10:00:00Z";
  const secondCheck = "2026-12-04T10:30:00Z";
  const render = (heading, term) => `<main><h1>Badplatser</h1><p>Äråbadet i Limedsforsen Öppet: Alla dagar 10:00–16:00</p>
    <h2>${heading}</h2><p>${term}</p>
    <h2>Grannbadet</h2><p>Finns också lekplats, volleybollplan och kiosk.</p></main>`;
  const run = (page, checkedAt, previous) => importRegistered(async () => page, async (label, read) => {
    if (![venue.name, url].includes(label)) return;
    try { return await read(); } catch (error) {
      if (!error.message.startsWith("Missing content under reviewed amenity heading:")) throw error;
      return undefined;
    }
  }, previous, checkedAt, "2026-12-04");
  const [unrelated] = await run(render("Äråbadet", "Utomhusbassäng."), firstCheck);
  assert.equal(unrelated.sections[0].amenities.cafe, undefined);
  const [confirmed] = await run(render("Äråbadet", "Finns också lekplats, volleybollplan och kiosk."), firstCheck);
  const [retained] = await run(render("Detaljer uppdateras", "Utomhusbassäng."), secondCheck, { facilities: [confirmed] });
  assert.deepEqual(retained.sections[0].amenities.cafe, { available: true, source: { url, checkedAt: firstCheck } });
});

test("shared municipal menus do not add another pool's relaxation area", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const malmo = "https://malmo.se/Uppleva-och-gora/Bada-och-simma/";
  const falkoping = "https://www.falkoping.se/odenbadet";
  const hylliebadetRelax = malmo + "Hylliebadet/Relaxavdelningen.html";
  const odenbadetRelax = falkoping + "/relaxavdelningen";
  const discover = async (venue, target) => {
    const ignoredLinks = registry.find(entry => entry.url === venue).ignoredAmenityLinks;
    const section = { amenities: {} };
    const requested = [];
    const html = `<main><nav><a href="${target}">Relaxavdelningen</a></nav></main>`;
    await addLinkedVisitorAmenities(section, html, venue, undefined, async url => {
      requested.push(url);
      return "<main><p>Här finns en relaxavdelning.</p></main>";
    }, (_name, run) => run(), { ignoredLinks });
    return { section, requested };
  };
  for (const [venue, target] of [
    [malmo + "Simhallsbadet.html", hylliebadetRelax],
    [falkoping + "/flobybadet", odenbadetRelax],
    [falkoping + "/stenstorpsbadet", odenbadetRelax],
  ]) {
    assert.deepEqual(await discover(venue, target), { section: { amenities: {} }, requested: [] });
  }
  for (const [venue, target] of [[malmo + "Hylliebadet.html", hylliebadetRelax], [falkoping, odenbadetRelax]]) {
    const { section, requested } = await discover(venue, target);
    assert.deepEqual(requested, [target]);
    assert.deepEqual(section.amenities.relaxArea, { available: true });
    assert.equal(section.visit.links[0].url, target);
  }
});

test("reviewed offer pages can explicitly rule out café or baby swimming", () => {
  const cafe = "Det finns inget kafé på Hammarbadet, men du kan äta matsäck i foajén.";
  const babysim = "Tyvärr har vi inte möjlighet att erbjuda babysimskola i dagsläget.";
  assert.deepEqual(reviewedAmenityOffers([cafe], "Hammarbadet"), { cafe: { available: false } });
  assert.deepEqual(reviewedAmenityOffers([cafe], "Lundbybadet"), {});
  assert.deepEqual(reviewedAmenityOffers([babysim], "Spångbergshallen Bad"), { babysim: { available: false } });
  assert.deepEqual(reviewedAmenityOffers(["Vad är babysimskola?"], "Spångbergshallen Bad"), {});
  assert.deepEqual(reviewedAmenityOffers(["Här finns ett café."], "Hammarbadet"), { cafe: { available: true } });
  assert.deepEqual(reviewedAmenityOffers(["Här finns en bubbelpool.", "Bubbelpoolen är avstängd tillsvidare."], "Vanningen"), { hotTub: { available: false } });
  assert.deepEqual(reviewedAmenityOffers(["Vi har också en barnpool, bastu och ett café."], "Ekerö badhus"), { sauna: { available: true } });
  assert.deepEqual(reviewedAmenityOffers(["På grund av storstädning öppnar dusch och bastu klockan 08.30."], "Huddingehallen"), { sauna: { available: true } });
  assert.deepEqual(reviewedAmenityOffers(["Det finns ett trevligt café med enklare förtäring."], "Herrljunga Sportcenter"), { cafe: { available: true } });
});

test("Hylliebadet verifies the temporary course length and amenities in their named pools", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "hylliebadet");
  const hotTub = venue.amenitiesPages.find(page => page.keys.includes("hotTub"));
  const tower = venue.amenitiesPages.find(page => page.keys.includes("divingTower"));
  const hours = `<main><h2>Ordinarie öppettider</h2><p>Måndag–söndag: 09.00–20.00</p>
    <h2>Avvikande öppettider</h2><p>Stängt: Julafton.</p>
    <p>45 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>`;
  const poolText = "I familjebadet Bubblan finns det massor att göra för alla åldrar. Det finns även en varmpool med bubblor.";
  const towerText = "I bassängen Simmet finns även ett tre meter högt hopptorn och svikt.";
  const divided = "50-metersbassäng (tillfälligt omställd till två 25-metersbassänger).";
  const page = (description, menu) => `<main><nav><p>${menu}</p></nav><div class="pagecontent"><p>${description}</p></div></main>`;
  const checkedAt = "2026-12-03T08:30:00Z";
  const review = async (published, previous) => importRegistered(async url => {
    if (url === venue.url) return "<main><h1>Hylliebadet</h1></main>";
    if (url === venue.hoursUrl) return hours;
    if (url === hotTub.url) return page(published ? poolText : poolText.replace(" med bubblor", ""), poolText);
    if (url === tower.url) return page(published ? towerText : "I bassängen Simmet ordnar vi vattenaktiviteter.", towerText);
    if (url === venue.supplementalPoolsUrl) return '<main><div class="sv-text-portlet"><h3>Simbassängen Simmet</h3></div>' +
      '<div class="sv-image-portlet"></div><div class="sv-text-portlet"><ul><li>' +
      (published ? divided : "50-metersbassäng.") + '</li></ul></div><div class="sv-text-portlet"><h3>Annat bad</h3>' +
      "<ul><li>" + divided + "</li></ul></div></main>";
    throw new Error("Unrelated Malmö fixture URL");
  }, async (label, read) => {
    if (label !== venue.name && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, checkedAt, "2026-12-03");
  const facilities = await review(true);
  const [section] = facilities[0].sections;
  const { lanesSource } = venue.reviewedLapPoolLaneCounts.Simmet;
  assert.deepEqual(section.pools.filter(pool => pool.kind === "lap"),
    [{ name: "Simmet", kind: "lap", length: 50, swimLength: 25, lanes: 8, lanesSource }]);
  assert.equal(section.schedules.length, 0);
  const findLength = (length, catalogue = facilities) => findFacilities(catalogue, { ...initialFilters(), length },
    "name", undefined, new Date(checkedAt), true).length;
  assert.equal(findLength(25), 1);
  assert.equal(findLength(50), 0);
  assert.deepEqual(section.amenities.hotTub, { available: true, source: { url: hotTub.url, checkedAt } });
  assert.deepEqual(section.amenities.divingTower, { available: true, source: { url: tower.url, checkedAt } });
  const [refreshed] = await review(false, { facilities });
  assert.deepEqual(refreshed.sections[0].amenities.hotTub, { available: null });
  assert.equal(refreshed.sections[0].amenities.divingTower, undefined);
  assert.equal(refreshed.sections[0].pools[0].swimLength, undefined);
  assert.equal(refreshed.sections[0].pools[0].lanes, 8);
  assert.equal(findLength(50, [refreshed]), 1);
});

test("Oxievångsbadet imports two public lanes only during dated school swimming", async () => {
  const { default: registry } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = registry.find(entry => entry.id === "oxievangsbadet");
  const hours = '<main><h2>Ordinarie öppettider</h2><p>Måndag–söndag: 09.00–20.00</p>' +
    "<p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.</p>" +
    "<h2>Avvikande öppettider</h2><p>Stängt: Julafton, Midsommarafton, Midsommardagen.</p>" +
    "<h3>Begränsade öppettider</h3><ul><li>Nationaldagen: 10.00–15.00</li></ul>" +
    "<p>Hela anläggningen håller stängt under perioden 1 juli–1 augusti för årligt underhåll av badet.</p>" +
    "<p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>";
  const allocation = "Då används två av bassängens fyra banor för undervisning, medan de två övriga banorna är öppna för motionssim.";
  const published = '<main><div class="pagecontent"><p>' + allocation + "</p>" +
    '<div class="sv-text-portlet"><h3>Kommande tider för skolsim</h3><h4>2026</h4>' +
    "<ul><li>Måndag 26 oktober kl. 08.30–11.00</li><li>Torsdag 24 december kl. 09.00–11.35</li></ul>" +
    "<h4>2027</h4><ul><li>Måndag 22 februari kl. 08.30–11.00</li><li>Tisdag 23 februari kl. 10.00–12.00</li>" +
    "<li>Tisdag 1 juni kl. 10.00–11.00</li><li>Onsdag 1 september kl. 08.30–11.00</li></ul>" +
    '</div><div class="sv-text-portlet"><h4>2027</h4><ul><li>Onsdag 24 februari kl. 09.05–11.35</li></ul></div></div></main>';
  const checkedAt = "2026-12-03T08:30:00Z";
  const collect = (school, previous, stamp = checkedAt, day = "2026-12-03", edition = hours) => importRegistered(async url => {
    if (url === venue.url) return "<main><p>Under vissa tider används två av fyra banor i stora bassängen för skolsim.</p></main>";
    if (url === venue.hoursUrl) return edition;
    if (url === venue.supplementalPoolsUrl && school) return school;
    throw new Error("Unrelated or unavailable fixture URL");
  }, async (label, read) => {
    if (label !== venue.name && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, stamp, day);
  const facilities = await collect(published);
  const [section] = facilities[0].sections;
  assert.equal(section.pools[0].lanes, 4);
  for (const kind of ["swim", "entry"]) {
    const regular = section.hours.find(group => group.kind === kind);
    for (const date of ["2027-05-31", "2027-06-06", "2027-09-01"]) assert.ok(hoursFor(section, regular, date)?.length, date);
    for (const date of ["2027-06-01", "2027-08-02", "2027-08-31"]) assert.equal(hoursFor(section, regular, date), null, date);
    for (const date of ["2027-06-25", "2027-07-01", "2027-08-01"]) assert.deepEqual(hoursFor(section, regular, date), [], date);
  }
  assert.deepEqual(section.schedules.map(({ length, windows }) => [length, windows]), [[25, [
    { date: "2027-02-22", start: 540, end: 660, publicLanes: 2, activities: ["Skolsim"] },
    { date: "2027-02-23", start: 600, end: 720, publicLanes: 2, activities: ["Skolsim"] },
    { date: "2027-09-01", start: 540, end: 660, publicLanes: 2, activities: ["Skolsim"] },
  ]]]);
  const [outage] = await collect(undefined, { facilities }, "2027-02-23T09:00:00Z", "2027-02-23");
  assert.equal(outage.sections[0].schedules[0].checkedAt, checkedAt);
  assert.deepEqual(outage.sections[0].schedules[0].windows.map(window => window.date), ["2027-02-23", "2027-09-01"]);
  const [unrecognised] = await collect(published, { facilities }, "2026-12-04T08:30:00Z", "2026-12-04",
    hours.replace("Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.", "Se sommarens öppettider."));
  assert.deepEqual(unrecognised.sections[0].sources.hours, section.sources.hours);
  assert.equal(hoursFor(unrecognised.sections[0], unrecognised.sections[0].hours[0], "2027-06-01"), null);
  const [changed] = await collect(published.replace(allocation, ""), { facilities });
  assert.deepEqual(changed.sections[0].schedules, []);
});

test("Malmö youth membership notes are venue-specific and apply only without an adult", async () => {
  const { default: registry } = await import("../data/registered-venues.json", { with: { type: "json" } });
  for (const [id, name, sibling] of [["hylliebadet", "Hylliebadet", "Oxievångsbadet"], ["oxievangsbadet", "Oxievångsbadet", "Hylliebadet"]]) {
    const venue = registry.find(entry => entry.id === id);
    const rule = venue.visitPages.find(page => page.url.includes("Medlemskap-for-unga"));
    const opening = id === "oxievangsbadet" ? "Från 7 oktober 2026 måste du som är 12–17 år" : "Du som är 12–17 år måste";
    const source = bath => `<main><p>${opening} vara registrerad medlem för att bada på ${bath} utan vuxet sällskap. Du måste också vara simkunnig.</p></main>`;
    const collect = (html, previous) => importRegistered(async url => {
      if (url === venue.url || url === venue.hoursUrl) return `<main><h1>${name}</h1><h2>Ordinarie öppettider</h2>` +
        "<p>Måndag–söndag: 09.00–20.00</p><p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.</p>" +
        "<h2>Avvikande öppettider</h2><p>Stängt: Julafton.</p>" +
        "<p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>";
      if (url === rule.url && html) return html;
      throw new Error("Unavailable fixture URL");
    }, async (label, read) => {
      if (label !== venue.name && !URL.canParse(label)) return;
      try { return await read(); } catch { return undefined; }
    }, previous, "2026-12-16T13:00:00Z", "2026-12-16");
    const note = rule.rules[0].text;
    const facilities = await collect(source(name));
    assert.ok(facilities[0].sections[0].visit.notes.includes(note));
    assert.ok(facilities[0].sections[0].visit.links.some(link => link.url === rule.url));
    const [outage] = await collect(undefined, { facilities });
    assert.ok(outage.sections[0].visit.notes.includes(note));
    const [wrongWithoutPrior] = await collect(source(sibling));
    assert.ok(!wrongWithoutPrior.sections[0].visit?.notes.includes(note));
    const [wrong] = await collect(source(sibling), { facilities });
    assert.ok(wrong.sections[0].visit.notes.includes(note));
    assert.ok(wrong.sections[0].visit.links.some(link => link.url === rule.url));
  }
});

test("venue-specific visitor offers respect a documented closure on the same page", () => {
  const config = {
    evidence: { cafe: "Tillgång till kafé under badets öppettider", relaxArea: "Välj ett pass på relaxavdelningen Utsikten" },
    unavailableEvidence: { cafe: "För tillfället håller kaféet stängt" },
  };
  const lines = ["Tillgång till kafé under badets öppettider.", "Välj ett pass på relaxavdelningen Utsikten."];
  assert.deepEqual(reviewedAmenityOffers(lines, "Exempelbadet", config), { cafe: { available: true }, relaxArea: { available: true } });
  assert.deepEqual(reviewedAmenityOffers([...lines, "För tillfället håller kaféet stängt."], "Exempelbadet", config), {
    cafe: { available: false }, relaxArea: { available: true },
  });
});

test("reviewed amenity counts require an explicit quantity and yield to an indefinite closure", () => {
  const config = { evidence: {
    sauna: "^(?<count>två|tre|fyra|\\d+) bastur\\.$",
    hotTub: "^(?<count>\\d+) bubbelpooler\\.$",
  } };
  assert.deepEqual(reviewedAmenityOffers(["Fyra bastur.", "2 bubbelpooler."], "Exempelbadet", config), {
    sauna: { available: true, count: 4 }, hotTub: { available: true, count: 2 },
  });
  assert.deepEqual(reviewedAmenityOffers(["Här finns en bubbelpool.", "Två bastur.", "Tre bastur."], "Exempelbadet", config), {
    sauna: { available: true }, hotTub: { available: true },
  });
  assert.deepEqual(reviewedAmenityOffers(["2 bubbelpooler.", "Bubbelpoolen är avstängd tills vidare."], "Exempelbadet", config), {
    hotTub: { available: false },
  });
});

function municipalDocument(lines, pageCount = 1) {
  const text = Array.isArray(lines[0])
    ? lines.map(([value, x, y]) => `1 0 0 1 ${x} ${y} Tm (${value}) Tj`).join("\n")
    : `10 80 Td 12 TL (${lines.join(") Tj T* (")}) Tj`;
  const stream = `BT /F1 8 Tf ${text} ET`;
  const pages = Array.from({ length: pageCount }, () =>
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 640 100] /Resources << /Font << /F1 3 0 R >> >> /Contents 4 0 R >>");
  const pageReferences = pages.map((_, index) => `${index + 5} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pageReferences}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    ...pages,
  ];
  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = String(file.length).padStart(10, "0");
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset + " 00000 n \n";
  });
  const xref = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.join("")}trailer\n`;
  return Uint8Array.from(Buffer.from(file + `<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`, "latin1"));
}

test("admission refresh verifies the advertised PDF and reads only the active price table", async () => {
  const landing = "https://bad.example.se/avgifter";
  const tariff = "https://bad.example.se/avgifter.pdf#page=1";
  const bytes = municipalDocument([
    ["Simhall", 20, 90], ["Vuxen", 20, 72], ["65,00", 210, 72], ["40,00", 290, 72],
    ["Barn", 20, 56], ["Gratis", 210, 56], ["10-kort", 20, 40], ["Vuxen", 20, 24], ["620", 210, 24],
  ]);
  const rules = { hall: [{ url: tariff, title: "Badentré", format: "pdf", advertisedAt: landing,
    validFrom: "2026-01-01", validTo: "2026-12-31", pdfTable: {
      page: 1, start: "Simhall", end: "10-kort", labels: "^(?:Vuxen|Barn)$", labelX: [19, 21], amountX: [209, 211], count: 2,
    } }] };
  const parse = async (date, advertises) => {
    const section = { id: "hall" };
    const requests = [];
    await refreshAdmission([{ name: "Simhall", sections: [section] }], rules, new Map(), async (url, format) => {
      requests.push([url, format]);
      return url === landing ? `<main><a href="${advertises ? tariff : "/ny-prislista.pdf"}">Priser</a></main>` : bytes;
    }, (_label, fetch) => fetch(), date + "T12:00Z", date);
    return { admission: section.admission, requests };
  };
  const current = await parse("2026-12-06", true);
  assert.deepEqual(current.requests, [[landing, undefined], [tariff, "bytes"]]);
  assert.deepEqual(current.admission[0].prices, ["Vuxen – 65 kr", "Barn – Gratis"]);
  const expired = await parse("2027-01-01", true);
  assert.deepEqual(expired.requests, [[landing, undefined]]);
  assert.deepEqual(expired.admission[0].prices, []);
  const unlisted = await parse("2026-12-06", false);
  assert.deepEqual(unlisted.requests, [[landing, undefined]]);
  assert.equal(unlisted.admission, undefined);
});

test("Borås amenity evidence respects venue closure and isolates PDF sentences", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const stad = venues.find(venue => venue.id === "stadsparksbadet");
  const dalsjo = venues.find(venue => venue.id === "dalsjobadet");
  const tower = stad.amenitiesPages.find(page => page.pdfPage);
  const date = "2026-12-03";
  const checkedAt = date + "T22:04:00Z";
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const pages = new Map([
    [stad.url, "<main><p>Välkommen till Stadsparksbadet.</p></main>"],
    [stad.hoursUrl, `<main class="pagecontent"><ul>${days.map(day => `<li>${day}: 09.00–16.00</li>`).join("")}</ul></main>`],
    [tower.url, municipalDocument(["En annan anläggning saknar livräddningsutrustning. Stadsparksbadet är ett upplevelsebad som även har vattenrutschkanor, vågmaskin och hopptorn."], tower.pdfPage)],
    [dalsjo.url, `<main><p>Badet har ett hopptorn och en gemensam utebastu med soldäck.</p>
      <p>Vi har stängt Dalsjöbadet på grund av renovering fram till hösten 2028. Idrottshallen är öppen.</p></main>`],
    [dalsjo.hoursUrl, `<main class="pagecontent"><p>Stängt på grund av renovering fram till hösten 2028.</p></main>`],
  ]);
  const results = await importRegistered(async url => {
    assert.ok(pages.has(url), "Unexpected fixture URL " + url);
    return pages.get(url);
  }, async (label, read) => [stad.name, dalsjo.name].includes(label) || pages.has(label) ? read() : undefined, undefined, checkedAt, date);
  const section = id => results.find(facility => facility.id === id).sections[0];
  assert.deepEqual(section(stad.id).amenities.divingTower, { available: true, source: { url: tower.url, checkedAt } });
  assert.ok(section(dalsjo.id).closure);
  for (const key of ["sauna", "divingTower"]) {
    assert.deepEqual(section(dalsjo.id).amenities[key], { available: false, source: { url: dalsjo.url, checkedAt } });
  }
});

test("Tollarpsbadet drops its season-specific kiosk evidence on a later outage", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "tollarpsbadet");
  const { url } = venue.amenitiesPages.find(page => page.keys?.includes("cafe"));
  const checkedAt = "2026-12-03T08:30:00Z";
  const cafe = { available: true, source: { url, checkedAt } };
  const hours = { url: venue.url, checkedAt };
  const previous = { facilities: [{ id: venue.id, sections: [{
    id: venue.id, amenities: { cafe }, sources: { amenities: cafe.source, hours },
  }] }] };
  const outage = async () => undefined;
  const retained = await importRegistered(undefined, outage, previous, "2026-12-31T21:00:00Z", "2026-12-31");
  assert.deepEqual(retained[0].sections[0].amenities.cafe, cafe);

  const expired = await importRegistered(undefined, outage, previous, "2027-01-01T10:00:00Z", "2027-01-01");
  const section = expired[0].sections[0];
  assert.equal(section.amenities.cafe, undefined);
  assert.deepEqual(section.sources, { hours });
  assert.deepEqual(previous.facilities[0].sections[0].amenities.cafe, cafe);
});

test("Harads retains the required amenity field when preseason classes evidence expires during an outage", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "harads-badhus");
  const { url } = venue.amenitiesPages.find(page => page.keys?.includes("classes"));
  const previous = structuredClone(facility(venue.id));
  const [section] = previous.sections;
  const classes = { available: true, source: { url, checkedAt: "2026-12-04T08:30:00Z" } };
  section.amenities.classes = classes;
  section.sources.amenities = classes.source;
  const [retained] = await importRegistered(undefined, async () => undefined, { facilities: [previous] },
    "2027-01-01T10:00:00Z", "2027-01-01");

  assert.deepEqual(retained.sections[0].amenities.classes, { available: null });
  assert.equal(retained.sections[0].sources.amenities, undefined);
  assert.deepEqual(retained.sections[0].sources.hours, section.sources.hours);
  assert.equal(isCatalogue({ ...fixture, facilities: [retained] }), true);
  assert.deepEqual(section.amenities.classes, classes);
});

test("Horndal reads the regular table after Christmas hours and keeps uncertain holiday admission separate", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "horndals-badhus");
  const html = `<div class="page-content-main"><h4>Öppettider jul och nyår.</h4><table>
    <tr><td>Onsdag 23/12</td><td>12.00-17.00</td></tr>
    <tr><td>Fredag 8/1</td><td>13.00-15.00 Pensionärsbad<br>16.00-20.00 (19.00-20.00 motionssim)</td></tr>
    <tr><td>Onsdag 12/1</td><td>13.00-20.00</td></tr>
    <tr><td>Fredag 15/1</td><td>16.00-20.00</td></tr>
    </table><table><tr><th>Dag</th><th>Bassäng</th><th>Kassa</th></tr>
    <tr><td>Måndag</td><td>Stängt</td><td>Stängt</td></tr>
    <tr><td>Tisdag</td><td>Stängt</td><td>Stängt</td></tr>
    <tr><td>Onsdag</td><td>16:00-20:00. 19:00-20:00 endast motionssim.</td><td>16:00-19:30</td></tr>
    <tr><td>Torsdag</td><td>Stängt</td><td>Stängt</td></tr>
    <tr><td>Fredag</td><td>13:00-15:00 Pensionärsbad</td><td>13:00-15:00</td></tr>
    <tr><td>Fredag</td><td>16:00-20:00</td><td>16:00-19:30</td></tr></table></div>`;
  const { sections: [section] } = parseRegistered(venue, html, html, "2026-12-04", "2026-12-04T14:00:00Z");
  const [swim] = section.hours;
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-18").filter(interval => !interval.restricted), [{ start: 960, end: 1170 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 720, end: 1020 }]);
  assert.equal(publicHoursFor(section, swim, "2026-12-23"), null);
  assert.deepEqual(hoursFor(section, swim, "2027-01-08"), [
    { start: 780, end: 900, restricted: true, note: "Pensionärsbad" }, { start: 960, end: 1200 },
  ]);
  assert.equal(hoursFor(section, swim, "2027-01-12"), null);
});

test("Rimnersbadet applies Sälen's week 50 hours to that edition without changing the regular week", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "rimnersbadet");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const teaching = [
    "Stängt på grund av simskoleverksamhet (vecka 50 klockan 17:00-21:00).",
    "klockan 9.00 - 12.50.(vecka 50 klockan 09:00-12:50 samt 17:00-21:00)Varierande djup.",
    "klockan 9.00 - 12.00.</p><p>(vecka 50 klockan 09:00-12:00 samt 16:00-19:45).",
    "klockan 9.00 - 11.00.(vecka 50, 51 klockan 09:00-11:00 samt 12:10-19:00).",
    "klockan 6.15-8.50 och 14.10 - 18.00.(vecka 50,51 klockan 06:15-18:00 och 19:00-21:00).",
  ];
  const html = `<main><h2>Ordinarie öppettider</h2>${days.map((day, index) => `<div><h3>${day}</h3>
    <p>50-metersbassäng (Delfinen): klockan 8.00 - 21.00</p>
    <p>Vattenvanebassäng (Sälen): ${teaching[index] ?? "klockan 9.00 - 11.00."}</p>
    <p>Familjebassäng (Krabban): klockan 8.00 - 19.30</p><p>Sista insläpp: 30 minuter innan 50-metersbassängen stänger.</p>
    </div>`).join("")}<div class="sv-text-portlet"><h2>Avvikande öppettider</h2></div>
    <div class="sv-collapsible-content"><p>Vi håller stängt hela anläggningen följande dagar 2026:</p><ul><li>Julafton</li></ul></div></main>`;
  const { sections: [section] } = parseRegistered(venue, html, html, "2026-12-04", "2026-12-04T14:00:00Z");
  const swim = section.hours.find(group => group.label === "Sälen");
  assert.deepEqual(hoursFor(section, swim, "2026-12-14"), []);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-07"), [{ start: 1020, end: 1230 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-08"), [{ start: 540, end: 770 }, { start: 1020, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-09"), [{ start: 540, end: 720 }, { start: 960, end: 1185 }]);
  for (const date of ["2026-12-10", "2026-12-17"]) {
    assert.deepEqual(hoursFor(section, swim, date), [{ start: 540, end: 660 }, { start: 730, end: 1140 }]);
  }
  assert.deepEqual(hoursFor(section, swim, "2026-12-18"), [{ start: 375, end: 1080 }, { start: 1140, end: 1260 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-25"), [{ start: 375, end: 530 }, { start: 850, end: 1080 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
  for (const list of ["50, 99", "50–51"]) {
    const changed = html.replace("50, 51", list);
    assert.throws(() => parseRegistered(venue, changed, changed, "2026-12-04", "2026-12-04T14:00:00Z"),
      /Invalid Rimnersbadet teaching-pool override/u);
  }
});

test("non-municipal Malmö amenities require evidence from the named pool or operator", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const kockum = venues.find(venue => venue.id === "kockum-fritid-simhall");
  const parkmollan = venues.find(venue => venue.id === "trampoolin-parkmollan");
  const segevang = venues.find(venue => venue.id === "segevangsbadet");
  const gymUrl = kockum.amenitiesPages.find(page => page.keys.includes("gym")).url;
  const date = "2026-12-03";
  const checkedAt = date + "T21:40:00Z";
  const days = ["Torsdag", "Fredag", "Lördag", "Söndag", "Måndag", "Tisdag", "Onsdag"];
  const table = (heading, times) => `<div class="rc__main"><h2>${heading}</h2><table>
    ${days.map(day => `<tr><td>${day}</td><td>${times}</td></tr>`).join("")}</table></div>`;
  const sauna = "Dusch och bastu stänger 30 min efter simhallen stänger.";
  const gym = "Kom och upplev energin och gemenskapen på vårt gym.";
  const cafe = "Friskis & Svettis Parkmöllan har en pool. I anläggningen finns även ett café om man är fikasugen efter badstunden.";
  const kiosk = "På Segevångsbadet erbjuder vi även simskola. Vår kiosk serverar god grillad korv.";
  const run = async confirmed => {
    const pages = new Map([
      [kockum.url, "<main><h1>Kockum Fritid simhall</h1></main>"],
      [kockum.hoursUrl, `<main>${table("Öppettider kommande sju dagar", "08.00–16.00")}
        ${table("Tider vattengympa", "–")}<div class="et_pb_text_inner"><ul>
        <li>${confirmed ? sauna : "Simhallen stänger 16.00."}</li></ul></div></main>`],
      [gymUrl, `<nav><p>${gym}</p></nav><main><div class="et_pb_text_inner"><div class="post-header">
        <p>${confirmed ? gym : "Välkommen till Kockum Fritid."}</p></div></div></main>`],
      [parkmollan.url, `<nav><p>${cafe}</p></nav><main><h2>Hyr hela bassängen!</h2>
        <div class="fusion-text"><p>${confirmed ? cafe : "Friskis & Svettis Parkmöllan har en pool."}</p></div></main>`],
      [segevang.url, `<main><div class="sa-paragraph__body"><p>
        ${confirmed ? kiosk : "På Segevångsbadet erbjuder vi även simskola."}</p><p>Öppettider</p>
        <p>30 maj 2026 – 31 augusti 2026</p><ul><li>Måndag–söndag 10.00–20.00</li></ul></div></main>`],
    ]);
    const names = [kockum.name, parkmollan.name, segevang.name];
    const results = await importRegistered(async url => {
      assert.ok(pages.has(url), "Unexpected fixture URL " + url);
      return pages.get(url);
    }, async (label, read) => names.includes(label) || pages.has(label) ? read() : undefined, undefined, checkedAt, date);
    return id => results.find(venue => venue.id === id).sections[0].amenities;
  };
  const available = url => ({ available: true, source: { url, checkedAt } });
  const verified = await run(true);
  assert.deepEqual(verified(kockum.id).sauna, available(kockum.hoursUrl));
  assert.deepEqual(verified(kockum.id).gym, available(gymUrl));
  assert.deepEqual(verified(parkmollan.id).cafe, available(parkmollan.url));
  assert.deepEqual(verified(segevang.id).cafe, available(segevang.url));
  assert.equal(verified(parkmollan.id).gym.available, null);
  assert.equal(verified(parkmollan.id).sauna.available, null);
  assert.equal(verified(segevang.id).sauna.available, null);

  const unverified = await run(false);
  assert.equal(unverified(kockum.id).sauna.available, null);
  assert.equal(unverified(kockum.id).gym.available, null);
  assert.equal(unverified(parkmollan.id).cafe, undefined);
  assert.equal(unverified(segevang.id).cafe, undefined);
});

test("Actic amenity checks use the named bath content and release a finished renovation closure", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const vaxjo = registry.find(entry => entry.id === "actic-vaxjo-simhall");
  const lerum = registry.find(entry => entry.id === "vattenpalatset-lerum");
  const vaxjoHotTubPage = vaxjo.amenitiesPages.find(page => page.keys?.includes("hotTub")).url;
  const vaxjoTowerPage = vaxjo.amenitiesPages.find(page => page.keys?.includes("divingTower")).url;
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const rows = days.map(day => `<li>${day} 08.00–16.00</li>`).join("");
  const vaxjoHours = vaxjo.groups.map(({ heading }) => `<ul class="list-opening-hours"><li>${heading}</li>${rows}</ul>`).join("");
  const lerumHours = `<main><div id="oppettider"><ul class="page-component-center-open-hours-item"><li><span>Bad</span></li>
    <li><ul>${rows}</ul></li></ul></div></main>`;
  const vaxjoDescription = "Välkommen till Actic Växjö Simhall! <br>Vi erbjuder även vattenklasser och relaxavdelning.";
  const hotTub = "Här finns fartfyllda rutschkanor, bubbelpooler och vattenaktiviteter.";
  const tower = "Anläggningen har ett häftigt äventyrsbad med en 25-meters bassäng med hopptorn.";
  const renovation = "Badet, Bio vågen och caféet Port Lemur är stängda tills renoveringen är färdig.";
  const run = async (relevant, checkedAt, previous) => importRegistered(async url => {
    if (url === vaxjo.hoursUrl) return vaxjoHours;
    if (url === vaxjo.url) return `<main><div class="page-component-center-bath-top"><p></p><p>${vaxjoDescription}</p></div></main>`;
    if (url === vaxjoHotTubPage) return `<main><div class="page-component-center-card"><p>${hotTub}</p>
      <a href="/annan-simhall/bad/">Annat bad</a></div>${relevant ? `<div class="page-component-center-card"><p>${hotTub}</p>
      <a href="${vaxjo.url}">Växjö simhall</a></div>` : ""}</main>`;
    if (url === vaxjoTowerPage) return `<main><div class="pagecontent"><p>${tower}</p></div></main>`;
    if (url === lerum.url) return relevant ? "<main><p>Badet är stängt för en längre renovering.</p></main>" : lerumHours;
    if (url === lerum.amenitiesPage.url) return `<main><div class="pagecontent"><ul><li>${relevant ? renovation : "Badet har öppnat igen."}</li></ul></div></main>`;
    throw new Error("Unrelated Actic fixture URL");
  }, async (label, read) => {
    if (label !== vaxjo.name && label !== lerum.name && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, checkedAt, "2026-12-03");
  const first = "2026-12-03T08:30:00Z";
  const next = "2026-12-03T09:00:00Z";
  const flags = (items, id) => items.find(entry => entry.id === id).sections[0].amenities;
  const facilities = await run(true, first);
  const vaxjoFlags = flags(facilities, vaxjo.id);
  assert.deepEqual(vaxjoFlags.relaxArea, { available: true, source: { url: vaxjo.url, checkedAt: first } });
  assert.deepEqual(vaxjoFlags.hotTub, { available: true, source: { url: vaxjoHotTubPage, checkedAt: first } });
  assert.deepEqual(vaxjoFlags.divingTower, { available: true, source: { url: vaxjoTowerPage, checkedAt: first } });
  assert.deepEqual(flags(facilities, lerum.id).hotTub, { available: false, source: { url: lerum.amenitiesPage.url, checkedAt: first } });
  const refreshed = await run(false, next, { facilities });
  assert.deepEqual(flags(refreshed, vaxjo.id).hotTub, { available: null });
  assert.deepEqual(flags(refreshed, lerum.id).hotTub, { available: null });
  assert.equal(refreshed.find(entry => entry.id === lerum.id).sections[0].closure, undefined);
});

test("Växjö pool admission requires the named row in the currently linked municipal PDF", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "actic-vaxjo-simhall");
  const { linkedFrom, url, title, rules } = venue.visitPages.find(page => page.pdfPage);
  const note = rules[0].text;
  const date = "2026-12-04";
  const checkedAt = date + "T08:30:00Z";
  const titleLine = "Här gäller Kompiskortet i Växjö kommun";
  const admissionRow = "Actic Simhall www.actic.se 010-1839865 vaxjosimhall@actic.se Entré vid bad";
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const rows = days.map(day => `<li>${day} 08.00–16.00</li>`).join("");
  const hours = venue.groups.map(({ heading }) => `<ul class="list-opening-hours"><li>${heading}</li>${rows}</ul>`).join("");
  const expectedDocumentLink = `<main><a href="${new URL(url).pathname}">Här gäller kortet</a></main>`;
  const run = async (index, pdf, previous) => {
    let documentReads = 0;
    const facilities = await importRegistered(async (requested, format) => {
      if (requested === venue.hoursUrl) return hours;
      if (requested === venue.url) return "<main><h1>Actic Växjö Simhall</h1></main>";
      if (requested === linkedFrom && index !== undefined) return index;
      if (requested === url && format === "bytes") {
        documentReads++;
        return pdf;
      }
      throw new Error("Unrelated or unavailable fixture URL");
    }, async (label, read) => {
      if (label !== venue.name && !URL.canParse(label)) return;
      try { return await read(); } catch { return undefined; }
    }, previous, checkedAt, date);
    const visit = facilities.find(entry => entry.id === venue.id).sections[0].visit;
    return { facilities, visit, documentReads };
  };
  const pdf = municipalDocument([titleLine, admissionRow]);
  const current = await run(expectedDocumentLink, pdf);
  assert.ok(current.visit.notes.includes(note));
  assert.ok(current.visit.links.some(link => link.url === url && link.title === title));
  assert.equal(current.documentReads, 1);

  const previous = { facilities: current.facilities };
  const replaced = await run('<main><a href="/download/current.pdf">Här gäller kortet</a></main>', pdf, previous);
  assert.ok(!replaced.visit.notes.includes(note));
  assert.ok(!replaced.visit.links.some(link => link.url === url));
  assert.equal(replaced.documentReads, 0);

  const otherPool = await run(expectedDocumentLink, municipalDocument([titleLine, admissionRow.replace("Actic Simhall", "Annat bad")]), previous);
  assert.ok(!otherPool.visit.notes.includes(note));
  const unavailable = await run(undefined, pdf, previous);
  assert.ok(unavailable.visit.notes.includes(note));
  assert.equal(unavailable.documentReads, 0);
});

test("Skellefteå companion swimming requires the adjacent single-ticket condition for an indoor pool", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "bolidens-badhus");
  const [page] = venue.visitPages;
  const [rule] = page.rules;
  const date = "2026-12-04";
  const openingHours = ["fredag 4", "lördag 5", "söndag 6", "måndag 7", "tisdag 8", "onsdag 9", "torsdag 10"]
    .map((day, index) => ({ date: day + " december", time: "09.00–16.00", isToday: index === 0 }));
  const hours = '<main><script type="application/json" data-id="app_data_test">' +
    JSON.stringify({ items: venue.groups.map(({ calendar }) => ({ name: calendar, openingHours })) }) + "</script></main>";
  const index = '<main><a href="' + new URL(page.url).pathname + '">Här gäller kortet</a></main>';
  const title = "Erbjudanden från anslutna föreningar och andra aktörer.";
  const boliden = "Bolidens badhus: Medföljande kompis badar eller går på gym gratis.";
  const burea = boliden.replace("Bolidens", "Bureå");
  const ticket = "Gäller om du köper engångs biljetter.";
  const run = async (rows, previous) => importRegistered(async (url, format) => {
    if (url === venue.url) return "<main><h1>Bolidens badhus</h1></main>";
    if (url === venue.hoursUrl) return hours;
    if (url === page.linkedFrom) return index;
    if (url === page.url && format === "bytes") return municipalDocument([title, ...rows], page.pdfPage);
    throw new Error("Unrelated fixture URL");
  }, async (label, read) => {
    if (label !== venue.name && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, date + "T08:30:00Z", date);
  const visit = facilities => facilities.find(entry => entry.id === venue.id).sections[0].visit;

  const confirmed = await run([boliden, ticket, burea, ticket]);
  assert.ok(visit(confirmed).notes.includes(rule.text));
  assert.ok(visit(confirmed).links.some(link => link.url === page.url));

  const missingCondition = await run([boliden, burea, ticket], { facilities: confirmed });
  assert.ok(!visit(missingCondition).notes.includes(rule.text));
  assert.ok(!visit(missingCondition).links.some(link => link.url === page.url));
});

test("Alvesta companion admission matches only the named row on the currently linked pool PDF", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "vislandabadet");
  const page = venue.visitPages.find(entry => entry.pdfPage);
  const [rule] = page.rules;
  const date = "2026-12-04";
  const opening = "<main><h2>Vislandabadet har stängt för säsongen</h2></main>";
  const currentLink = '<main><a href="' + new URL(page.url).pathname + '">Här gäller kortet</a></main>';
  const listed = [
    "Vislandabadet",
    "Ängsvägen 1, Vislanda",
    "www.alvesta.se/se--",
    "gora/Fritid/vislandabadet",
    "/",
    "Timothy Hansén 0472-151 05 timothy.hansen@alvesta.se Stödperson med gratis vid",
    "entré för bad.",
  ];
  const run = async (rows, index = currentLink, previous) => importRegistered(async (url, format) => {
    if (url === venue.url) return opening;
    if (url === page.linkedFrom) return index;
    if (url === page.url && format === "bytes") return municipalDocument(rows, page.pdfPage);
    throw new Error("Unrelated fixture URL");
  }, async (label, read) => {
    if (label !== venue.name && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, date + "T08:30:00Z", date);
  const section = facilities => facilities.find(entry => entry.id === venue.id).sections[0];

  const confirmed = await run(listed);
  assert.equal(section(confirmed).closure.text, "Stängt för säsongen");
  assert.ok(section(confirmed).visit.notes.includes(rule.text));
  assert.ok(section(confirmed).visit.links.some(link => link.url === page.url));

  const otherPool = await run(["Virda Bad- och Sportcenter", ...listed.slice(1)], currentLink, { facilities: confirmed });
  assert.ok(!section(otherPool).visit.notes.includes(rule.text));

  const noLongerLinked = await run(listed, '<main><a href="/aktuell.pdf">Här gäller kortet</a></main>', { facilities: confirmed });
  assert.ok(!section(noLongerLinked).visit.notes.includes(rule.text));
});

test("Ronneby companion offers stay with the named pool and an FAQ question cannot verify a lift", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const indoor = venues.find(entry => entry.id === "ronneby-simhall");
  const outdoor = venues.find(entry => entry.id === "brunnsbadet");
  const kallinge = venues.find(entry => entry.id === "kallinge-simhall");
  const indoorCard = indoor.visitPages.find(page => page.title === "Kompiskortet i Ronneby");
  const outdoorCard = outdoor.visitPages.find(page => page.title === "Kompiskortet i Ronneby");
  const certificate = outdoor.visitPages.find(page => page.title === "Ledsagarintyg på Brunnsbadet");
  const [{ accessibilityGuide }] = outdoor.amenitiesPages;
  const date = "2026-12-04";
  const stamp = date + "T08:30:00Z";
  const opening = "<main>" + [indoor, kallinge].map(({ name }) => '<div class="sv-text-portlet"><button>' + name +
    "</button><table><tr><th>Dag</th><th>Aktivitet</th><th>Tid</th></tr>" +
    "<tr><td>Fredag</td><td>Allmänbad</td><td>09.00–16.00</td></tr></table></div>").join("") + "</main>";
  const paragraph = "Ja, vi erbjuder rullstol för att underlätta badet för våra besökare med särskilda behov. " +
    "Kontakta oss gärna i förväg för att säkerställa att utrustningen är tillgänglig vid ert besök.";
  const run = async (rows, answer, previous) => importRegistered(async requested => {
    if (requested === indoorCard.url) return "<main>" + rows.map(row => "<p>" + row + "</p>").join("") + "</main>";
    if (requested === certificate.url) return "<main><h2>" + accessibilityGuide.heading + "</h2><p>" + answer + "</p></main>";
    if (requested === indoor.hoursUrl) return opening;
    if (requested === outdoor.hoursUrl) return "<main><p>Brunnsbadet är stängt för säsongen</p></main>";
    if ([indoor.url, outdoor.url, kallinge.url].includes(requested)) return "<main><h1>Bad</h1></main>";
    throw new Error("Unrelated fixture URL");
  }, async (label, read) => {
    if (![indoor.name, outdoor.name, kallinge.name].includes(label) && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, previous, stamp, date);
  const scope = (facilities, venue) => facilities.flatMap(entry => entry.sections).find(section => section.id === venue.id);
  const indoorOffer = "Simhallen i Ronneby (allmänhetsbadet) - Gå två till priset av en.";
  const outdoorOffer = "Brunnsbadet - Gå två till priset av en.";

  const offered = await run([indoorOffer, outdoorOffer], paragraph);
  assert.ok(scope(offered, indoor).visit.notes.includes(indoorCard.rules[0].text));
  assert.ok(scope(offered, outdoor).visit.notes.includes(outdoorCard.rules[0].text));
  assert.ok(!scope(offered, kallinge).visit.notes.some(note => note.includes("Kompiskortet")));
  assert.deepEqual(scope(offered, outdoor).amenities.accessible, { available: true, source: { url: certificate.url, checkedAt: stamp } });

  const stillIndoorOnly = await run([indoorOffer], "Kontakta oss gärna i förväg.", { facilities: offered });
  assert.ok(scope(stillIndoorOnly, indoor).visit.notes.includes(indoorCard.rules[0].text));
  assert.ok(!scope(stillIndoorOnly, outdoor).visit.notes.includes(outdoorCard.rules[0].text));
  assert.equal(scope(stillIndoorOnly, outdoor).amenities.accessible?.available ?? null, null);
});

test("Ekbacksbadet refreshes the indoor hot tub count and preserves its source on a request failure", async () => {
  const home = "https://arboga.se/uppleva-och-gora/simma-och-bada/ekbacksbadet";
  const details = home + "/om-badet.html";
  const opening = "<main><h2>Öppettider inomhusbadet</h2>"
    + ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"].map(day => "<p>" + day + ": 10.00–16.00</p>").join("")
    + "<h2>Motionssim</h2><p>Måndag: 10.00–12.00</p><p>Kassan stänger 30 min innan anläggningen</p></main>";
  const run = (item, checkedAt, previous) => importRegistered(async url => {
    if (url === home + "/oppettider.html") return opening;
    if (url === home + ".html") return "<main><h1>Ekbacksbadet</h1></main>";
    if (url === details && item !== undefined) return "<main><h2>Inomhusbadet</h2><ul><li>" + item + "</li></ul></main>";
    throw new Error("Unreachable");
  }, async (label, read) => {
    if (label === "Ekbacksbadet" || label === details || label === home + ".html") {
      try { return await read(); } catch { return undefined; }
    }
  }, previous, checkedAt, "2026-12-03");
  const first = "2026-12-03T08:30:00Z", next = "2026-12-03T09:00:00Z";
  const facilities = await run("2 bubbelpooler som håller 38 grader.", first);
  const hotTub = results => results[0].sections[0].amenities.hotTub;
  assert.deepEqual(hotTub(facilities), { available: true, count: 2, source: { url: details, checkedAt: first } });
  assert.deepEqual(hotTub(await run(undefined, next, { facilities })), hotTub(facilities));
  assert.deepEqual(hotTub(await run("Bubbelpoolerna håller 38 grader.", next, { facilities })), { available: true });
});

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

test("a swim plan allows time after last entry but cannot bridge a break or switch programmes", () => {
  const now = new Date("2026-12-07T08:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  const [lap, entry, teaching] = section.hours;
  const week = (...intervals) => Array.from({ length: 7 }, () => intervals);
  lap.week = week({ start: 600, end: 660 }, { start: 720, end: 840 });
  entry.week = week({ start: 540, end: 780 });
  teaching.week = week({ start: 630, end: 840 });
  const search = (minute, duration, programme = swimProgrammeKey(lap)) =>
    findFacilities([venue], { ...initialFilters(), plan: { date: "2026-12-07", minute, duration, programme } },
      "name", undefined, now, true);

  assert.equal(search(645, undefined).length, 1);
  assert.equal(search(645, 30).length, 0);
  assert.equal(search(645, 30, swimProgrammeKey(teaching)).length, 1);
  const [match] = search(765, 60);
  assert.deepEqual(match.planMatches.get(section.id), { hours: lap, start: 720, end: 840, swimFrom: 765, lastEntry: 780 });
  assert.equal(search(780, 30).length, 0);
  assert.equal(search(765, 60, "missing programme").length, 0);

  section.schedules.push({ length: 25, url: section.sources.hours.url, checkedAt: now.toISOString(), from: "2026-12-07",
    to: "2026-12-07", windows: [{ date: "2026-12-07", start: 800, end: 830, publicLanes: 0, activities: [] }] });
  assert.equal(search(765, 30).length, 1);
  assert.equal(search(765, 60).length, 0);

  section.schedules = [];
  lap.week = week({ start: 720, end: 780 }, { start: 780, end: 840 });
  assert.equal(search(765, 60)[0].planMatches.get(section.id).lastEntry, 780);
  entry.entryBeforeSwim = true;
  entry.week = week({ start: 690, end: 720 });
  const [early] = search(705, 60);
  assert.equal(early.planMatches.get(section.id).swimFrom, 720);
  assert.equal(early.planMatches.get(section.id).lastEntry, 720);
});

test("empty search suggests a confirmed swim time that still matches pool and lane filters", () => {
  const now = new Date("2026-12-07T08:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  section.hours[0].week = section.hours[0].week.map(() => [{ start: 677, end: 1020 }]);
  const other = openTestVenue(now);
  other.id = "other-operator";
  other.operator = "Another operator";
  const filters = { ...initialFilters(), query: "Åby", county: "01", length: 25, operator: venue.operator, open: true };
  assert.equal(findFacilities([venue, other], filters, "name", undefined, now, true).length, 0);
  const recovery = directoryRecovery([venue, other], filters, undefined, now, true);
  assert.deepEqual(recovery, { kind: "time", plan: { date: "2026-12-07", minute: 677 } });
  assert.deepEqual(findFacilities([venue, other], { ...filters, open: false, plan: recovery.plan }, "name", undefined, now, true)
    .map(result => result.facility.id), [venue.id]);

  section.schedules.push({ length: 25, url: section.sources.hours.url, checkedAt: now.toISOString(), from: "2026-12-07",
    to: "2026-12-07", windows: [{ date: "2026-12-07", start: 660, end: 720, publicLanes: 0 }] });
  assert.notDeepEqual(directoryRecovery([venue], filters, undefined, now, true), recovery);
});

test("empty search chooses one matching radius or filter adjustment and keeps unknown hours separate", () => {
  const now = new Date("2026-12-07T08:00Z");
  const venue = openTestVenue(now);
  venue.sections[0].location = [59.55, 18.0];
  const location = [59.36, 18.0];
  const filters = { ...initialFilters(), query: "Åby", radius: 10, length: 25 };
  assert.deepEqual(directoryRecovery([venue], filters, location, now, true), { kind: "radius", radius: 25, count: 1 });
  assert.deepEqual(directoryRecovery([venue], { ...filters, radius: 0, length: 50 }, location, now, true),
    { kind: "remove", filter: "length", count: 1 });

  const stale = openTestVenue(new Date("2026-12-06T08:00Z"));
  const booked = openTestVenue(now);
  booked.sections[0].reservationOnly = true;
  const confirmedClosed = openTestVenue(now);
  confirmedClosed.sections[0].hours.forEach(group => { group.week = Array.from({ length: 7 }, () => []); });
  const recovery = directoryRecovery([stale, booked, confirmedClosed], { ...filters, radius: 0, open: true }, location, now, true);
  assert.deepEqual(recovery, { kind: "unconfirmed", pools: [{ facility: stale, sections: stale.sections }] });
  assert.deepEqual(directoryRecovery([venue], { ...initialFilters(), query: "Danderyd kommun" }, undefined, now, true),
    { kind: "coverage", municipality: "0162", county: "01" });
});

test("restricted reception times cannot make swimming available to all", () => {
  const now = new Date("2026-12-02T12:00Z");
  const venue = openTestVenue(now);
  const section = venue.sections[0];
  const [pool, entry] = section.hours;
  entry.week[2] = [{ start: 720, end: 840, restricted: true, note: "Kort krävs" }, { start: 900, end: 960 }];
  assert.deepEqual(publicHoursFor(section, pool, "2026-12-02"), [
    { start: 720, end: 840, restricted: true, note: "Kort krävs" }, { start: 900, end: 960 },
  ]);
  assert.equal(availability(venue, now, true).kind, "opens");
  assert.equal(availability(venue, now, true).start, 900);
});

test("source freshness tolerates small clock differences but rejects future timestamps", () => {
  const now = new Date("2026-12-02T12:00Z");
  assert.equal(fresh(stamp(new Date("2026-12-02T12:04Z")), now), true);
  assert.equal(fresh(stamp(new Date("2026-12-03T12:00Z")), now), false);
  assert.equal(fresh(stamp(new Date("2026-12-02T08:59Z")), now), false);
});

test("pool temperatures support cached catalogues and the warm-water filter", () => {
  const now = new Date("2026-12-02T12:00Z");
  const venue = openTestVenue(now);
  const [lap, teaching] = venue.sections[0].pools;
  lap.temperature = [26, 28];
  teaching.temperature = 34.5;
  normalizeCatalogueTemperatures({ facilities: [venue] });
  assert.deepEqual(teaching.temperature, [34.5, 34.5]);
  assert.deepEqual(lap.temperature, [26, 28]);
  assert.equal(findFacilities([venue], { ...initialFilters(), temperature: 32 }, "name", undefined, now, true).length, 1);
  assert.equal(findFacilities([venue], { ...initialFilters(), temperature: 35 }, "name", undefined, now, true).length, 0);
  assert.equal(findFacilities([venue], { ...initialFilters(), length: 25, temperature: 27 }, "name", undefined, now, true).length, 0);
  lap.temperatureMinimum = 28;
  delete lap.temperature;
  assert.equal(findFacilities([venue], { ...initialFilters(), length: 25, temperature: 28 }, "name", undefined, now, true).length, 1);
  assert.equal(findFacilities([venue], { ...initialFilters(), length: 25, temperature: 29 }, "name", undefined, now, true).length, 0);
  for (const { id, sections } of fixture.facilities) for (const { pools } of sections) for (const { temperature } of pools) {
    assert.ok(temperature === undefined || Array.isArray(temperature) && temperature.length === 2 && temperature.every(Number.isFinite), id);
  }
});

test("the public catalogue accepts old readings and a distinct published water temperature minimum", () => {
  const catalogue = { ...fixture, facilities: [structuredClone(fixture.facilities[0])] };
  const [pool] = catalogue.facilities[0].sections[0].pools;
  pool.temperature = 28;
  assert.equal(isCatalogue(catalogue), true);
  delete pool.temperature;
  pool.temperatureMinimum = 28;
  pool.temperatureMinimumSource = { url: "https://example.com/pool/", checkedAt: "2026-12-03T08:30:00Z" };
  assert.equal(isCatalogue(catalogue), true);
  pool.temperatureMinimum = "28";
  assert.equal(isCatalogue(catalogue), false);
});

test("location refinement keeps the newest more accurate fix and stops at ten metres", () => {
  const now = Date.now();
  const reading = (accuracy, timestamp = now, latitude = 59.32) =>
    ({ coords: { latitude, longitude: 18.07, accuracy }, timestamp });
  assert.equal(readLocationFix(reading(10, now - 60_000), now), undefined);
  assert.equal(readLocationFix(reading(10, now, 91), now), undefined);
  let deliver, options;
  const cleared = [];
  const geo = {
    watchPosition(callback, _error, settings) { deliver = callback; options = settings; return 42; },
    clearWatch(id) { cleared.push(id); },
  };
  const accepted = [];
  const stop = refineLocation(geo, readLocationFix(reading(150), now), fix => accepted.push(fix));
  try {
    assert.equal(options.enableHighAccuracy, true);
    assert.equal(options.maximumAge, 0);
    deliver(reading(60, now + 1));
    deliver(reading(15, now - 1));
    deliver(reading(90, now + 2));
    deliver(reading(8, now + 3, 59.31));
    deliver(reading(5, now + 4));
    assert.deepEqual(accepted.map(fix => fix.accuracy), [60, 8]);
    assert.deepEqual(accepted[1].point, [59.31, 18.07]);
    assert.deepEqual(cleared, [42]);
  } finally { stop(); }
});

test("Stockholm wall clock crosses summer and winter correctly", () => {
  assert.deepEqual(localClock(new Date("2026-03-29T00:50Z")), { date: "2026-03-29", minute: 110 });
  assert.deepEqual(localClock(new Date("2026-03-29T01:10Z")), { date: "2026-03-29", minute: 190 });
  assert.deepEqual(localClock(new Date("2026-10-25T01:10Z")), { date: "2026-10-25", minute: 130 });
  assert.equal(holidayDates(2026).midsommarafton, "2026-06-19");
  assert.equal(holidayDates(2026).påskdagen, "2026-04-05");
  assert.equal(holidayDates(2026)["alla helgons dag"], "2026-10-31");
});

test("same-day opening countdown uses elapsed minutes across Stockholm clock changes", () => {
  assert.equal(minutesUntilLocalTime(new Date("2026-12-02T18:29:53Z"), "2026-12-02", 20 * 60), 31);
  assert.equal(minutesUntilLocalTime(new Date("2026-03-29T00:50Z"), "2026-03-29", 3 * 60 + 10), 20);
  assert.equal(minutesUntilLocalTime(new Date("2026-10-25T00:50Z"), "2026-10-25", 3 * 60 + 10), 80);
  assert.equal(minutesUntilLocalTime(new Date("2026-12-02T18:29:53Z"), "2026-12-03", 8 * 60), undefined);
});

test("Stockholm keeps admission cutoffs and the extra time for swimmers already inside", () => {
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const rows = weekdays.map(day => day + " 06.30–20.00").join("<br>");
  const gymRows = rows.replace("Onsdag 06.30", "Onsdag 12.00");
  const accordion = (title, body) => `<button class="accordion-item__header">
    <span class="accordion-item__title">${title}</span></button><div class="accordion-item__body">${body}</div>`;
  const note = activity => `<ul><li>Öppettiderna anger sista tid för inpassering.</li>
    <li>Det är möjligt att ${activity} 30 min efter sista tid för inpassering.</li>
    <li>Samtliga besökare ska ha lämnat anläggningen 60 min efter sista tid för inpassering.</li></ul>`;
  const checkedAt = "2026-12-03T19:00:00Z";
  const parse = (id, name, hours) => parseSection(`<main><h1>${name}</h1><div><h2>Öppettider</h2>${hours}</div></main>`,
    { id, name, url: `https://motionera.stockholm/trana-gymma-simma/${id}/`, environment: "indoor" }, checkedAt);
  const swimRows = rows.replace("Onsdag 06.30–20.00", "Onsdag 17.30–18.00 (bara kvinnosim tidigare på dagen)");
  const tensta = parse("tensta-simhall", "Tensta simhall",
    accordion("Simbassängerna (ordinarie tider)", `<h3>Öppettider för alla</h3><p>${swimRows}</p>${note("simma")}`)
    + accordion("Gym (ordinarie tider)", `<p>${gymRows}</p>${note("träna")}`));
  const [swim, entry, gym] = tensta.hours;
  assert.deepEqual(tensta.hours.map(group => group.kind), ["swim", "entry", "gym"]);
  assert.deepEqual(hoursFor(tensta, swim, "2026-12-09"), [{ start: 1050, end: 1110, note: "bara kvinnosim tidigare på dagen" }]);
  assert.deepEqual(publicHoursFor(tensta, swim, "2026-12-09"), [{ start: 1050, end: 1080, note: "bara kvinnosim tidigare på dagen" }]);
  assert.deepEqual(hoursFor(tensta, entry, "2026-12-05"), [{ start: 390, end: 1200 }]);
  assert.deepEqual(hoursFor(tensta, gym, "2026-12-09"), [{ start: 720, end: 1230 }]);
  const tenstaVenue = { ...facility("tensta-simhall"), sections: [tensta] };
  assert.ok(isCatalogue({ ...fixture, facilities: [tenstaVenue] }));
  assert.equal(availability(tenstaVenue, new Date(checkedAt), true, [tensta], { date: "2026-12-09", minute: 1079 }).lastEntry, true);
  assert.equal(availability(tenstaVenue, new Date(checkedAt), true, [tensta], { date: "2026-12-09", minute: 1080 }).kind, "opens");

  const receptionNote = opening => `<p>${opening}<br>Det är möjligt att träna och simma 30 min efter receptionen stängt.</p>`;
  const beckomberga = parse("beckomberga-simhall", "Beckomberga simhall", accordion("Simhall (ordinarie tider)",
    `<h3>Simhall</h3><p>${rows.replace("Tisdag 06.30–20.00", "Tisdag 06.30–8.30, 20.00–21.00")}</p>`
    + receptionNote("Öppettiderna anger receptionens öppettider.")));
  assert.deepEqual(hoursFor(beckomberga, beckomberga.hours[0], "2026-12-08"), [{ start: 390, end: 540 }, { start: 1200, end: 1290 }]);
  assert.deepEqual(publicHoursFor(beckomberga, beckomberga.hours[0], "2026-12-08"), [{ start: 390, end: 510 }, { start: 1200, end: 1260 }]);
  const akeshov = parse("akeshovs-simhall", "Åkeshovs simhall", accordion("Simhall och gym (ordinarie tider)",
    `<p>${rows}</p>` + receptionNote("Öppettiderna anger sista receptionens öppettider.")));
  assert.deepEqual(akeshov.hours.map(group => [group.kind, group.week[0][0].end]), [["swim", 1230], ["gym", 1230], ["entry", 1200]]);
  const unconfirmed = parse("akeshovs-simhall", "Åkeshovs simhall", accordion("Simhall och gym (ordinarie tider)",
    `<p>${rows}</p>` + receptionNote("Ordinarie öppettider.")));
  assert.deepEqual(unconfirmed.hours.map(group => [group.kind, group.week[0][0].end]), [["swim", 1200], ["gym", 1200]]);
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
  assert.equal(availability(venue, now, true).lastEntry, true);
  assert.equal(availability(venue, now, true).start, 360);
  assert.equal(availability(venue, now, false).kind, "unconfirmed");
  assert.equal(availability(venue, new Date("2026-12-02T18:00Z"), true).kind, "unconfirmed");
  assert.equal(availability(venue, now, true, venue.sections, { date: "2026-12-02", minute: 975 }).kind, "opens");
  assert.deepEqual(publicHoursFor(venue.sections[0], venue.sections[0].hours[0], "2026-12-24"), []);
});

test("only a verified admission cutoff can label the end of the current public window", () => {
  const now = new Date("2026-12-02T14:30Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  const [swim, entry] = section.hours;
  const withoutCutoff = { ...section, hours: [swim] };
  assert.equal(availability(venue, now, true, [withoutCutoff]).end, 1020);
  assert.equal(availability(venue, now, true, [withoutCutoff]).lastEntry, undefined);
  assert.equal(availability(venue, now, true, [section, withoutCutoff]).lastEntry, undefined);
  const sameEnd = { ...section, hours: [{ ...swim, week: entry.week }] };
  assert.equal(availability(venue, now, true, [section, sameEnd]).lastEntry, undefined);
  assert.equal(availability(venue, now, true, [sameEnd, section]).lastEntry, undefined);
  const staleEntry = { ...section, hours: [swim, { ...entry, source: stamp(new Date("2026-12-02T09:00Z")) }] };
  // A stale admission source verifies no access at all (PR #87 round 2,
  // case 4a): the stale cutoff neither labels last entry nor bounds a
  // walk-in window — the venue reads "unconfirmed", not "open" to 16:00.
  assert.equal(availability(venue, now, true, [staleEntry]).kind, "unconfirmed");
  assert.equal(availability(venue, now, true, [staleEntry]).end, undefined);
  assert.equal(availability(venue, now, true, [staleEntry]).lastEntry, undefined);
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

test("reservation-only hours count as confirmed bookable hours, never as public drop-in, and a verified closure still suppresses its own dates", () => {
  const now = new Date("2026-12-02T12:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  section.reservationOnly = true;
  const swim = section.hours.find(group => group.kind === "swim");
  swim.week = swim.week.map(day => day?.map(interval => ({ ...interval, restricted: true, publicBookable: true })) ?? null);
  // Verified hours count toward confirmed coverage (kind "booking"), but the
  // venue is never "open": walk-in access is not promised. The booking
  // window is the swim programme (06:00–17:00), not the reception cutoff
  // (06:00–16:00): the cutoff bounds when a walk-up may last enter, not a
  // booked guest's session, so it stays as a gateEnd annotation on the
  // bookable window rather than as the session end.
  assert.deepEqual(availability(venue, now, true),
    { kind: "booking", start: 360, end: 1020, date: "2026-12-02", today: [{ start: 360, end: 1020 }] });
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), open: true }, "name", undefined, now, true), []);

  section.closure = { text: "Closed", url: "https://example.com/", from: "2026-12-02", to: "2026-12-02" };
  // The closure still suppresses today — no window today — and the next
  // bookable window is tomorrow, the same "next window" reading a walk-in
  // venue gets ("opens") for a one-day closure.
  assert.deepEqual(availability(venue, now, true),
    { kind: "booking", start: 360, end: 1020, date: "2026-12-03", today: [] });
  assert.equal(availability(venue, now, true, [section], { date: "2026-12-03", minute: 780 }).kind, "booking");
  // A closure covering the whole seven-day scan still reads closed.
  section.closure = { ...section.closure, to: "2026-12-10" };
  assert.deepEqual(availability(venue, now, true), { kind: "closed", today: [] });
  assert.equal(translate("sv", "bookingRequired"), "Bokning krävs");
});

test("an independently checked closure remains verified when the ordinary timetable is stale", () => {
  const now = new Date("2026-12-03T12:00Z");
  const venue = openTestVenue(new Date("2026-12-02T12:00Z"));
  const [section] = venue.sections;
  const url = "https://example.com/pool-status";
  section.closure = { text: "Closed for repairs", url, from: "2026-12-03", to: "2026-12-03" };
  section.sources.status = { url, checkedAt: now.toISOString() };
  assert.equal(availability(venue, now, true).kind, "closed");
  assert.equal(availability(venue, now, false).kind, "unconfirmed");
  assert.equal(availability(venue, now, true, [section], { date: "2026-12-04", minute: 750 }).kind, "unconfirmed");
  section.sources.facts = section.sources.status;
  delete section.sources.status;
  assert.equal(availability(venue, now, true).kind, "unconfirmed");
});

test("booking filters use the swimming section's requirement, including at mixed facilities", () => {
  const now = new Date("2026-12-04T12:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  const dropIn = { ...section, id: "drop-in", environment: "indoor",
    booking: [{ title: "Book a class", url: "https://example.com/classes" }] };
  const bookingOnly = { ...section, id: "booking-only", environment: "outdoor", reservationOnly: true };
  const unknown = { ...section, id: "unknown", hours: [], booking: [] };
  venue.sections = [dropIn, bookingOnly, unknown];
  const find = filters => findFacilities([venue], { ...initialFilters(), ...filters }, "name", undefined, now, true)
    .flatMap(result => result.sections.map(match => match.id));

  assert.deepEqual(find({}), ["drop-in", "booking-only", "unknown"]);
  assert.deepEqual(find({ booking: "hideBookingOnly" }), ["drop-in", "unknown"]);
  assert.deepEqual(find({ booking: "bookingRequired" }), ["booking-only"]);
  assert.deepEqual(find({ booking: "hideBookingOnly", environment: "outdoor" }), []);
  assert.deepEqual(find({ booking: "bookingRequired", environment: "indoor" }), []);
  assert.deepEqual(find({ booking: "bookingRequired", open: true }), []);
});

test("future plans combine the exact pool and entry time with facility-wide amenities", () => {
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
  const [outsideLapHours] = findFacilities([venue], { ...filters, plan: undefined }, "name", undefined, new Date("2026-12-02T12:30Z"), true);
  assert.equal(outsideLapHours.status.kind, "opens");
  assert.equal(outsideLapHours.sectionStatuses.get(section.id).kind, "opens");
  filters.plan.minute = 680;
  filters.environment = "outdoor";
  filters.amenities.add("gym");
  const results = findFacilities([venue], filters, "name", undefined, date, true);
  assert.deepEqual(results[0].sections.map(item => item.id), ["outdoor"]);
  assert.equal(findFacilities([venue], filters, "name", undefined, date, false).length, 0);
});

test("Kaskad's mainly booked basin does not count toward public swim availability", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const kaskad = registry.find(venue => venue.id === "badhuset-kaskad");
  const now = new Date("2026-12-03T12:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  const measured = { pools: kaskad.pools };
  refreshNamedPoolTemperatures(measured, undefined, kaskad.poolTemperatures,
    "<main><h2>25-metersbassängen</h2><p>Det är cirka 26 grader i vattnet.</p>" +
    "<h2>Nya 25-metersbassängen</h2><p>Temperaturen i bassängen är cirka 26 grader.</p></main>",
    { url: kaskad.poolTemperatures.url, checkedAt: now.toISOString() });
  assert.deepEqual(measured.pools.filter(pool => pool.kind === "lap").map(pool => pool.temperatureApproximate), [26, 26]);
  const bookedBasin = measured.pools.find(pool => pool.name.startsWith("Nya 25-metersbassängen"));
  section.pools.push(bookedBasin);
  const filters = { ...initialFilters(), length: 25, plan: { date: "2026-12-03", minute: 780 } };
  const results = () => findFacilities([venue], filters, "name", undefined, now, true);

  assert.equal(results().length, 1);
  filters.temperature = bookedBasin.temperatureApproximate;
  assert.equal(results().length, 0);

  filters.temperature = 0;
  section.schedules.push({
    title: "25 m", url: section.sources.hours.url, checkedAt: now.toISOString(), length: 25,
    from: "2026-12-03", to: "2026-12-03",
    windows: [{ date: "2026-12-03", start: 720, end: 840, publicLanes: 0, activities: [] }],
  });
  assert.equal(results().length, 0);
});

test("the babysim filter requires a verified offering at the facility", () => {
  const now = new Date("2026-12-02T09:00Z");
  const venue = openTestVenue(now);
  venue.sections[0].pools.push({ name: "Barnbassäng", kind: "leisure" });
  const filters = initialFilters();
  filters.amenities.add("babysim");
  assert.equal(findFacilities([venue], filters, "name", undefined, now, true).length, 0);
  venue.babysim = stamp(now);
  assert.equal(findFacilities([venue], filters, "name", undefined, now, true).length, 1);
});

test("availability puts public admission first and future openings in time order", () => {
  const now = new Date("2026-12-02T12:00Z");
  const opensAt = (name, start) => {
    const venue = openTestVenue(now);
    venue.name = name;
    for (const group of venue.sections[0].hours) group.week = group.week.map(() => [{ start, end: 1260 }]);
    return venue;
  };
  const unavailable = opensAt("A unconfirmed", 360);
  unavailable.sections[0].sources = [];
  const closed = opensAt("A closed", 360);
  closed.sections[0].closure = { text: "Closed", url: "https://example.com/" };
  const venues = [opensAt("A later", 1080), opensAt("B soon", 840), opensAt("D open", 360), opensAt("C open", 600), closed, unavailable];
  assert.deepEqual(findFacilities(venues, initialFilters(), "availability", undefined, now, true).map(result => result.facility.name),
    ["C open", "D open", "B soon", "A later", "A closed", "A unconfirmed"]);
});

test("nearest open first sorts open and other facilities by distance within each group", () => {
  const now = new Date("2026-12-02T12:00Z");
  const location = [59.32, 18.07];
  const venueAt = (name, latitude) => {
    const venue = openTestVenue(now);
    venue.name = name;
    venue.sections[0].location = [latitude, location[1]];
    return venue;
  };
  const closed = venueAt("A closed", 59.33);
  closed.sections[0].closure = { text: "Closed", url: "https://example.com/" };
  const opensLater = venueAt("B opens later", 59.36);
  for (const group of opensLater.sections[0].hours) group.week = group.week.map(() => [{ start: 840, end: 1020 }]);
  const venues = [venueAt("C open farther", 59.35), opensLater, closed, venueAt("D open nearer", 59.34)];
  const names = (sort, point) => findFacilities(venues, initialFilters(), sort, point, now, true).map(result => result.facility.name);

  assert.deepEqual(names("nearest-open", location), ["D open nearer", "C open farther", "A closed", "B opens later"]);
  assert.deepEqual(names("nearest-open"), names("availability"));
});

test("opening windows include open pools and verified nearby openings up to each cutoff", () => {
  const now = new Date("2026-12-06T05:30Z");
  const point = [59.32, 18.07];
  const venueAt = (name, start, latitude) => {
    const venue = openTestVenue(now);
    venue.name = name;
    const [section] = venue.sections;
    section.location = [latitude, point[1]];
    for (const group of section.hours) group.week = group.week.map(() => [{ start, end: 1020 }]);
    return venue;
  };
  const open = venueAt("Open now", 360, 59.37);
  const at60 = venueAt("Opens in 60", 450, 59.36);
  const at90 = venueAt("Opens in 90", 480, 59.35);
  const at120 = venueAt("Opens in 120", 510, 59.34);
  const later = venueAt("Opens in 121", 511, 59.33);
  const unknown = venueAt("Unconfirmed", 360, 59.32);
  unknown.sections[0].sources = {};
  at60.sections.push({ ...unknown.sections[0], id: "unknown" });
  const venues = [open, at60, at90, at120, later, unknown];
  const search = (mode, online = true) => findFacilities(venues,
    { ...initialFilters(), open: mode, length: 25 }, "nearest", point, now, online);
  const names = mode => search(mode).map(result => result.facility.name);

  assert.deepEqual(names(true), ["Open now"]);
  assert.deepEqual(names(60), ["Opens in 60", "Open now"]);
  assert.deepEqual(names(90), ["Opens in 90", "Opens in 60", "Open now"]);
  assert.deepEqual(names(120), ["Opens in 120", "Opens in 90", "Opens in 60", "Open now"]);
  assert.equal(names(false).length, venues.length);
  assert.deepEqual(search(120, false), []);
  const [soon] = search(60);
  assert.equal(soon.status.kind, "opens");
  assert.deepEqual(soon.sections.map(section => section.id), ["fixture"]);
  assert.equal(soon.nearestSection, at60.sections[0]);
});

test("an opening window can include an opening just after Stockholm midnight", () => {
  const now = new Date("2026-12-06T22:30Z");
  const venue = openTestVenue(now);
  for (const group of venue.sections[0].hours) group.week = group.week.map(() => [{ start: 45, end: 360 }]);
  const search = open => findFacilities([venue], { ...initialFilters(), open }, "name", undefined, now, true);

  assert.deepEqual(search(60), []);
  assert.equal(search(90)[0].status.date, "2026-12-07");
});

test("availability finds the next weekly session after today's final opening", () => {
  const now = new Date("2026-12-04T17:00Z");
  const venue = openTestVenue(now);
  for (const group of venue.sections[0].hours) {
    group.week = Array.from({ length: 7 }, (_, day) => day === 4 ? [{ start: 600, end: 660 }] : []);
  }
  assert.deepEqual(availability(venue, now, true), {
    kind: "opens", start: 600, date: "2026-12-11", today: [{ start: 600, end: 660 }],
  });
});

test("distance follows a matching entrance across sorts and public entry filtering", () => {
  const now = new Date("2026-12-02T12:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  section.location = [59.33, 18.07];
  venue.sections.push({ ...section, id: "closed", location: [59.32, 18.07], closure: { text: "Closed", url: "https://example.com/" } });
  for (const sort of ["nearest", "availability", "name"]) for (const open of [false, true]) {
    const [result] = findFacilities([venue], { ...initialFilters(), open }, sort, [59.32, 18.07], now, true);
    assert.equal(result.nearestSection.id, "fixture");
    assert.equal(result.sectionStatuses.get("fixture").kind, "open");
    assert.ok(result.km > 1 && result.km < 1.2);
  }
});

test("Stockholm source parsers decode the seasonal alert and recognize plain-text status names", () => {
  assert.match(outdoorLandingClosure("<main><p>Nu &auml;r alla v&aring;ra utomhusbass&auml;nger st&auml;ngda.</p></main>"), /alla våra/u);
  const names = ["Nälstabadet", "Vanadisbadet", "Nytorpsbadet", "Järvabadet", "Älvsjöbadet", "Kampementsbadet", "Hägerstensbadet"];
  const rows = names.map(name => `<section><h2>${name}</h2></section><section><p>Inga rapporterade driftstörningar</p></section>`).join("");
  assert.equal(parseOutdoorStatus(rows).get("nalstabadet"), "Inga rapporterade driftstörningar");
});

test("Eriksdalsbadet keeps depth and lift information under the named indoor pool", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const html = `<main><h1>Eriksdalsbadet</h1><div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>
    <h2>För dig som har en funktionsnedsättning</h2><div class="accordion-item__body"><h3>Mer om tillgängligheten</h3>
    <ul><li>Lyft till stora (50-meters) bassängen</li><li>Mobil lyft</li><li>Duschstol på hjul</li>
    <li>Hörselslinga i 25-metersbassängen och i aktivitetssalarna</li></ul></div></main>`;
  const item = { id: "eriksdalsbadet", name: "Eriksdalsbadet", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/eriksdalsbadet/" };
  const poolsUrl = new URL("bassanger/", item.url).href;
  const poolsHtml = `<main><h1>Bassänger</h1>
    <h2>Tävlingsbassängen 25 meter</h2><ul><li>Bassängen har justerbart djup, i regel 2,6 meter.</li><li>En portabel bassänglift finns.</li></ul>
    <h2>Simbassängen 50 meter</h2><ul><li>Djup 2,20 meter längs kanterna och 2,60 meter i mitten.</li>
    <li>En bassänglift finns och är i bruk fram till klockan 15.00 på vardagar.</li></ul>
    <h2>Undervisningsbassängen 17 meter</h2><ul><li>Undervisningssimbassängen har justerbart djup, i regel 0,90 meter.</li>
    <li>När det är vattengymnastik har bassängen normalt sett ett djup av 1,30–1,40 meter.</li></ul>
    <h2>Eriksdalsbadets utomhusbassänger</h2><ul><li>Djup 1,50 meter.</li></ul>
    <h2>Bassängscheman</h2><ul><li>Fråga oss om bassänglift.</li></ul></main>`;
  const checkedAt = "2026-12-03T19:00:00Z";
  const section = parseSection(html, item, checkedAt, { poolsHtml, poolsUrl });
  assert.deepEqual(section.visit.notes, [
    "Tävlingsbassängen 25 meter – Bassängen har justerbart djup, i regel 2,6 meter.",
    "Tävlingsbassängen 25 meter – En portabel bassänglift finns.",
    "Simbassängen 50 meter – Djup 2,20 meter längs kanterna och 2,60 meter i mitten.",
    "Simbassängen 50 meter – En bassänglift finns och är i bruk fram till klockan 15.00 på vardagar.",
    "Undervisningsbassängen 17 meter – Undervisningssimbassängen har justerbart djup, i regel 0,90 meter.",
    "Undervisningsbassängen 17 meter – När det är vattengymnastik har bassängen normalt sett ett djup av 1,30–1,40 meter.",
    "Mobil lyft",
    "Duschstol på hjul",
    "Hörselslinga i 25-metersbassängen och i aktivitetssalarna",
  ]);
  assert.ok(section.pools.every(pool => pool.temperature === undefined));
  assert.ok(section.visit.links.some(link => link.url === poolsUrl));
  const unavailable = parseSection(html, item, checkedAt, { poolsUrl, priorPoolNotes: section.visit.notes });
  assert.deepEqual(unavailable.visit, section.visit);
  assert.equal(unavailable.sources.details, undefined);
  assert.deepEqual(parseSection(html, item, checkedAt).visit.notes, [
    "Lyft till stora (50-meters) bassängen",
    "Mobil lyft",
    "Duschstol på hjul",
    "Hörselslinga i 25-metersbassängen och i aktivitetssalarna",
  ]);
});

test("Stockholm preserves facility-specific assistance dog, toilet and shower access details", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const hours = `<div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>`;
  const checkedAt = "2026-12-03T19:00:00Z";
  const dogPolicy = "Ledar- och assistanshundar är välkomna, dock inte i dusch och bassängutrymmen. Förvaring av dessa hundar är också möjlig.";
  const forsgrenska = parseSection(`<main><h1>Forsgrénska badet</h1>${hours}
    <h2>För dig med funktionsnedsättning</h2><ul><li>Toalett med plats för eldriven rullstol</li><li>${dogPolicy}</li></ul></main>`,
  { id: "forsgrenska-badet", name: "Forsgrénska badet", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/forsgrenska-badet/" }, checkedAt);
  assert.equal(forsgrenska.amenities.accessible.available, true);
  assert.equal(forsgrenska.visit.notes.filter(note => note === dogPolicy).length, 1);
  assert.equal(forsgrenska.visit.notes.filter(note => note === "Toalett med plats för eldriven rullstol").length, 1);
  const skarholmen = parseSection(`<main><h1>Skärholmens simhall</h1>${hours}
    <h2>För dig som har en funktionsnedsättning</h2><ul><li>Toalett med plats för eldriven rullstol</li></ul>
    <h3>Mer om tillgängligheten</h3><div><ul><li>Duschsängar på hjul</li></ul></div></main>`,
  { id: "skarholmens-simhall", name: "Skärholmens simhall", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/skarholmens-simhall/" }, checkedAt);
  assert.ok(skarholmen.visit.notes.includes("Duschsängar på hjul"));
  assert.ok(!skarholmen.visit.notes.includes(dogPolicy));
  const item = { id: "farsta-simhall", name: "Farsta simhall", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/farsta-simhall/" };
  const html = `<main><h1>Farsta simhall</h1>${hours}<h2>För dig som har en funktionsnedsättning</h2>
    <ul><li>Tillgänglig toalett</li></ul><h2>Idrottshallen</h2><p>Toalett med plats för eldriven rullstol</p></main>`;
  const farsta = parseSection(html, item, checkedAt);
  assert.ok(farsta.visit.notes.includes("Tillgänglig toalett"));
  assert.ok(!farsta.visit.notes.includes("Toalett med plats för eldriven rullstol"));
  assert.deepEqual(farsta.amenities.accessible, { available: true, source: { url: item.url, checkedAt } });
  assert.ok(farsta.visit.links.some(link => link.url === item.url && link.title === "Tillgänglighet på anläggningen"));
  const removed = parseSection(html.replace("<li>Tillgänglig toalett</li>", ""), item, checkedAt);
  assert.ok(!removed.visit.notes.includes("Tillgänglig toalett"));
  assert.ok(!removed.visit.links.some(link => link.title === "Tillgänglighet på anläggningen"));
});

test("Stockholm applies the verified assistant admission terms to the reviewed indoor venues", async () => {
  const entry = (id, environment, directory = indoorDirectory) => ({
    item: { id, directory },
    section: { id, environment, visit: { notes: ["Meddelande"], links: [] } },
  });
  const sandsborg = entry("sandsborgsbadet", "indoor");
  const tensta = entry("tensta-simhall", "indoor");
  const central = ["beckomberga-simhall", "eriksdalsbadet", "forsgrenska-badet", "gih-badet"].map(id => entry(id, "indoor"));
  const outdoor = entry("eriksdalsbadet", "outdoor");
  const closed = entry("kronobergsbadet", "indoor");
  const unrelated = entry("farsta-simhall", "indoor");
  const entries = [sandsborg, tensta, ...central, outdoor, closed, unrelated];
  let requests = 0;
  const read = confirmed => async url => {
    assert.match(url, /delegationsbeslut-avseende-allmanna-villkorpdf\?downloadMode=open#page=2$/u);
    requests++;
    return confirmed;
  };
  await refreshStockholmSupportAdmission(entries, new Map(), undefined, read(true));
  assert.equal(requests, 1);
  for (const { section } of [sandsborg, tensta, ...central]) {
    assert.match(section.visit.notes[1], /i tjänst går in gratis mot arbetslegitimation eller intyg.*eget bad, träning, dusch eller bastu/u);
    assert.equal(section.visit.links[0].title, "Stockholms stads entrévillkor för ledsagare");
  }
  assert.deepEqual(outdoor.section.visit.notes, ["Meddelande"]);
  assert.deepEqual(closed.section.visit.notes, ["Meddelande"]);
  assert.deepEqual(unrelated.section.visit.notes, ["Meddelande"]);
  const checked = sandsborg.section;
  const prior = new Map([[checked.id, checked]]);
  const fresh = entry(checked.id, "indoor");
  await refreshStockholmSupportAdmission([fresh], prior, undefined, read(undefined));
  assert.deepEqual(fresh.section.visit, checked.visit);
  await refreshStockholmSupportAdmission([fresh], prior, undefined, read(false));
  assert.deepEqual(fresh.section.visit, { notes: ["Meddelande"], links: [] });
  assert.equal(checked.visit.notes.length, 2);
});

test("Stockholm central pools preserve their own access and reception details", () => {
  const checkedAt = "2026-12-03T19:00:00Z";
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const eriks = `<h2>För dig som har en funktionsnedsättning</h2><ul><li>Tillgänglig entré och entréhall</li></ul>
    <h3>Motionskurser för dig som har en funktionsnedsättning</h3><p>Vi erbjuder motionskurser som är anpassade för dig som har en funktionsnedsättning. Du hittar mer information och bokar kursen i Aktivitetsbokningen. Du kan också prata med oss i receptionen eller i bad- och servicedisken för att få hjälp eller tips.</p>`;
  const advice = `<h2>Bra att veta</h2><ul><li>Vi erbjuder dig med Fysisk aktivitet på recept ett gratis samtal och rundvandring i anläggningen. Boka i vår reception eller ring oss!</li>
    <li>Motionskurser för personer som har en funktionsnedsättning finns på flera av Stockholms stads simhallar. Även på Beckomberga.</li></ul>`;
  const render = (id, name) => parseSection(
    `<main><h1>${name}</h1><div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>${eriks}${advice}</main>`,
    { id, name, url: `https://motionera.stockholm/trana-gymma-simma/${id}/`, environment: "indoor" }, checkedAt).visit.notes.join(" ");
  const eriksNotes = render("eriksdalsbadet", "Eriksdalsbadet");
  assert.match(eriksNotes, /Tillgänglig entré och entréhall.*receptionen eller vid bad- och servicedisken/u);
  assert.doesNotMatch(eriksNotes, /kostnadsfritt samtal|Beckomberga simhall erbjuder/u);
  const gihNotes = render("gih-badet", "GIH-badet");
  assert.match(gihNotes, /kostnadsfritt samtal och en rundvandring per telefon eller i receptionen/u);
  assert.doesNotMatch(gihNotes, /bad- och servicedisken|Beckomberga simhall erbjuder/u);
  const beckNotes = render("beckomberga-simhall", "Beckomberga simhall");
  assert.match(beckNotes, /Beckomberga simhall erbjuder motionskurser för personer med funktionsnedsättning/u);
  assert.doesNotMatch(beckNotes, /bad- och servicedisken|kostnadsfritt samtal/u);
});

test("Stockholm keeps Sandsborg's alternative transport address and Tensta's booking conditions venue-specific", () => {
  const stamp = "2026-12-03T19:00:00Z";
  const item = (id, name) => ({ id, name, environment: "indoor", url: "https://motionera.stockholm/trana-gymma-simma/" + id + "/" });
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const page = (venue, text) => `<main><h1>${venue.name}</h1><div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>${text}</main>`;
  const sandsborg = item("sandsborgsbadet", "Sandsborgsbadet");
  const visit = "<h2>Bra att veta</h2><p>För dig som har en funktionsnedsättning och behöver tillgång till medhjälparrummet rekommenderar vi att du bokar det i förväg. Ring oss eller boka direkt i receptionen.</p>"
    + "<h2>Besöksadress</h2><ul><li>Dalens Allé 10<br>Färdtjänstadress: Åstorpsringen 36</li></ul>";
  const sandsborgSection = parseSection(page(sandsborg, visit), sandsborg, stamp);
  assert.equal(sandsborgSection.address, "Dalens Allé 10");
  assert.ok(sandsborgSection.visit.notes.includes("Ange Åstorpsringen 36 som adress för färdtjänst."));
  assert.match(sandsborgSection.visit.notes.join(" "), /bokar medhjälparrummet i förväg per telefon eller i receptionen/u);
  const tensta = item("tensta-simhall", "Tensta simhall");
  const rules = "<h3>Öppettider för kvinnosim</h3><h4>Grupp 1</h4><p>Åldersgräns 11 år.</p>"
    + "<p>Kom ihåg att hämta ut din bokningsbiljett senast 12 minuter innan passet börjar.</p>"
    + '<h4>Grupp 2</h4><p><a href="https://motionerawebbutik.stockholm.se/ticketshop/simhall">Webbutiken</a></p>'
    + "<p>Bokningen öppnar måndagen samma vecka som passet du vill gå på.</p><p>Ingen åldersgräns.</p>";
  const tenstaSection = parseSection(page(tensta, rules + visit), tensta, stamp);
  assert.match(tenstaSection.visit.notes.join(" "), /grupp 1 är för dig från 11 år.*12 minuter.*grupp 2 har ingen åldersgräns.*måndagen samma vecka/u);
  assert.ok(!tenstaSection.visit.notes.some(note => /färdtjänst|medhjälparrummet/u.test(note)));
  assert.ok(!parseSection(page(sandsborg, rules), sandsborg, stamp).visit.notes.some(note => note.includes("Kvinnosim")));
});

test("Stora Sköndal retains the swim pass, certificate and guest requirements", () => {
  const item = { id: "stora-skondals-bassangbad", name: "Stora Sköndals bassängbad", environment: "outdoor",
    url: "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/stora-skondals-bassangbad/" };
  const checkedAt = "2026-12-03T19:00:00Z";
  const html = `<main><h1>Stora Sköndals bassängbad</h1><p>Anläggningen är stängd för säsongen.</p>
    <p>Har du en funktionsnedsättning, är du välkommen att hämta ditt badkort på badet.</p>
    <h2>Fakta om anläggningen</h2><ul><li>På badet finns hjälpmedel som duschbädd, duschstolar, stolslift ner i bassängen med mera.</li>
    <li>Handikapparkering, cirka 15 platser.</li></ul>
    <h2>Bra att veta</h2><ul><li>Intyg krävs för dig som inte har en synlig funktionsnedsättning.</li>
    <li>Kortinnehavaren måste vara med vid varje badtillfälle och får ta med sig upp till fyra medföljande</li>
    <li>Tillfälliga begränsningar av en persons funktionsförmåga, som till exempel arm- eller benbrott, är inte en funktionsnedsättning.</li>
    <li>Åldersrelaterade åkommor, som till exempel artros, räknas inte som en funktionsnedsättning</li></ul></main>`;
  const section = parseSection(html, item, checkedAt);
  assert.equal(section.amenities.accessible.available, true);
  assert.deepEqual(section.visit.notes.slice(0, 3), [
    "Hämta ditt badkort på badet om du har en funktionsnedsättning.",
    "Intyg krävs för dig som inte har en synlig funktionsnedsättning.",
    "Kortinnehavaren måste vara med vid varje badtillfälle och får ta med sig upp till fyra medföljande.",
  ]);
  assert.ok(section.visit.notes.includes("Handikapparkering, cirka 15 platser."));
  assert.ok(section.visit.notes.includes("Staden undantar tillfälliga skador och åldersrelaterade åkommor när den bedömer rätten till badkort."));
  assert.ok(section.visit.links.some(link => link.url === item.url && link.title === "Badkort och tillgänglighet"));
  const updated = parseSection(html.replace("fyra medföljande", "tre medföljande"), item, checkedAt);
  assert.ok(!updated.visit.notes.some(note => note.includes("fyra medföljande")));
});

test("Stockholm outdoor pool admission notes stay with the named source section", () => {
  const stamp = "2026-12-03T19:00:00Z";
  const eriks = { id: "eriksdalsbadets-utomhusbassanger", name: "Eriksdalsbadets utomhusbassänger", environment: "outdoor",
    url: "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/eriksdalsbadets-utomhusbassanger/" };
  const nalsta = { id: "nalstabadet", name: "Nälstabadet", environment: "outdoor",
    url: "https://motionera.stockholm/trana-gymma-simma/nalstabadet/" };
  const page = (item, content) => `<main><h1>${item.name}</h1><p>Anläggningen är stängd för säsongen.</p>${content}</main>`;
  const extraFee = "<h2>Bra att veta</h2><p>Utomhusbadet är en rökfri zon, lämnas området erläggs ny avgift.</p>";
  const cityPass = "<h2>Priser</h2><p>Om du har ett kort som gäller på våra vanliga simhallar så gäller det också för Nälstabadet.</p>";
  assert.ok(parseSection(page(eriks, extraFee), eriks, stamp).visit.notes.includes("Du betalar ny entréavgift om du lämnar utebadet och går in igen."));
  assert.ok(parseSection(page(nalsta, cityPass), nalsta, stamp).visit.notes.includes("Kort som gäller på Stockholms stads vanliga simhallar gäller också på Nälstabadet."));
  assert.ok(!parseSection(page(eriks, cityPass), eriks, stamp).visit.notes.some(note => note.includes("Nälstabadet")));
  assert.ok(!parseSection(page(nalsta, extraFee), nalsta, stamp).visit.notes.some(note => note.includes("ny entréavgift")));
});

test("Stockholm diving towers need explicit hardware and Eriksdalsbadet public access", async () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const hours = `<div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>`;
  const checkedAt = "2026-12-03T19:00:00Z";
  const hogdalenUrl = "https://motionera.stockholm/trana-gymma-simma/hogdalens-simhall/";
  const hogdalen = parseSection(`<main><h1>Högdalens simhall</h1>${hours}
    <h2>Fakta om anläggningen</h2><ul><li>25-metersbassäng 1,2–3,80 meter djup, 27 grader</li>
    <li>Undervisningsbassäng 0,7–0,9 meter djup, 28 grader</li><li>Hopptorn på 3 meter</li></ul></main>`,
  { id: "hogdalens-simhall", name: "Högdalens simhall", environment: "indoor", url: hogdalenUrl }, checkedAt);
  assert.deepEqual(hogdalen.amenities.divingTower, { available: true, source: { url: hogdalenUrl, checkedAt } });
  assert.deepEqual(hogdalen.pools.map(pool => pool.name), ["25-metersbassäng", "Undervisningsbassäng"]);

  const url = "https://motionera.stockholm/trana-gymma-simma/eriksdalsbadet/";
  const poolsUrl = url + "bassanger/";
  const item = { id: "eriksdalsbadet", name: "Eriksdalsbadet", environment: "indoor", url };
  const venue = `<main><h1>Eriksdalsbadet</h1>${hours}</main>`;
  const publicHours = "Allmänheten har tillgång till simhoppsbassängen på söndagar mellan klockan 12.00 och 14.00.";
  const access = note => `<main><h2>Hoppbassängen</h2><ul><li>${note}</li></ul></main>`;
  const evidence = async () => "<main><h1>Eriksdalsbadet</h1><ul><li>Hoppbassäng med hopptorn</li></ul></main>";
  const trySource = async (_source, run) => run();
  const publicTower = parseSection(venue, item, checkedAt, { poolsUrl, poolsHtml: access(publicHours) });
  await refreshStockholmFacilityAmenities(publicTower, undefined, evidence, trySource, checkedAt);
  assert.equal(publicTower.amenities.divingTower?.available, true);
  assert.deepEqual(publicTower.visit.notes, [publicHours,
    "Svensk Simidrott anger fyra sviktar på 1 meter, tre sviktar på 3 meter och plattformar på 3, 5, 7,5 och 10 meter."]);
  assert.ok(publicTower.visit.links.some(link => link.url.startsWith("https://www.swiss-aquatics.ch/")));
  const unavailable = parseSection(venue, item, checkedAt, { poolsUrl, priorPoolNotes: publicTower.visit.notes });
  assert.deepEqual(unavailable.visit.notes, publicTower.visit.notes.slice(1));

  const clubOnly = parseSection(venue, item, checkedAt, { poolsUrl, poolsHtml: access("Bassängen är bokad av föreningar.") });
  await refreshStockholmFacilityAmenities(clubOnly, publicTower, evidence, trySource, checkedAt);
  assert.equal(clubOnly.amenities.divingTower, undefined);
});

test("Forsgrénska badet keeps the 27 degree reading on the main pool", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const floors = "Två undervisningsbassänger med höj- och sänkbara bottnar.";
  const html = `<main><h1>Forsgrénska badet</h1><div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>
    <h2>Fakta om anläggningen</h2><ul><li>En 25-metersbassäng, djup 1,2 meter–3 meter. Temperatur 27 grader.</li><li>${floors}</li></ul></main>`;
  const item = { id: "forsgrenska-badet", name: "Forsgrénska badet", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/forsgrenska-badet/" };
  const section = parseSection(html, item, "2026-12-03T19:00:00Z");
  assert.deepEqual(section.pools.map(pool => [pool.kind, pool.quantity, pool.temperature]),
    [["lap", undefined, [27, 27]], ["teaching", 2, undefined]]);
  assert.ok(section.visit.notes.includes(floors));
});

test("Stockholm sauna evidence fills only gaps at the named indoor facilities", async () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const checkedAt = "2026-12-03T20:00:00Z";
  const parse = async (id, facts = "", environment = "indoor", lead = "") => {
    const section = parseSection(`<main><h1>${id}</h1>${lead}
      <div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>
      <h2>Fakta om anläggningen</h2><ul><li>Gym.</li>${facts}</ul></main>`,
    { id, name: id, environment, url: `https://motionera.stockholm/trana-gymma-simma/${id}/` }, checkedAt);
    const unexpectedFetch = () => assert.fail("The reviewed sauna evidence needs no live request");
    await refreshStockholmFacilityAmenities(section, undefined, unexpectedFetch, unexpectedFetch, checkedAt);
    return section.amenities;
  };

  const sandsborg = await parse("sandsborgsbadet");
  assert.equal(sandsborg.sauna.available, true);
  assert.match(sandsborg.sauna.source.url, /konstruktion-sandsborgsbadetpdf\?downloadMode=open#page=27$/u);
  assert.ok(sandsborg.sauna.source.checkedAt < checkedAt);
  assert.equal(sandsborg.gym.available, true);
  const skarholmen = await parse("skarholmens-simhall");
  assert.equal(skarholmen.sauna.available, true);
  assert.match(skarholmen.sauna.source.url, /verksamhetsberattelse-2025-for-fastighetsnamndenpdf\?downloadMode=open#page=69$/u);
  assert.deepEqual((await parse("husbybadet")).sauna, { available: null });
  assert.deepEqual((await parse("sandsborgsbadet", "<li>Ingen bastu.</li>")).sauna, { available: false });
  assert.deepEqual((await parse("sandsborgsbadet", "<li>Två bastur.</li>")).sauna, { available: true, count: 2 });
  assert.deepEqual((await parse("sandsborgsbadet", "", "outdoor")).sauna, { available: null });
  const closed = await parse("sandsborgsbadet", "", "indoor", "<p>Simhallen är stängd för renovering.</p>");
  assert.deepEqual(closed.sauna, { available: null });
});

test("Stockholm visitor offers use the named café and booking evidence", async () => {
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const hours = `<div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${weekdays
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("")}</dl></div>`;
  const checkedAt = "2026-12-03T19:30:00Z";
  const parse = (id, body, environment = "indoor") => parseSection(`<main><h1>${id}</h1>${hours}${body}</main>`,
    { id, name: id, environment, url: `https://motionera.stockholm/trana-gymma-simma/${id}/` }, checkedAt);
  const accordion = (heading, body) => `<button class="accordion-item__header"><span class="accordion-item__title">${heading}</span></button>
    <div class="accordion-item__body">${body}</div>`;
  const maintenance = "https://motionera.stockholm/trana-gymma-simma/eriksdalsbadet/fragor-och-svar-om-eriksdalsbadets-renovering/";
  const eriksBody = `<a href="${maintenance}">Frågor och svar</a>${accordion("Besök av grupper och skolor",
    '<p>Besök av grupper och skolor förbokas via e-post till: <a href="mailto:skolbokning.eriksdalsbadet@stockholm.se">E-post</a></p>')}`;
  const eriks = parse("eriksdalsbadet", eriksBody);
  assert.match(eriks.visit.notes[0], /skolbokning\.eriksdalsbadet@stockholm\.se/u);
  const cafeEvidence = answer => `<main><h1>Frågor och svar om underhållsarbeten på Eriksdalsbadet</h1>${accordion(
    "Kommer jag kunna köpa fika, frukt eller dricka i caféet under underhållsarbetena?", `<p>${answer}</p>`)}</main>`;
  const trySource = async (_url, run) => run();
  await refreshStockholmFacilityAmenities(eriks, undefined, async url => {
    assert.equal(url, maintenance);
    return cafeEvidence("Ja, cafeterian kommer att vara öppen under underhållsarbetet.");
  }, trySource, checkedAt);
  assert.deepEqual(eriks.amenities.cafe, { available: true, source: { url: maintenance, checkedAt } });
  const changed = parse("eriksdalsbadet", eriksBody);
  await refreshStockholmFacilityAmenities(changed, eriks, async () => cafeEvidence("Nej, cafeterian kommer vara stängd."), trySource, checkedAt);
  assert.equal(changed.amenities.cafe, undefined);
  const outage = parse("eriksdalsbadet", eriksBody);
  await refreshStockholmFacilityAmenities(outage, eriks, undefined, async () => undefined, "2026-12-04T19:30:00Z");
  assert.deepEqual(outage.amenities.cafe, eriks.amenities.cafe);

  for (const [id, name] of [["akeshovs-simhall", "Café Mirbaz"], ["farsta-simhall", "Farstabaren"]]) {
    const section = parse(id, "");
    assert.equal(section.amenities.cafe.available, true);
    assert.match(section.amenities.cafe.source.url, /kioskvaltaren-final\.pdf#page=31$/u);
    assert.equal(section.visit.notes[0], `${name} finns i anläggningen.`);
    assert.equal(parse(id, "", "outdoor").amenities.cafe, undefined);
  }

  const groupEmail = '<a href="mailto:husbybadet.idrott@stockholm.se">E-post</a>';
  const husby = parse("husbybadet", accordion("Föranmäl ert gruppbesök",
    `<p>När ni ska besöka oss med en grupp ska ni alltid föranmäla besöket.</p><p>${groupEmail}</p>`));
  assert.match(husby.visit.notes[0], /husbybadet\.idrott@stockholm\.se/u);
  assert.deepEqual(parse("husbybadet", accordion("Konferensbokning", `<p>${groupEmail}</p>`)).visit.notes, []);

  const url = "https://motionerawebbutik.stockholm.se/ticketshop/simhall";
  const webShop = `<ul><li><a href="${url}">Boka plats på simhall, webbutiken</a></li></ul>`;
  const tensta = parse("tensta-simhall", `<h3>Öppettider för kvinnosim</h3><h4>Grupp 2</h4>${webShop}`);
  assert.deepEqual(tensta.visit.links, [{ title: "Boka kvinnosim (grupp 2)", url }]);
  assert.deepEqual(tensta.booking, tensta.visit.links);
  assert.deepEqual(parse("tensta-simhall", `<h3>Öppettider för alla</h3>${webShop}`).visit.links, []);
});

test("Stockholm lane inventory supplements the matching published lap pools", () => {
  const checkedAt = "2026-12-03T19:21:55Z";
  const id = "akeshovs-simhall";
  const item = { id, name: "Åkeshovs simhall", environment: "indoor",
    url: `https://motionera.stockholm/trana-gymma-simma/${id}/` };
  const page = facts => `<main><h1>Åkeshovs simhall</h1><p>Anläggningen är stängd tills vidare.</p>
    <h2>Fakta om anläggningen</h2><ul>${facts.map(fact => `<li>${fact}</li>`).join("")}</ul></main>`;
  const facts = ["25-metersbassäng 1: Djup 1,2–3,5 meter, temperatur 27 grader.",
    "25-metersbassäng 2: Djup 1,2–1,8 meter, temperatur 27 grader.", "Undervisningsbassäng 1: Temperatur 29 grader."];
  const { pools } = parseSection(page(facts), item, checkedAt);
  assert.deepEqual(pools.map(pool => pool.lanes), [6, 6, undefined]);
  assert.match(pools[0].lanesSource.url, /^https:\/\/meetingspublic\.stockholm\.se\/.*#page=23$/u);
  assert.equal(parseSection(page(facts.slice(1)), item, checkedAt).pools[0].lanes, undefined);
});

test("Stockholm pools use the teaching length and the mixed lap use published by the city", () => {
  const checkedAt = "2026-12-03T19:21:55Z";
  const vastertorp = parseSection(`<main><h1>Västertorps simhall</h1><p>Anläggningen är stängd tills vidare.</p>
    <p>Vi har en 25-metersbassäng för både motionssim och lek, en 12-meters undervisningsbassäng och ett gym.</p>
    <h2>Fakta om anläggningen</h2><ul><li>25-metersbassäng, 1,2–3,8 meter djup.</li>
    <li>Undervisningsbassäng, 0,8–0,97 meter djup. Temperatur 28 grader.</li></ul></main>`, {
    id: "vastertorps-simhall", name: "Västertorps simhall", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/",
  }, checkedAt);
  assert.equal(vastertorp.pools.find(pool => pool.kind === "teaching").length, 12);
  const eriksdal = parseSection(`<main><h1>Eriksdalsbadets utomhusbassänger</h1><p>Anläggningen är stängd för säsongen.</p>
    <h2>Fakta om anläggningen</h2><ul><li>50-metersbassäng avsedd för motionssim och lek, djup 190 cm</li>
    <li>Plaskdamm, djup 25 cm</li></ul></main>`, {
    id: "eriksdalsbadets-utomhusbassanger", name: "Eriksdalsbadets utomhusbassänger", environment: "outdoor",
    url: "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/eriksdalsbadets-utomhusbassanger/",
  }, checkedAt);
  assert.deepEqual(eriksdal.pools.map(pool => [pool.length, pool.kind]), [[50, "lap"], [undefined, "leisure"]]);
});

test("Stockholm visitor facts distinguish springboards and stairs-only swimming floor access", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const hours = `<div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl>`;
  const checkedAt = "2026-12-03T19:00:00Z";
  const towerHours = "Hopptornet är öppet på lördagar 12.30–15.00.";
  const vastertorp = {
    id: "vastertorps-simhall", name: "Västertorps simhall", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/vastertorps-simhall/",
  };
  const html = `<main><h1>Västertorps simhall</h1>${hours}<p>${towerHours}</p></div>
    <h2>Fakta om anläggningen</h2><ul><li>Hopptorn på 5 meter.</li></ul>
    <h2>Tillgänglighet</h2><ul><li>Entré och entréhall för rullstolsburen</li><li>Toalett med plats för eldriven rullstol (i entrén)</li></ul>
    <h3>Mer om tillgängligheten</h3><p>Simhallen ligger på ett helt separat plan, utan hiss eller ramp.</p></main>`;
  const parsed = parseSection(html, vastertorp, checkedAt);
  assert.deepEqual(parsed.amenities.accessible, { available: false, source: { url: vastertorp.url, checkedAt } });
  assert.match(parsed.visit.notes[0], /annat plan utan hiss eller ramp\. Entrén har anpassad toalett\./u);
  assert.ok(parsed.visit.links.some(link => link.url === vastertorp.url && link.title === "Tillgänglighet på anläggningen"));
  assert.ok(parsed.visit.notes.includes(towerHours));
  assert.equal(parseSection(html.replace("utan hiss eller ramp", "med hiss"), vastertorp, checkedAt).amenities.accessible.available, true);

  const boards = `<main><h1>GIH-badet</h1>${hours}</div>
    <h2>Fakta om anläggningen</h2><ul><li>Sviktbrädor, på en och tre meters höjd.</li></ul></main>`;
  const gih = parseSection(boards, {
    id: "gih-badet", name: "GIH-badet", environment: "indoor", url: "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
  }, checkedAt);
  assert.deepEqual(gih.amenities.divingTower, {
    available: true, source: { url: "https://thatsup.se/stockholm/aktivitet/gih-badet", checkedAt: "2026-12-28T00:29:08Z" },
  });
  assert.equal(parseSection(boards.replace("GIH-badet", vastertorp.name), vastertorp, checkedAt).amenities.divingTower, undefined);
  assert.ok(gih.visit.notes.includes("Sviktbrädor, på en och tre meters höjd."));
});

test("Järvabadet supplements the three listed pools with as-built dimensions", () => {
  const inventory = "Badet har tre bassänger, en motionsbassäng, en undervisningsbassäng och en plaskpool";
  const html = `<main><h1>Järvabadet</h1><p>Anläggningen är stängd för säsongen.</p>
    <h2>Tillgänglighet</h2><ul><li>Entré och entréhall för rullstolsburen</li></ul>
    <h2>Fakta om anläggningen</h2><ul><li>${inventory}</li><li>Motionsbassängen är 0,9–1,8 meter djup</li>
    <li>Undervisningsbassängen är 0,7–0,9 meter djup</li></ul></main>`;
  const item = { id: "jarvabadet", name: "Järvabadet", environment: "outdoor",
    url: "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/jarvabadet/" };
  const checkedAt = "2026-12-03T19:00:00Z";
  const section = parseSection(html, item, checkedAt);
  assert.deepEqual(section.pools, [
    { name: "Motionsbassängen", kind: "lap", length: 25 },
    { name: "Undervisningsbassängen", kind: "teaching", length: 12.5 },
    { name: "Plaskpool", kind: "leisure", length: 13 },
  ]);
  assert.equal(section.poolCount, 3);
  assert.match(section.visit.notes[0], /delad med en fast vägg/u);
  assert.match(section.visit.notes[1], /12 × 13 meter/u);
  assert.ok(section.visit.notes.includes("Motionsbassängen. Djup 0,9–1,8 meter."));
  assert.ok(section.visit.notes.includes("Undervisningsbassängen. Djup 0,7–0,9 meter."));
  assert.ok(section.visit.notes.includes("Den grundare delen av stora bassängen är 25 × 20 meter och 0,7–0,9 meter djup."));
  assert.ok(section.visit.notes.includes("Undervisningsbassängen är 12,5 × 12,5 meter."));
  assert.match(section.visit.links[0].url, /slutredovisningpdf-85165/u);
  assert.ok(section.visit.notes.includes("Ramper förbinder badområdets olika nivåer och det finns flexomklädningsrum."));
  assert.ok(section.visit.notes.includes("Den största bassängen har en trappa anpassad för rullstolsburna."));
  assert.match(section.visit.links[1].url, /slutredovisningpdf-85165\?downloadMode=open#page=6$/u);
  assert.equal(section.visit.links[2].url, "https://www.aix.se/2020/05/jarvabadet-star-klart/");
  assert.match(section.visit.links[3].url, /slutredovisningpdf-85165\?downloadMode=open#page=3$/u);
  const withoutAccessEvidence = parseSection(html.replace("Entré och entréhall för rullstolsburen", "Bemannad reception"), item, checkedAt);
  assert.ok(!withoutAccessEvidence.visit.notes.some(note => note.includes("trappa anpassad för rullstolsburna")));
  assert.match(section.closure?.text ?? "", /stängd för säsongen/u);
  assert.equal(parseSection(html.replace(inventory, "Badet har två bassänger"), item, checkedAt).pools[0].length, undefined);
  assert.equal(parseSection(html, { ...item, id: "other" }, checkedAt).pools[0].length, undefined);
  const photo = "/optimized/serviceunitspage/filer/hitta/6187e272-9fc9-48a3-975f-9f5e7a9ef362.jpeg";
  const withPhoto = parseSection(html.replace("</main>", `<img src="${photo}"></main>`), item, checkedAt).pools[0];
  assert.equal(withPhoto.lanes, 8);
  assert.equal(withPhoto.lanesSource.url, new URL(photo, item.url).href);
});

test("list notice dates preserve separate events and the published maintenance duration", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const html = `<main><h1>Forsgrénska badet</h1><div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>
    <h2>Vi stänger tidigare den 9 och 13 december</h2><p>Onsdagen 9 och söndagen 13 december stänger hela vår anläggning redan klockan 16.00 på grund av ett evenemang.</p></main>`;
  const { notices } = parseSection(html, { id: "forsgrenska-badet", name: "Forsgrénska badet", url: "https://motionera.stockholm/forsgrenska-badet/" }, "2026-12-02T08:00:00Z");
  assert.deepEqual(notices.map(({ from, to }) => [from, to]), [["2026-12-09", "2026-12-09"], ["2026-12-13", "2026-12-13"]]);
  const entries = indoorNotices(new Map([["eriksdalsbadet", ["2026-11-13 Hiss upp till switch-sal avstängd ca 2 veckor."]]]), { name: "Eriksdalsbadet" }, 2026);
  assert.deepEqual(entries.map(({ from, to }) => [from, to]), [["2026-11-13", "2026-11-26"]]);
});

test("Stockholm late-opening notices limit all venue hours only on the confirmed date", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<li>${day}: 12.00–21.00</li>`).join("");
  const url = "https://motionera.stockholm/trana-gymma-simma/sandsborgsbadet/";
  const item = { id: "sandsborgsbadet", name: "Sandsborgsbadet", environment: "indoor", url };
  const text = "Måndag 14 december öppnar Sandsborgsbadet först klockan 15.00 på grund av en personalutbildning.";
  const parse = (message, stamp = "2026-12-03T19:00:00Z") => parseSection(`<main><h1>Sandsborgsbadet</h1>
    <div><h2>Öppettider</h2><button class="accordion-item__header">
    <span class="accordion-item__title">Simhall och gym (ordinarie tider)</span></button>
    <div class="accordion-item__body"><ul>${rows}</ul></div></div>
    <h2>Vi öppnar senare måndag 14 december</h2><p>${message}</p></main>`, item, stamp);
  const date = "2026-12-14";
  const section = parse(text);
  assert.deepEqual(section.notices, [{ text, url, from: date, to: date }]);
  assert.deepEqual(section.exceptions, [{ from: date, to: date, floor: 900 }]);
  assert.deepEqual(section.hours.map(group => group.kind), ["swim", "gym"]);
  for (const group of section.hours) {
    assert.deepEqual(publicHoursFor(section, group, date), [{ start: 900, end: 1260 }]);
    assert.deepEqual(publicHoursFor(section, group, "2026-12-07"), [{ start: 720, end: 1260 }]);
  }
  const venue = { ...facility(item.id), sections: [section] };
  assert.ok(isCatalogue({ ...fixture, facilities: [venue] }));
  const now = new Date(section.sources.hours.checkedAt);
  assert.equal(availability(venue, now, true, [section], { date, minute: 899 }).start, 900);
  assert.equal(availability(venue, now, true, [section], { date, minute: 900 }).kind, "open");
  assert.deepEqual(parse(text, "2027-01-03T19:00:00Z").exceptions, []);
  assert.deepEqual(parse(text.replace("öppnar Sandsborgsbadet", "öppnar undervisningsbassängen")).exceptions, []);
  assert.deepEqual(parse(text.replace("15.00", "15.99")).exceptions, []);
});

test("Farsta confirms its public sauna separately from the pool maintenance closure", () => {
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<dt>${day}</dt><dd>06.00–21.00</dd>`).join("");
  const message = "Gymmet, gruppträning (utom vattenträning), omklädningsrum, dusch och bastu är igång precis som vanligt.";
  const html = `<main><h1>Farsta simhall</h1><div><h2>Öppettider</h2><dl class="regular-opening-hours-list">${rows}</dl></div>
    ${"<p>Ordinarie öppettider visas ovan.</p>".repeat(8)}
    <h2>Bassängerna stängda 11–31 januari</h2><p>Den 11–31 januari 2027 håller vi alla bassänger stängda för underhåll.</p>
    <p>${message}</p></main>`;
  const item = { id: "farsta-simhall", name: "Farsta simhall", url: "https://motionera.stockholm/trana-gymma-simma/farsta-simhall/" };
  const checkedAt = "2026-12-03T19:00:00Z";
  const section = parseSection(html, item, checkedAt);
  assert.deepEqual(section.amenities.sauna, { available: true, source: { url: item.url, checkedAt } });
  assert.deepEqual(section.exceptions, [{ from: "2027-01-11", to: "2027-01-31", kind: "swim", intervals: [] }]);
  assert.equal(parseSection(html.replace(message, "Bastun är stängd."), item, checkedAt).amenities.sauna.available, null);
  assert.equal(parseSection(html, { ...item, id: "other" }, checkedAt).amenities.sauna.available, null);
});

test("Stockholm availability honors an indefinite whole-venue closure and the next verified reopening", () => {
  const now = new Date("2026-07-07T10:00:00Z");
  const closure = "2026-07-07 Simhallen är stängd tills vidare för reparation.";
  const closed = openTestVenue(now);
  const [section] = closed.sections;
  const status = text => indoorNotices(new Map([["aby", [text]]]), closed, 2026);
  applyIndoorStatus(section, status(closure), now.toISOString());
  assert.equal(section.closure?.from, "2026-07-07");
  assert.equal(availability(closed, now, true).kind, "closed");
  assert.equal(hoursFor(section, section.hours[0], "2026-07-06").length, 1);
  const fallback = openTestVenue(new Date("2026-07-07T11:00:00Z"));
  const [fallbackSection] = fallback.sections;
  applyIndoorStatus(fallbackSection, undefined, "2026-07-07T11:00:00Z", { ...section, closure: undefined });
  assert.equal(fallbackSection.sources.status.checkedAt, now.toISOString());
  assert.equal(availability(fallback, new Date("2026-07-07T11:00:00Z"), true).kind, "closed");
  assert.equal(availability(fallback, new Date("2026-07-07T14:00:00Z"), true).kind, "unconfirmed");
  const reopened = openTestVenue(now);
  applyIndoorStatus(reopened.sections[0], [], now.toISOString(), section);
  assert.equal(availability(reopened, now, true).kind, "open");
  const partial = openTestVenue(now);
  applyIndoorStatus(partial.sections[0], status("2026-07-07 En bassäng i simhallen är stängd tills vidare."), now.toISOString());
  assert.equal(partial.sections[0].closure, undefined);
  assert.equal(availability(partial, now, true).kind, "open");
});

test("the dated Högdalen sauna disruption leaves swimming open", () => {
  const now = new Date("2026-12-03T10:00:00Z");
  const venue = openTestVenue(now);
  const [section] = venue.sections;
  const item = { name: "Högdalens simhall" };
  const notice = "2026-12-01 Elfel i basturna som gör att temperaturen har sjunkit. Felanmälan skickad.";
  const source = "https://sites.google.com/view/statussimhallarna/";
  const checkedAt = now.toISOString();
  const hoursSource = section.sources.hours;
  section.amenities.sauna = { available: true, source: section.sources.facts };
  const entries = indoorNotices(new Map([["hogdalenssimhall", [notice]]]), item, 2026);
  applyIndoorStatus(section, entries, checkedAt);
  assert.deepEqual(section.notices, [{ text: notice, url: source, from: "2026-12-01", ongoing: true }]);
  assert.equal(visitDisruption(section, section.notices[0], "2026-11-30"), false);
  assert.equal(visitDisruption(section, section.notices[0], "2026-12-03"), true);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.closure, undefined);
  assert.deepEqual(section.exceptions, []);
  assert.equal(section.sources.hours, hoursSource);
  assert.equal(availability(venue, now, true).kind, "open");
});

test("a missing Stockholm status feed keeps only its closures and prefers fresh venue hours for overlapping dates", () => {
  const now = new Date("2026-07-07T10:00:00Z");
  const prior = openTestVenue(now);
  const notices = indoorNotices(new Map([["aby", [
    "7 juli Omklädningsrummet är stängt för underhåll.",
    "9 juli – Simhallen stängd till 11 juli på grund av underhåll.",
  ]]]), prior, 2026);
  prior.sections[0].exceptions.push({ from: "2026-07-07", to: "2026-07-07", kind: "swim", intervals: [] });
  applyIndoorStatus(prior.sections[0], notices, now.toISOString());
  const later = new Date("2026-07-07T11:00:00Z");
  const current = openTestVenue(later);
  const [section] = current.sections;
  const publicSwim = section.hours.find(group => group.kind === "swim");
  const intervals = [{ start: 660, end: 960 }];
  const reopened = { from: "2026-07-09", to: "2026-07-09", kind: "swim", intervals };
  section.exceptions.push(reopened);
  applyIndoorStatus(section, undefined, later.toISOString(), prior.sections[0]);
  assert.equal(section.sources.status.checkedAt, now.toISOString());
  assert.equal(section.notices.length, 2);
  assert.deepEqual(section.exceptions, [{ from: "2026-07-09", to: "2026-07-11", intervals: [] }, reopened]);
  assert.equal(availability(current, later, true).kind, "open");
  assert.deepEqual(hoursFor(section, publicSwim, "2026-07-09"), intervals);
  assert.deepEqual(hoursFor(section, publicSwim, "2026-07-10"), []);
});

test("Stockholm status recognizes date-prefixed closures without extending partial closures to the whole venue", () => {
  const now = new Date("2026-12-02T10:00:00Z");
  const cases = [
    ["9 december–11 december: Simhallen är stängd för tävling.", "2026-12-09", "2026-12-11"],
    ["Den 9 december är simhallen stängd för tävling.", "2026-12-09", "2026-12-09"],
    ["Lördag 12 december håller simhallen stängt för tävling.", "2026-12-12", "2026-12-12"],
    ["Den 9 december är en del av simhallen stängd för tävling."],
  ];
  for (const [notice, from, to] of cases) {
    const venue = openTestVenue(now);
    const [section] = venue.sections;
    const entries = indoorNotices(new Map([["aby", [notice]]]), venue, 2026);
    applyIndoorStatus(section, entries, now.toISOString());
    assert.deepEqual(section.exceptions, from ? [{ from, to, intervals: [] }] : [], notice);
    assert.equal(section.notices.length, 1, notice);
  }
});

test("official contact details strip email obfuscation and exclude booking links", () => {
  const $ = load(`<main><a href="mailto:booking@stockholm.se">Boka</a><dl><dt>Telefon</dt><dd><a href="tel:0850840250">Telefon 08-508 40 250</a></dd>
    <dt>E-post</dt><dd><a href="mailto:eriksdalsbadet@%E2%80%8Bstockholm.se">E-post</a></dd></dl>
    <a href="https://www.facebook.com/Eriksdalsbadet/">Facebook</a></main>`);
  assert.deepEqual(parseContact($, $("main"), "https://motionera.stockholm/"), {
    phone: "08-508 40 250", email: "eriksdalsbadet@stockholm.se", facebook: "https://www.facebook.com/Eriksdalsbadet/", source: "https://motionera.stockholm/",
  });
  const phone = load('<main><a href="tel:4626122244026122244467035277590703527759"></a>'
    + '<a href="tel:+4626122244">026-12 22 44</a><a href="tel:+46703527759">070-352 77 59</a></main>');
  assert.equal(parseContact(phone, phone("main"), "https://www.gavle.se/").phone, "026-12 22 44");
  const split = load('<main><p><a href="tel:0411-577337">0411-57 73 3</a>7 <br><a href="mailto:ystadarena.bad@ystad.se">Mejla</a></p></main>');
  assert.equal(parseContact(split, split("main"), "https://ystad.se/").phone, "0411-57 73 37");
  split("a[href^='tel:']").attr("href", "tel:0411-577338");
  assert.equal(parseContact(split, split("main"), "https://ystad.se/").phone, "0411-57 73 3");
});

test("Stockholm's seasonal directory covers an expired facility closure across New Year", () => {
  const url = outdoorDirectory + "utomhusbassang/alvsjobadet/";
  const item = { id: "alvsjobadet", name: "Älvsjöbadet", environment: "outdoor", url };
  const text = "Nu är alla våra utomhusbassänger stängda. Välkommen in till våra simhallar istället!";
  const sourceNotice = outdoorLandingClosure(`<main><p>${text}</p></main>`);
  const page = "<main><h1>Älvsjöbadet</h1><p>Badet renoveras och är stängt under säsongen 2026.</p></main>";
  const section = parseSection(page, item, "2026-12-31T10:00Z");
  applyOutdoorDirectoryClosure(section, sourceNotice, "2026-12-31");
  assert.deepEqual(section.closure, { text: "Badet renoveras och är stängt under säsongen 2026.", url, to: "2026-12-31" });
  applyOutdoorDirectoryClosure(section, sourceNotice, "2027-01-01");
  assert.deepEqual(section.closure, { text, url: outdoorDirectory });
  const planned = { id: item.id, closure: { text: "Stängt för renovering. Planerad öppning sommaren 2027.", url } };
  applyOutdoorDirectoryClosure(planned, sourceNotice, "2027-01-01");
  assert.equal(planned.closure.url, url);
  for (const id of ["nalstabadet", "nalstabadet-outdoor-directory"]) {
    const yearRound = { id };
    applyOutdoorDirectoryClosure(yearRound, sourceNotice, "2027-01-01");
    assert.equal(yearRound.closure, undefined);
  }
});

test("Stockholm outdoor pool contacts select a named visitor card", () => {
  const box = (name, role, fields) => `<li class="unit-contact"><p class="unit-contact__title">${role}</p>
    <h3 class="unit-contact__name">${name}</h3><dl class="contact-info-list">${fields}</dl></li>`;
  const email = address => `<dt>E-post</dt><dd><a href="mailto:${address}">${address}</a></dd>`;
  const phone = '<dt>Telefon</dt><dd><a href="tel:0850842005">08-508 42 005</a></dd>';
  const unrelated = box("En annan simhall", "", email("other@example.org") + phone)
    + box("Namn", "Enhetschef", email("manager@example.org"));
  const parse = (id, name, cards) => parseSection(
    `<main><h1>${name}</h1><p>Anläggningen är stängd för säsongen.</p>${email("bookings@example.org")}</main>
      <aside><div id="contact"><ul>${cards}</ul></div></aside><footer>${email("city@example.org")}</footer>`,
    { id, name, environment: "outdoor", url: `https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/${id}/` },
    "2026-12-03T08:30:00Z");
  const hagersten = parse("hagerstensbadet", "Hägerstensbadet", unrelated + box("Hägerstens bassängbad", "", phone));
  assert.equal(hagersten.contact?.phone, "08-508 42 005");
  assert.equal(hagersten.contact?.email, undefined);
  const jarva = parse("jarvabadet", "Järvabadet", box("Järvabadet, reception", "", email("pool@example.org")) + unrelated);
  assert.equal(jarva.contact?.email, "pool@example.org");
  assert.equal(jarva.contact?.phone, undefined);
  assert.equal(parse("jarvabadet", "Järvabadet", unrelated).contact, undefined);
});

test("Stockholm indoor pool contacts exclude booking and cafe links", () => {
  const item = { id: "eriksdalsbadet", name: "Eriksdalsbadet", environment: "indoor",
    url: "https://motionera.stockholm/trana-gymma-simma/eriksdalsbadet/" };
  const page = '<main><h1>Eriksdalsbadet</h1><p>Anläggningen är stängd för säsongen.</p>'
    + '<a href="mailto:school@example.org">Skolbokning</a><a href="tel:081234567">Café</a>';
  const reception = '<dl class="contact-info-list"><dt>Telefon</dt><dd>08-508 40 250</dd></dl>';
  const parse = contact => parseSection(page + contact + "</main>", item, "2026-12-03T08:30:00Z").contact;
  assert.equal(parse(reception)?.phone, "08-508 40 250");
  assert.equal(parse(reception)?.email, undefined);
  assert.equal(parse(""), undefined);
});

test("Vällingby's renovation uses the more recent city update and keeps planned pools outside the inventory", async () => {
  const project = "https://vaxer.stockholm/projekt/vallingby/renovering-av-vallingby-sim--och-idrottshall/";
  const item = { id: "vallingby-simhall", name: "Vällingby simhall", environment: "indoor", url: "https://motionera.stockholm/trana-gymma-simma/vallingby-simhall/" };
  const stamp = "2026-12-03T08:30:00Z";
  const section = date => parseSection('<main><h1>Vällingby simhall (stängd för renovering)</h1><p>Simhallen har stängt. Vi räknar med att öppna igen i augusti 2028.</p>' +
    '<h3>Nälstabadet tar över verksamheten</h3><ul><li>50-metersbassäng</li></ul><a href="' + project + '">Renovering av Vällingby simhall</a>' +
    '<p class="last-updated"><time datetime="' + date + '"></time></p></main>', item, stamp);
  const timeline = '<h2>Preliminär tidsplan</h2><p>Projektet hade byggstart 2025. Just nu pågår en upphandling vilket gör det svårt att uppskatta en tid för färdigställande. Vi återkommer kring detta längre fram.</p>';
  const projectHtml = '<link rel="canonical" href="' + project + '"><main><h2>Renoveringen och ombyggnaden innebär:</h2><ul><li>En ny undervisningsbassäng byggs.</li></ul>' +
    timeline + '<h2>Aktuell information för dig som besökare</h2><p>Anläggningen är stängd under renoveringstiden.</p>' +
    '<p class="last-updated"><time datetime="2026-02-26"></time></p></main>';
  const trySource = async (url, run) => { assert.equal(url, project); return run(); };
  const old = section("2025-06-09");
  old.notices.push({ ...old.closure, url: "https://sites.google.com/view/statussimhallarna/" });
  await refreshStockholmRenovation(old, undefined, () => projectHtml, trySource, stamp);
  assert.deepEqual(old.closure, { text: "Stängt för renovering. Staden har ännu inget nytt öppningsdatum.", url: project });
  assert.deepEqual(old.pools, []);
  assert.equal(old.poolCount, undefined);
  assert.match(old.visit.notes[0], /planeras en 25-metersbassäng och två undervisningsbassänger med höj- och sänkbar botten/u);
  assert.equal(old.visit.links[0].url, project);
  assert.match(old.visit.links[1].url, /^https:\/\/meetingspublic\.stockholm\.se\/.*mote-2024-09-23/u);
  assert.deepEqual(old.notices, []);
  const outage = section("2025-06-09");
  await refreshStockholmRenovation(outage, old, undefined, async () => undefined, "2026-12-03T09:00:00Z");
  assert.deepEqual(outage.closure, old.closure);
  assert.deepEqual(outage.sources.details, old.sources.details);
  const newer = section("2026-10-01");
  await refreshStockholmRenovation(newer, old, () => projectHtml, trySource, stamp);
  assert.equal(newer.closure.url, item.url);
  const withdrawn = section("2025-06-09");
  await refreshStockholmRenovation(withdrawn, old, () => projectHtml.replace(timeline, ""), trySource, stamp);
  assert.equal(withdrawn.closure.url, item.url);
});

test("Älvsjöbadet uses the city’s explicit seasonal reopening plan without publishing opening hours", async () => {
  const project = "https://vaxer.stockholm/projekt/bandhagen/alvsjobadet-renoveras/";
  const item = { id: "alvsjobadet", name: "Älvsjöbadet", environment: "outdoor",
    url: "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/alvsjobadet/" };
  const stamp = "2026-12-03T08:30:00Z";
  const heading = "<main><h1>Älvsjöbadet</h1><p>Badet renoveras och är stängt 2026. Välkommen till våra andra bassänger.</p>"
    + '<p>Badet renoveras och är stängt under säsongen 2026.</p><p class="last-updated"><time datetime="2026-05-05"></time></p>';
  const siteHtml = heading + `<p><a href="${project}">Älvsjöbadet renoveras</a></p></main>`;
  const site = parseSection(siteHtml, item, stamp);
  assert.deepEqual(site.closure, { text: "Badet renoveras och är stängt under säsongen 2026.", url: item.url, to: "2026-12-31" });
  site.notices.push({ text: "Undervisninsbassängen är stängd tillsvidare Sommaren 2023 finns ingen kiosk på området",
    url: "https://sites.google.com/view/statusutomhusbassanger/startsida", ongoing: true });
  const opening = "Sommaren 2027 – Älvsjöbadet planerar att öppna igen.";
  const projectHtml = `<link rel="canonical" href="${project}"><main><h2>Tidsplan för renoveringen</h2>
    <p>Efter renoveringen kommer badet att ha fräscha bassänger, nya utomhusduschar och flexomklädningsrum. När badet öppnar igen kommer det att vara entréavgift.</p>
    <p>För att öka tillgängligheten har viktiga gångstråk kompletterats med taktila ledstråk.</p>
    <p>Planering pågår och tidsplanen kan förändras.</p><ul><li>Sommaren 2026 – Stängt för renovering.</li>
    <li>${opening}</li></ul><p class="last-updated"><time datetime="2026-09-14"></time></p></main>`;
  const trySource = async (url, run) => { assert.equal(url, project); return run(); };
  await refreshStockholmRenovation(site, undefined, () => projectHtml, trySource, stamp);
  assert.deepEqual(site.closure, { text: "Stängt för renovering. Planerad öppning sommaren 2027.", url: project });
  assert.deepEqual(site.notices, []);
  assert.deepEqual(site.pools, []);
  assert.equal(site.poolCount, undefined);
  assert.equal(site.amenities.accessible, undefined);
  assert.deepEqual(site.hours, []);
  assert.deepEqual(site.schedules, []);
  assert.match(site.visit.notes[0], /planeras tre uppvärmda bassänger.*25 × 13,2 m.*20 × 12 m.*7 × 7 m/u);
  assert.match(site.visit.notes.at(-1), /flexomklädningsrum och taktila ledstråk.*entréavgift/u);
  assert.deepEqual(site.visit.links.map(link => link.url), [project, "https://www.berndorf-baederbau.com/en/referenzen/2586"]);
  const completion = parseSection(siteHtml, item, stamp);
  await refreshStockholmRenovation(completion, site, () => projectHtml.replace(opening, "Sommaren 2027 – Byggarbetet beräknas vara klart."), trySource, stamp);
  assert.equal(completion.closure.url, item.url);
  assert.ok(!completion.visit.notes.some(note => note.includes("flexomklädningsrum")));
  const outage = parseSection(siteHtml, item, stamp);
  await refreshStockholmRenovation(outage, site, undefined, async () => undefined, "2026-12-03T09:00:00Z");
  assert.deepEqual(outage.closure, site.closure);
  assert.deepEqual(outage.sources.details, site.sources.details);
  assert.deepEqual(outage.visit.notes, site.visit.notes);
  const noProject = parseSection(heading + "</main>", item, stamp);
  assert.deepEqual(noProject.visit, { notes: [], links: [] });
});

test("Nytorpsbadet reports completion of water treatment works without assigning a reopening date", () => {
  const item = { id: "nytorpsbadet", name: "Nytorpsbadet", environment: "outdoor",
    url: "https://motionera.stockholm/hitta-utomhusbassang/utomhusbassang/nytorpsbadet/" };
  const works = "Arbete pågår med badets reningssystem för att förbättra kvalitén på badvattnet. Klart sommaren 2027.";
  const html = `<main><div class="unit-message"><p>${works}</p></div><h1>Nytorpsbadet</h1>
    <div><h2>Öppettider</h2><dl class="regular-opening-hours-list">
    <dt>Måndag–fredag</dt><dd>10.00–20.00</dd><dt>Lördag–söndag</dt><dd>10.00–19.00</dd>
    </dl></div></main>`;
  const section = parseSection(html, item, "2026-12-03T08:30:00Z");
  assert.deepEqual(section.notices, [{ text: works, url: item.url, ongoing: true }]);
  assert.equal(section.closure, undefined);
  assert.equal(section.hours[0].validFrom, undefined);
  assert.match(section.visit.links[0].url, /^https:\/\/meetingspublic\.stockholm\.se\/.*mote-2026-03-24/u);
  assert.deepEqual(parseSection(html.replace("unit-message", "regular-content"), item, "2026-12-03T08:30:00Z").notices, []);
});

test("Nytorpsbadet refreshes the kiosk only from its own section of the city park page", async () => {
  const url = "https://parker.stockholm/parker/nytorps-garde/";
  const checkedAt = "2026-12-03T08:30:00Z";
  const later = "2026-12-04T08:30:00Z";
  const kiosk = "<p>Här finns kiosk och omklädningsbyggnader.</p>";
  const park = info => `<main><h1>Nytorps gärde</h1><h2>Nytorpsbadet</h2><p>Nytorpsbadet är en utomhusbassäng.</p>
    ${info}<h2>En annan park</h2>${kiosk}</main>`;
  const section = () => ({ id: "nytorpsbadet", environment: "outdoor", amenities: {} });
  const trySource = async (target, run) => { assert.equal(target, url); return run(); };
  const first = section();
  await refreshStockholmFacilityAmenities(first, undefined, () => park(kiosk), trySource, checkedAt);
  assert.deepEqual(first.amenities.cafe, { available: true, source: { url, checkedAt } });

  const changed = section();
  await refreshStockholmFacilityAmenities(changed, first, () => park(""), trySource, later);
  assert.equal(changed.amenities.cafe, undefined);

  const outage = section();
  await refreshStockholmFacilityAmenities(outage, first, undefined, async () => undefined, later);
  assert.deepEqual(outage.amenities.cafe, first.amenities.cafe);
});

test("Medley refresh keeps a municipal diving tower answer only while supported", async () => {
  const id = "nackenbadet";
  const url = "https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/nya-nackenbadet/faq/";
  const date = "2026-12-03", stamp = date + "T08:30:00Z";
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + [id, ...Array.from({ length: 11 }, (_, i) => "other-" + i)]
    .map(slug => '<a href="/' + slug + '/">' + slug + "</a>").join("") + "</div>";
  const refresh = (answer, previous, operatorTower = false) => importMedley(async target => {
    if (target.endsWith("/vara-anlaggningar/")) return directory;
    if (target.endsWith("/sitemap-0.xml")) return "<urlset/>";
    if (target === url && answer) return `<link rel="canonical" href="${url}"><main><h2>Kommer det finnas ett hopptorn?</h2><p>${answer}</p></main>`;
    if (target.endsWith("/nackenbadet/")) return '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
    if (target.endsWith("/nackenbadet/oppettider/")) return '<table><tbody><tr><td>Simhall</td>' + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
    if (target.endsWith("/nackenbadet/bad/")) return `<link rel="canonical" href="${target}"><main>${operatorTower ? "<p>Här finns ett hopptorn.</p>" : ""}</main>`;
    throw new Error("Source unavailable");
  }, async (_url, fn) => { try { return await fn(); } catch { return undefined; } }, previous, stamp, date);
  const flag = result => result.venues.find(facility => facility.id === "medley-" + id).sections[0].amenities.divingTower;
  const first = await refresh("Nej.");
  assert.deepEqual(flag(first), { available: false, source: { url, checkedAt: stamp } });
  const previous = { facilities: first.venues };
  assert.deepEqual(flag(await refresh(undefined, previous)), flag(first));
  assert.equal(flag(await refresh("Ja.", previous)), undefined);
  assert.equal(flag(await refresh("Nej.", previous, true)).available, true);
});

test("Medley refresh uses Myrsjö's named plans and Söra's off-site baby swimming statement", async () => {
  const myrsjo = "https://www.medley.se/myrsjo-badhus/";
  const sora = "https://www.medley.se/sora-simhall/";
  const project = "https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/orminge-centrum/myrsjosportcentrum/";
  const courses = sora + "simskola-simkurser/";
  const date = "2026-12-03", stamp = date + "T08:30:00Z";
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + ["myrsjo-badhus", "sora-simhall",
    ...Array.from({ length: 10 }, (_, i) => "other-" + i)].map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const geo = '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
  const page = (url, content) => '<link rel="canonical" href="' + url + '"><main>' + content + "</main>";
  const plans = "<h2>Kommer badet att ha ett hopptorn?</h2><p>Nej.</p>"
    + "<h2>Kommer det att finnas relax?</h2><p>Nej.</p>"
    + "<h2>Kommer det finnas servering/café?</h2><p>Ja, det kommer att finnas café med sittplatser i receptionen på övre plan samt för badande gäster i familjebadet.</p>"
    + "<p>Myrsjö badhus kommer kunna ta emot 200 000 besök per år och erbjuda kurser och aktiviteter för Nackabor i alla åldrar, från babysim till seniorverksamhet.</p>";
  const offsite = "<p>Observera att babysimskola och minisimskola genomförs på Solskiftesbadet, så även vissa simskolor.</p>";
  const refresh = (state, previous, checkedAt = stamp) => importMedley(async target => {
    if (target.endsWith("/vara-anlaggningar/")) return directory;
    if (target.endsWith("/sitemap-0.xml")) return "<urlset/>";
    if (target === myrsjo) return geo + page(myrsjo, "<h2>Snart öppnar Myrsjö badhus</h2>"
      + "<p>Med gym, gruppträning, simskola och härliga badmöjligheter skapar vi en ny mötesplats för ett liv i rörelse.</p>");
    if (target === sora) return geo;
    if (target === myrsjo + "oppettider/") return "<main></main>";
    if (target === sora + "oppettider/") return '<table><tbody><tr><td>Simhall</td>'
      + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
    if (target === project && state !== "outage") return page(target, state === "current" ? plans : "<p>Projektet har ny information.</p>");
    if (target === courses && state !== "outage") return page(target, state === "current" ? offsite : "<p>Boka simskola.</p>");
    throw new Error("Source unavailable");
  }, async (_url, run) => { try { return await run(); } catch { return undefined; } }, previous, checkedAt, date);
  const snapshot = result => Object.fromEntries(result.venues.map(venue => [venue.id, venue.sections[0].amenities]));
  const first = await refresh("current");
  const initial = snapshot(first);
  const planned = initial["medley-myrsjo-badhus"];
  const offer = (available, url) => ({ available, source: { url, checkedAt: stamp } });
  assert.deepEqual(planned.cafe, offer(true, project));
  assert.deepEqual(planned.babysim, offer(true, project));
  assert.deepEqual(planned.divingTower, offer(false, project));
  assert.deepEqual(planned.relaxArea, offer(false, project));
  assert.deepEqual(planned.classes, offer(true, myrsjo));
  assert.equal(planned.hotTub.available, null);
  assert.deepEqual(initial["medley-sora-simhall"].babysim, offer(false, courses));

  const previous = { facilities: first.venues };
  const outage = snapshot(await refresh("outage", previous, date + "T09:00:00Z"));
  assert.deepEqual(outage["medley-myrsjo-badhus"].cafe, planned.cafe);
  assert.deepEqual(outage["medley-myrsjo-badhus"].divingTower, planned.divingTower);
  assert.deepEqual(outage["medley-sora-simhall"].babysim, initial["medley-sora-simhall"].babysim);
  const removed = snapshot(await refresh("removed", previous));
  assert.equal(removed["medley-myrsjo-badhus"].cafe, undefined);
  assert.equal(removed["medley-myrsjo-badhus"].divingTower, undefined);
  assert.equal(removed["medley-sora-simhall"].babysim, undefined);
});

test("Medley refresh reads venue-specific pool details and keeps their source on a temporary outage", async () => {
  const cases = {
    pingvinen: ["bad/familjebad/", "<p>Simhallen består av en 50-meters bassäng.</p><p><strong>Temperatur i bassängerna</strong><br>50:an: 27 grader<br>Multi1: 32,5 grader<br>Multi2: 30 grader</p><div class='fact-box'><h4>Fakta</h4><ul><li>Bubbelpool</li></ul></div>"],
    "ramdalens-sportcenter": ["bad/familjebad/", "<p>Ramdalens sportcenter har fyra bassänger, barnplask, hopptorn och bubbelpool.</p><p>Här finns en 25-metersbassäng, en undervisningsbassäng och en plaskbassäng.</p><div class='fact-box'><h4>Fakta</h4><ul><li>4 bassänger</li><li>Vattentemperatur 29 °C (3 pooler)</li><li>Kallpool 12°C (relaxen)</li></ul></div>"],
    rasslabadet: ["tillganglighetsinformation-rasslabadet/", "<p>Här finns en 16-metersbassäng vars djup är mellan 90 cm till 1,5 m.</p>"],
    abybadet: ["hyr/", "<p>Du har då tillgång till bassäng, bubbelpool och bastu.</p><p>Vattentemperaturen i rehabbassängen är härliga 31 grader.</p>"],
    solskiftesbadet: ["oppet-bad/", "<p>Vattentemperaturen i bassängen på Solskiftesbadet är sköna 34 grader. Här finns även bubbelpoolen, som är cirka 37 grader.</p>"],
  };
  const names = [...Object.keys(cases), ...Array.from({ length: 7 }, (_, i) => "test-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + names.map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const stamp = "2026-12-03T08:30:00Z";
  const refresh = (previous, outage) => importMedley(async url => {
    const [, id, ...rest] = new URL(url).pathname.split("/");
    const path = rest.join("/");
    if (id === "vara-anlaggningar") return directory;
    if (id === "sitemap-0.xml") return "<urlset/>";
    if (!cases[id]) throw new Error("Unconfigured venue");
    if (!path) return '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
    if (path === "oppettider/") return "<table><tbody><tr><td>Simhall</td>" + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
    if (path === cases[id][0]) {
      if (outage) throw new Error("Source unavailable");
      return '<link rel="canonical" href="' + url + '"><main>' + cases[id][1] + "</main>";
    }
    if (path === "bad/" && id !== "solskiftesbadet") return "<main><p>Hos oss på Centralbadet. Där finns bubbelpool.</p></main>";
    return "<main></main>";
  }, async (_url, fn) => { try { return await fn(); } catch { return undefined; } }, previous, outage ? "2026-12-03T09:00:00Z" : stamp, "2026-12-03");
  const { venues } = await refresh();
  const section = (venues, key) => venues.find(f => f.id === "medley-" + key).sections[0];
  const ping = section(venues, "pingvinen");
  assert.deepEqual(ping.pools.map(p => p.temperature), [[27, 27], [32.5, 32.5], [30, 30]]);
  assert.equal(ping.pools[0].length, 50);
  assert.equal(ping.amenities.hotTub.available, true);
  const ram = section(venues, "ramdalens-sportcenter");
  assert.equal(ram.poolCount, 4);
  assert.equal(ram.amenities.hotTub.available, null);
  assert.deepEqual(ram.pools.map(p => p.temperature), [[29, 29], [29, 29], [29, 29], [12, 12]]);
  assert.equal(section(venues, "rasslabadet").amenities.hotTub.available, null);
  assert.equal(section(venues, "rasslabadet").pools[0].length, 16);
  assert.equal(section(venues, "abybadet").amenities.hotTub.available, true);
  assert.deepEqual(section(venues, "abybadet").pools[0].temperature, [31, 31]);
  const sol = section(venues, "solskiftesbadet");
  assert.deepEqual(sol.pools.map(p => p.temperature), [[34, 34], [37, 37]]);
  const retry = (await refresh({ facilities: venues }, true)).venues;
  assert.deepEqual(section(retry, "solskiftesbadet").pools, sol.pools);
  assert.deepEqual(section(retry, "solskiftesbadet").sources.details, sol.sources.details);
  assert.deepEqual(section(retry, "pingvinen").sources.facts, ping.sources.facts);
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

test("Medley outdoor admission uses the venue information and preserves dated swim hours", () => {
  const row = (label, end) => "<tr><td>" + label + "</td>"
    + (end ? '<td><time datetime="10:00">10:00</time><time datetime="' + end + '">' + end + "</time></td>"
      : "<td>Stängt</td>").repeat(7) + "</tr>";
  const date = "2026-12-03";
  const today = new Date(date + "T12:00Z");
  const home = '<script type="application/ld+json">{"geo":{"latitude":59.3,"longitude":18.0},"address":{"streetAddress":"Gatan 1"}}</script>';
  for (const [id, label] of [["huvudstabadet", "Huvudstabadet"], ["svedenbadet", "Öppettider"]]) {
    const venue = { id, name: id, url: "https://www.medley.se/" + id + "/", environment: "outdoor" };
    const source = venue.url + "oppettider/";
    const policy = "<p>Sista insläpp 45 min innan stängning.</p><p>Omklädningsrummen stänger 30 min innan stängning.</p>";
    const parse = (canonical, times, explicit = "") => parseMedley(venue, home,
      '<link rel="canonical" href="' + canonical + '"><main><table><tbody>' + row(label, times) + row("Cafée", "20:00")
      + explicit + '</tbody></table><h4>' + label + "</h4>" + policy
      + '<div class="info-box"><h4>' + label + '</h4><div class="price-item">'
      + '<span class="price-label">Lördag (5 Dec)</span><span class="price-value">11:00–15:00</span></div></div></main>',
      "", date, today.toISOString());
    const facility = parse(source, "18:00");
    const [section] = facility.sections;
    const [swimming, entry] = section.hours;
    assert.equal(entry.label, "Insläpp");
    assert.equal(entry.source.url, source);
    assert.deepEqual(hoursFor(section, swimming, date), [{ start: 600, end: 1080 }]);
    assert.deepEqual(publicHoursFor(section, swimming, date), [{ start: 600, end: 1035 }]);
    assert.deepEqual(publicHoursFor(section, swimming, "2026-12-05"), [{ start: 660, end: 855 }]);
    assert.equal(availability(facility, today, true, [section], { date, minute: 1034 }).lastEntry, true);
    assert.deepEqual(parse(source).sections[0].hours[1].week, Array.from({ length: 7 }, () => []));
    assert.deepEqual(parse(venue.url, "18:00").sections[0].hours.map(group => group.label), [label]);
    assert.deepEqual(parse(source, "18:00", row("Entré", "17:45")).sections[0].hours.map(group => group.label), [label, "Entré"]);
  }
});

test("Norskogsbadet confirms the published season closure on the check date", () => {
  const venue = { id: "norskogsbadet", name: "Norskogsbadet", url: "https://www.medley.se/norskogsbadet/", environment: "outdoor" };
  const source = venue.url + "oppettider/";
  const today = "2026-12-03";
  const home = '<script type="application/ld+json">{"geo":{"latitude":59.3,"longitude":18.0},"address":{"streetAddress":"Gatan 1"}}</script>';
  const closure = "<h4></h4><p>Norskogsbadet har nu stängt för säsongen. Vi tackar alla som besökt oss och önskar er ett fortsatt bra 2026 så ses vi nästa säsong.</p>";
  const parse = (canonical, cell, date = today) => parseMedley(venue, home,
    '<link rel="canonical" href="' + canonical + '"><main><table><tbody><tr><td></td>' + cell.repeat(7)
    + "</tr></tbody></table>" + closure + "</main>", "<main><p>Vi öppnar utebadet 25 maj!</p></main>",
    date, date + "T12:00Z").sections[0];
  assert.deepEqual(parse(source, "<td>Stängt</td>").closure, {
    from: today, to: today, text: "Stängt för säsongen", url: source,
  });
  assert.equal(parse(source, "<td>Stängt</td>", "2027-01-03").closure, undefined);
  assert.equal(parse(venue.url, "<td>Stängt</td>").closure, undefined);
  assert.equal(parse(source, '<td><time datetime="10:00">10:00</time><time datetime="18:00">18:00</time></td>').closure, undefined);
});

test("Medley county weekly cells do not repeat temporary closing hours", () => {
  const normal = '<td><time datetime="06:30"></time><time datetime="20:45"></time></td>';
  const early = '<td><time datetime="06:30"></time><time datetime="16:45"></time></td>';
  const closed = '<td><span class="closed">Stängt</span></td>';
  const check = (id, index, temporary, name, value, date, next, expected) => {
    const week = Array(7).fill(normal);
    week[index] = temporary;
    const page = `<table><tbody><tr><td>Simhall</td>${week.join("")}</tr></tbody></table>
      <div class="info-box"><div><h4>Simhall</h4><div class="price-item">
      <span class="price-label">${name}</span><span class="price-value">${value}</span></div></div></div>`;
    const result = medleyHours(load(page), { id, url: `https://www.medley.se/${id}/`, environment: "indoor" }, "2026-12-03", "2026-12-03T17:00Z");
    const section = { ...result, holidays: [] };
    assert.deepEqual(hoursFor(section, section.hours[0], date), expected);
    assert.equal(hoursFor(section, section.hours[0], next), null);
  };
  check("solna-simhall", 4, early, "Stänger tidigare pga personal julbord (4 Dec)", "06:30-16:45", "2026-12-04", "2026-12-11", [{ start: 390, end: 1005 }]);
  check("taby-simhall", 5, closed, "Simtävling (5 Dec)", "Stängt", "2026-12-05", "2026-12-12", []);
  check("nacka-simhall", 6, closed, "Simtävling (6 Dec)", "Stängt", "2026-12-06", "2026-12-13", []);
});

test("Medley holiday hours in Täby and Söra stay with named pools and admission rows", () => {
  const cells = '<td><time datetime="08:00"></time><time datetime="18:00"></time></td>'.repeat(7);
  const row = label => `<tr><td>${label}</td>${cells}</tr>`;
  const listing = (label, name, value) => `<div class="info-box"><div><h4>${label}</h4><div class="price-item">
    <span class="price-label">${name}</span><span class="price-value">${value}</span></div></div></div>`;
  const parse = (id, labels, listings) => ({ ...medleyHours(load(`<table><tbody>${labels.map(row).join("")}</tbody></table>${listings}`),
    { id, url: `https://www.medley.se/${id}/`, environment: "indoor" }, "2026-12-03", "2026-12-03T17:00Z"), holidays: [] });
  const taby = parse("taby-simhall", ["Simhall", "Familjebad", "Reception", "50-m motionssim", "Gym"],
    listing("Familjebad", "Julafton (24 Dec)", "08:00-13:00"));
  const group = (section, label) => section.hours.find(entry => entry.label === label);
  assert.deepEqual(hoursFor(taby, group(taby, "Familjebad"), "2026-12-24"), [{ start: 480, end: 780 }]);
  assert.equal(publicHoursFor(taby, group(taby, "Familjebad"), "2026-12-24"), null);
  assert.deepEqual(taby.notices, [{ text: "Familjebad: Julafton (24 Dec) · 08:00-13:00. Insläppstider obekräftade.",
    url: "https://www.medley.se/taby-simhall/oppettider/", from: "2026-12-24", to: "2026-12-24" }]);
  assert.equal(hoursFor(taby, group(taby, "50-m motionssim"), "2026-12-24"), null);
  assert.deepEqual(hoursFor(taby, group(taby, "50-m motionssim"), "2026-12-23"), [{ start: 480, end: 1080 }]);
  assert.deepEqual(hoursFor(taby, group(taby, "Gym"), "2026-12-24"), [{ start: 480, end: 1080 }]);

  const sora = parse("sora-simhall", ["Simhall", "Undervisningsbassäng"],
    listing("Simhall", "Annandag jul (26 Dec)", "11:00-16:00") + listing("Undervisningsbassäng", "Julafton (24 Dec)", "Stängt"));
  assert.deepEqual(hoursFor(sora, group(sora, "Simhall"), "2026-12-26"), [{ start: 660, end: 960 }]);
  assert.equal(hoursFor(sora, group(sora, "Undervisningsbassäng"), "2026-12-26"), null);
  assert.deepEqual(hoursFor(sora, group(sora, "Undervisningsbassäng"), "2026-12-24"), []);
  assert.deepEqual(sora.notices, []);
});

test("Medley Lidingö shows separate Thursday weeks within the stated multipool season", () => {
  const cell = '<td><time datetime="06:00"></time><time datetime="07:45"></time></td>';
  const thursday = `<td><time datetime="06:00"></time><time datetime="07:45"></time><small class="oh-info">Motionssim 130cm djup</small>
    <time datetime="09:15"></time><time datetime="14:50"></time><small class="oh-info">Lek: dessa tider gäller ojämna veckor.</small></td>`;
  const page = `<main><table><tbody><tr><td>Multibassängen</td>${cell.repeat(3)}${thursday}${cell.repeat(3)}</tr></tbody></table>
    <h4>Multibassängen</h4><p>Dessa tider gäller fram till v51.</p>
    <p>Torsdagar jämna veckor är öppen för lek 10:15-11:45 samt 14:10-15:00</p></main>`;
  const section = { ...medleyHours(load(page), { id: "lidingo-simhall", url: "https://www.medley.se/lidingo-simhall/", environment: "indoor" },
    "2026-12-03", "2026-12-03T17:00Z"), holidays: [] };
  const clockPairs = day => hoursFor(section, section.hours[0], day)?.map(({ start, end }) => [start, end]);
  assert.deepEqual(clockPairs("2026-12-03"), [[360, 465], [555, 890]]);
  assert.deepEqual(clockPairs("2026-12-10"), [[360, 465], [615, 705], [850, 900]]);
  assert.equal(hoursFor(section, section.hours[0], "2026-12-17"), null);
});

test("Medley publishes verified open-swim booking separately from ordinary opening hours and classes", async () => {
  const today = "2026-12-03", checkedAt = today + "T08:30:00Z";
  const url = "https://www.medley.se/solskiftesbadet/", bookingUrl = url + "oppet-bad/", classUrl = url + "boka-pass/";
  const ids = ["solskiftesbadet", ...Array.from({ length: 11 }, (_, i) => "other-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>'
    + ids.map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const bookable = '<main><h1>Öppet bad</h1><p>Tiderna är öppna för allmänheten och bokas och betalas för varje tillfälle. Du har tillgång till bassäng, bubbelpool och bastu under två timmar. Tiden inkluderar ombyte före och efter badet.</p>'
    + '<medley-product-search enable-event-search="true" event-search-name="*öppet*"></medley-product-search></main>';
  const canonical = address => '<link rel="canonical" href="' + address + '">';
  const run = async ({ offer = bookable, outage = false, regularHours = false, previous, stamp = checkedAt } = {}) => {
    const result = await importMedley(async target => {
      if (target.endsWith("/vara-anlaggningar/")) return directory;
      if (target.endsWith("/sitemap-0.xml")) return "<urlset><url><loc>" + bookingUrl + "</loc></url></urlset>";
      if (target === url) return '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>'
        + '<a href="' + classUrl + '">Boka pass</a>';
      if (target === url + "oppettider/") {
        const label = regularHours ? "Simhall" : "Öppet i samband med bokad aktivitet";
        const times = regularHours ? '<td><time datetime="08:00"></time><time datetime="16:00"></time></td>' : '<td class="closed">Stängt</td>';
        return canonical(target) + "<table><tbody><tr><td>" + label + "</td>" + times.repeat(7) + "</tr></tbody></table>";
      }
      if (target === bookingUrl && !outage) return canonical(target) + offer;
      throw new Error("Source unavailable");
    }, async (_url, fn) => { try { return await fn(); } catch { return undefined; } }, previous, stamp, today);
    return result.venues.find(facility => facility.id === "medley-solskiftesbadet");
  };
  const venue = await run();
  const [booked] = venue.sections;
  assert.equal(booked.reservationOnly, true);
  assert.deepEqual(booked.hours, []);
  assert.deepEqual(booked.exceptions, []);
  assert.deepEqual(availability(venue, new Date(checkedAt), true), { kind: "unconfirmed", today: [] });
  assert.deepEqual(booked.booking, [
    { title: "Boka öppet bad", url: bookingUrl },
    { title: "Boka pass", url: classUrl },
  ]);
  assert.deepEqual(booked.sources.booking, { url: bookingUrl, checkedAt });
  assert.deepEqual(booked.notices, [{ text: "Öppet bad bokas och betalas per tillfälle. Två timmar inklusive ombyte.", url: bookingUrl }]);
  const previous = { facilities: [venue] };
  const [retried] = (await run({ previous, outage: true, stamp: today + "T09:00:00Z" })).sections;
  assert.deepEqual(retried.sources.booking, booked.sources.booking);
  assert.deepEqual(retried.booking, booked.booking);
  assert.deepEqual(retried.notices, booked.notices);
  const [unconfirmed] = (await run({ previous, offer: "<main><h1>Öppet bad</h1></main>" })).sections;
  assert.equal(unconfirmed.reservationOnly, true);
  assert.equal(unconfirmed.sources.booking, undefined);
  assert.deepEqual(unconfirmed.booking, [{ title: "Boka pass", url: classUrl }]);
  const dropIn = await run({ regularHours: true });
  assert.equal(dropIn.sections[0].reservationOnly, undefined);
  assert.equal(availability(dropIn, new Date(checkedAt), true).kind, "open");
  assert.ok(dropIn.sections[0].visit.links.some(link => link.url === bookingUrl));
});

test("Hannabadet explains an expired monthly timetable and imports its replacement", async () => {
  const { default: registered } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = registered.find(venue => venue.id === "hannabadet");
  const rows = "<p>Tisdag-Fredag 12.00-19.00</p><p>Lördag 12.30-15.30</p><p>Söndag 11.00-15.30</p>";
  const rules = "<h2>Viktig information</h2><ul><li>Medtag eget hänglås.</li>"
    + "<li>Alla betalar inträde och byter om, även de som inte badar.</li>"
    + "<li>Vuxna till icke simkunniga barn måste vara i vattnet .</li></ul>";
  const parse = month => {
    const opening = `<main><h1>Hannabadet ${month} 2026</h1>${rows}${rules}</main>`;
    return parseRegistered(venue, opening, opening, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  };
  const expired = parse("november");
  assert.equal(expired.hours[0].validTo, "2026-11-30");
  assert.equal(publicHoursFor(expired, expired.hours[0], "2026-12-03"), null);
  assert.match(expired.notices.find(notice => notice.url === venue.url).text, /tidigare period/u);
  assert.deepEqual(expired.visit.notes, ["Ta med eget hänglås.",
    "Alla besökare betalar inträde och byter om, även de som inte badar.",
    "Vuxna som följer med barn som inte kan simma måste vara med i vattnet."]);
  const current = parse("december");
  assert.deepEqual(publicHoursFor(current, current.hours[0], "2026-12-03"), [{ start: 720, end: 1140 }]);
  assert.equal(current.notices.some(notice => /tidigare period/u.test(notice.text)), false);
});

test("Kristineberg reads only dated pool times credited to its operator", async () => {
  const { default: registered } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = registered.find(venue => venue.id === "kristinebergs-simhall");
  const source = '<h1>Kristinebergs simhall</h1><p>Verksamheten är öppen mellan september och maj.</p>';
  const listing = '<h1>Kristinebergs badhus</h1><a href="tel:0953-205 10">Telefon</a><div class="data"><div class="days">'
    + [["Idag", "Stängt"], ["Imorgon", "17:00-20:00"], ["Lördag 5/12", "Stängt"], ["Söndag 6/12", "Stängt"]]
      .map(([label, range], index) => `<div class="day day-${index}"><h3>${label}</h3><span class="time">${range}</span><span class="comment">Gym 10–20</span></div>`).join("")
    + '</div><div class="updated"><a href="#all">Visa alla öppettider</a> Öppettiderna är uppdaterade 5/10 kl. 08:43 av Kristinebergs badhus</div></div>';
  const stamp = "2026-12-03T20:00:00Z";
  const parse = (calendar, today, prior, checkedAt = stamp) =>
    parseRegistered(venue, source, source, today, checkedAt, undefined, prior, calendar).sections[0];
  const section = parse(listing, "2026-12-03");
  assert.deepEqual(section.sources.hours, { url: venue.hoursCalendarUrl, checkedAt: stamp });
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-03"), []);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-04"), [{ start: 1020, end: 1200 }]);
  assert.equal(publicHoursFor(section, section.hours[0], "2026-12-07"), null);
  assert.deepEqual(parse(undefined, "2026-12-04", section, "2026-12-04T08:00:00Z").sources.hours, section.sources.hours);
  assert.deepEqual(parse(undefined, "2026-12-07", section).hours, []);
  // A 200 response after midnight can still describe yesterday. Reject its relative
  // dates, keep only the unexpired exact rows, and do not advance their stamp.
  const nextStamp = "2026-12-04T08:00:00Z";
  const rejected = parse(listing, "2026-12-04", section, nextStamp);
  assert.deepEqual(rejected.sources.hours, section.sources.hours);
  assert.deepEqual(rejected.exceptions.map(row => row.from), ["2026-12-04", "2026-12-05", "2026-12-06"]);
  assert.deepEqual(publicHoursFor(rejected, rejected.hours[0], "2026-12-04"), [{ start: 1020, end: 1200 }]);
  assert.equal(publicHoursFor(rejected, rejected.hours[0], "2026-12-07"), null);
  const updated = listing.replace("Söndag 6/12", "Måndag 7/12").replace("Lördag 5/12", "Söndag 6/12")
    .replace('<h3>Idag</h3><span class="time">Stängt</span>', '<h3>Idag</h3><span class="time">16:00-20:00</span>');
  const refreshed = parse(updated, "2026-12-04", section, nextStamp);
  assert.equal(refreshed.sources.hours.checkedAt, nextStamp);
  assert.deepEqual(publicHoursFor(refreshed, refreshed.hours[0], "2026-12-04"), [{ start: 960, end: 1200 }]);
  assert.deepEqual(publicHoursFor(refreshed, refreshed.hours[0], "2026-12-07"), []);
  assert.deepEqual(parse(listing.replace("av Kristinebergs badhus", "av Activated"), "2026-12-03").hours, []);
});

test("Lillpite expires a dated summer closure without guessing a reopening", async () => {
  const { default: registered } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = registered.find(v => v.id === "lillpitepoolen");
  const page = (year, url = venue.url, decision = "Lillpitepoolen har stängt för säsongen") =>
    '<link rel="canonical" href="' + url + '"><main><h1>Bra att veta</h1><p>Lillpitepoolen</p><p>' + decision +
    " " + year + "</p><p>Legdgårdens Café Selma har stängt för säsongen</p></main>";
  const parse = (html, date) => parseRegistered(venue, html, html, date, date + "T12:00Z");
  const old = parse(page(2026), "2026-12-14");
  assert.equal(old.sections[0].closure.to, "2026-12-31");
  assert.deepEqual(old.sections[0].hours, []);
  const next = parse(page(2026), "2027-01-03").sections[0];
  assert.equal(next.closure, undefined);
  assert.equal(next.sources.hours.checkedAt, "");
  assert.deepEqual(next.hours, []);
  assert.equal(parse(page(2026, "https://www.lillpite.se/other/"), "2026-12-14").sections[0].closure, undefined);
  assert.equal(parse(page(2027), "2027-09-10").sections[0].closure.to, "2027-12-31");
  const legacy = structuredClone(old);
  delete legacy.sections[0].closure.to;
  const outage = await importRegistered(async () => { throw new Error("offline"); }, async () => undefined,
    { facilities: [legacy] }, "2027-01-03T12:00Z", "2027-01-03");
  const preserved = outage.find(facility => facility.id === venue.id).sections[0];
  assert.equal(preserved.closure, undefined);
  assert.equal(preserved.sources.hours.checkedAt, "");
  assert.deepEqual(preserved.pools, legacy.sections[0].pools);
});

test("Kristineberg keeps verified dated water aerobics separate from public swimming", async () => {
  const { default: registered } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const v = registered.find(venue => venue.id === "kristinebergs-simhall");
  const page = "<h1>Kristinebergs simhall</h1><p>Verksamheten är öppen mellan september och maj.</p>";
  const entries = [
    ["Idag", "13:00-20:00", "(Gym 10-20, Vattengympa 12.00)"], ["Imorgon", "Stängt", ""],
    ["Onsdag 16/12", "13:00-20:00", "(Gym 10-20)"], ["Torsdag 17/12", "Stängt", ""],
  ];
  const widget = '<h1>Kristinebergs badhus</h1><a href="tel:095320510">Telefon</a><div class="data"><div class="days">' +
    entries.map(([name,time,comment],i) => '<div class="day day-' + i + '"><h3>' + name + '</h3><span class="time">' + time +
      '</span><span class="comment">' + comment + '</span></div>').join("") +
    '</div><div class="updated">Öppettiderna är uppdaterade 5/10 kl. 08:43 av Kristinebergs badhus</div></div>';
  const apply = (calendar, date, prior) => parseRegistered(v, page, page, date, date + "T12:00Z", undefined, prior, calendar).sections[0];
  const a = apply(widget, "2026-12-14");
  const source = v.hoursCalendarUrl;
  assert.ok(a.notices.some(n => n.url === source && n.from === "2026-12-14" && n.to === "2026-12-14" && n.text === "Vattengympa kl. 12.00."));
  assert.deepEqual(publicHoursFor(a, a.hours[0], "2026-12-14"), [{start: 780, end: 1200}]);
  assert.ok(!apply(widget.replace("Torsdag 17/12", "Onsdag 16/12"), "2026-12-14").notices.some(n => n.url === source));
  assert.ok(!apply(null, "2026-12-15", a).notices.some(n => n.url === source));
});

test("Medley's national directory includes reviewed pools and skips gyms and municipally run pools", () => {
  const links = Array.from({ length: 12 }, (_, index) => '<a href="/stockholm-' + index + '">Test pool</a>').join("");
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + links + '</div>' +
    '<div class="region"><h4>Other regions</h4><a href="/simstadion">Simstadion</a><a href="/balsta-simhall">Bålsta Simhall</a>' +
    '<a href="/eskilstuna-gym">Eskilstuna Gym</a><a href="/orjanshallen">Örjanshallen</a></div>';
  const roster = medleyRoster(directory);
  assert.equal(roster.length, 13);
  assert.equal(roster.at(-1).url, "https://www.medley.se/simstadion/");
  assert(!roster.some(venue => venue.id === "balsta-simhall"));
});

test("Medley rechecks the verified winter closure when its outdoor summer page is still current", () => {
  const home = '<script type="application/ld+json">{"geo":{"latitude":58.4,"longitude":15.6},"address":{"streetAddress":"Gatan 1"}}</script>';
  const daily = '<td><time datetime="06:00">06:00</time>–<time datetime="19:00">19:00</time></td>'.repeat(7);
  const opening = outdoorRow => `<table><tbody><tr><td>Simhall</td>${daily}</tr>${outdoorRow
    ? `<tr><td>Utomhusbad</td>${daily}</tr>` : ""}</tbody></table>`;
  const today = "2026-12-03";
  const checkedAt = today + "T12:00Z";
  const oldCheck = "2026-12-01T12:00Z";
  for (const [id, name] of [["centralbadet", "Centralbadet"], ["hjortensbergsbadet", "Hjortensbergsbadet"]]) {
    const url = "https://www.medley.se/" + id + "/";
    const website = url + "utomhusbad/";
    const venue = { id, name, url, environment: "indoor" };
    const season = canonical => `<link rel="canonical" href="${canonical}"><main><h1>Utomhusbad på ${name}</h1>
      <h3>Härliga utomhusbad i sommar</h3></main>`;
    const prior = parseMedley(venue, home, opening(false), "", "2026-12-01", oldCheck, undefined, season(website)).sections[1];
    assert.equal(prior.closure.text, "Stängt för säsongen");
    const refresh = (page, hasOutdoorHours = false, date = today) =>
      parseMedley(venue, home, opening(hasOutdoorHours), "", date, checkedAt, undefined, page, prior);
    const updated = refresh(season(website));
    const [indoor, outdoor] = updated.sections;
    assert.deepEqual(outdoor.sources.hours, { url: website, checkedAt });
    assert.deepEqual(outdoor.closure, { from: "2026-11-01", to: "2027-03-31", text: "Stängt för säsongen", url: website });
    assert.equal(availability(updated, new Date("2026-12-03T13:00Z"), true, [outdoor]).kind, "closed");
    assert.equal(availability(updated, new Date("2026-12-03T13:00Z"), true, [indoor]).kind, "open");
    for (const page of [undefined, season(url), `<link rel="canonical" href="${website}"><main><h1>Utomhusbad</h1></main>`]) {
      assert.equal(refresh(page).sections[1].sources.hours.checkedAt, oldCheck);
    }
    assert.equal(refresh(season(website), false, "2027-04-01").sections[1].sources.hours.checkedAt, oldCheck);
    const suppliedHours = refresh(season(website), true).sections[1];
    assert.equal(suppliedHours.closure, undefined);
    assert.equal(suppliedHours.sources.hours.url, url + "oppettider/");
    assert.deepEqual(publicHoursFor(suppliedHours, suppliedHours.hours[0], today), [{ start: 360, end: 1140 }]);
  }
});

test("Medley Tinnis keeps dated outdoor and indoor 50-meter schedules separate", () => {
  const venue = { id: "tinnerbacksbadet", name: "Tinnerbäcksbadet", url: "https://www.medley.se/tinnerbacksbadet/", environment: "indoor" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":58.4,"longitude":15.6},"address":{"streetAddress":"Folkungaplan 1"}}</script>';
  const daily = '<td><time datetime="06:00">06:00</time>–<time datetime="19:00">19:00</time></td>'.repeat(7);
  const indoor = `<table><tbody><tr><td>50-meters bassäng</td>${daily}</tr></tbody></table>`;
  const outdoor = `<main><h1>Utomhusbad på Tinnis</h1><p>Under 2026 är Tinnis öppet mellan 26 maj till 23 augusti.</p>
    <h3>Öppettider</h3><p>Måndag - 10.00 - 19.00<br>Tisdag - 07.00 - 20.00<br>Onsdag - 10.00 - 19.00<br>
    Torsdag - 07.00 - 20.00<br>Fredag - 07.00 - 19.00<br>Lör/sön - 10.00 - 18.00<br>
    Barndelen öppnar 10.00 alla dagar och stänger samma tid som ovan.</p></main>`;
  const parse = day => parseMedley(venue, home, indoor, "", day, day + "T12:00Z", undefined, outdoor).sections;
  const [inside, outside] = parse("2026-07-07");
  assert.deepEqual(inside.hours[0].week[1], [{ start: 360, end: 1140 }]);
  assert.equal(outside.hours[0].validFrom, "2026-05-26");
  assert.equal(outside.hours[0].validTo, "2026-08-23");
  assert.deepEqual(outside.hours.map(group => group.week[1]), [[{ start: 420, end: 1200 }], [{ start: 600, end: 1200 }]]);
  assert.equal(parse("2026-09-01")[1].closure.from, "2026-08-24");
  const expired = parse("2027-05-01")[1];
  assert.equal(expired.hours.length, 0);
  assert.equal(expired.sources.hours.checkedAt, "");
  const newest = "2026-07-07T13:00Z";
  const prior = { ...outside, exceptions: [{ from: "2026-07-08", to: "2026-07-08", kind: "swim", intervals: [] }] };
  const refreshed = parseMedley(venue, home, indoor, "", "2026-07-07", newest, undefined, undefined, prior);
  assert.deepEqual(refreshed.sections[1].hours, outside.hours);
  assert.deepEqual(refreshed.sections[1].exceptions, prior.exceptions);
  assert.deepEqual(refreshed.sections[1].sources.hours, outside.sources.hours);
  assert.equal(refreshed.sections[0].sources.hours.checkedAt, newest);
  const winterOutage = parseMedley(venue, home, indoor, "", "2026-12-02", newest).sections[1];
  assert.equal(winterOutage.closure, undefined);
  assert.equal(winterOutage.sources.hours.checkedAt, "");
});

test("Medley distinguishes an unknown timetable from a published full closure", () => {
  const venue = { id: "solna-simhall", name: "Solna simhall", url: "https://www.medley.se/solna-simhall/", environment: "indoor" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":59.3,"longitude":18.0},"address":{"streetAddress":"Gatan 1"}}</script>';
  const week = cell => "<table><tbody><tr><td>Simhall</td>" + cell.repeat(7) + "</tr></tbody></table>";
  const parse = html => parseMedley(venue, home, html, "", "2026-12-02", "2026-12-02T12:00Z");
  assert.throws(() => parse(week("<td></td>")), /Medley swimming hours missing/u);
  const closed = parse(week('<td class="closed">Stängt</td>'));
  assert.deepEqual(closed.sections[0].hours[0].week, [[], [], [], [], [], [], []]);
  assert.equal(availability(closed, new Date("2026-12-02T12:00:00Z"), true).kind, "closed");
});

test("Medley keeps the grouped teaching pools separate from Täby's splash pool", () => {
  const venue = { id: "taby-simhall", name: "Täby simhall", url: "https://www.medley.se/taby-simhall/", environment: "indoor" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":59.4,"longitude":18.1},"address":{"streetAddress":"Gatan 1"}}</script>';
  const publicWeek = '<table><tbody><tr><td>Simhall</td>' + '<td class="closed">Stängt</td>'.repeat(7) + '</tr></tbody></table>';
  const facts = '<link rel="canonical" href="' + venue.url + 'bad/"><main>'
    + '<h3>Bassänger</h3><div><p>En 50 x 25 meter simbassäng och två varma multibassänger med höj- och sänkbar botten.</p></div>'
    + '<h3>Barnplask</h3><div><p>Plaska och lek med de mindre barnen i vår plaskpool med skön värme.</p></div></main>';
  const parse = html => parseMedley(venue, home, publicWeek, html, "2026-12-03", "2026-12-03T19:00Z").sections[0].pools;
  assert.deepEqual(parse(facts), [
    { name: "50 m", length: 50, kind: "lap" },
    { name: "Barnplask", kind: "leisure" },
    { name: "Multibassänger", quantity: 2, kind: "teaching" },
  ]);
  assert.deepEqual(parse(facts.replace("/taby-simhall/bad/", "/nacka-simhall/bad/")), [{ name: "50 m", length: 50, kind: "lap" }]);
});

test("Hälsohuset keeps verified holiday pool hours separate from activity and reception times", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "halsohuset-knivsta");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const regular = `<main><table><tr><th></th><th>Reception</th><th>Gymmet</th><th>Allmänt bad</th><th>Motionssim</th><th>Ytterdörr</th></tr>${
    weekdays.map(day => `<tr><th>${day}</th><td>08:00-17:00</td><td>08:00-18:00</td><td>13:00-17:00</td><td>08:00-17:45</td><td>08:00-17:00</td></tr>`).join("")}</table></main>`;
  const holiday = `<main><table><tr><th></th><th>Reception</th><th>Gym</th><th>Simhall</th></tr>
    <tr><th>Trettondag jul 6 januari 2027</th><td>08.00-15.00</td><td>08.00-16.00</td><td>08.00-15.45</td></tr>
    <tr><th>Skärtorsdag 25 mars</th><td>08.00-15.00</td><td>08.00-16.00</td><td>08.00-15.45</td></tr>
    <tr><th>"Dan före dopparedan"23 december</th><td>06.30-19.00</td><td>06.10-20.00</td><td>06.10-19.45</td></tr>
    <tr><th>Julafton 24 december</th><td>STÄNGT</td><td>STÄNGT</td><td>STÄNGT</td></tr>
    <tr><th>Nyårsdagen 1 januari 2027</th><td>STÄNGT</td><td>STÄNGT</td><td>STÄNGT</td></tr></table></main>`;
  const parse = (date, status, previous) => parseRegistered(venue, regular, undefined, date, `${date}T10:00:00Z`, status, previous).sections[0];
  const first = parse("2026-12-03", holiday);
  const windows = (section, label, date) => hoursFor(section, section.hours.find(group => group.label === label), date);
  assert.deepEqual(windows(first, "Ingång", "2026-12-23"), [{ start: 390, end: 1140 }]);
  assert.deepEqual(windows(first, "Simhallens avvikande tider", "2026-12-23"), [{ start: 370, end: 1185 }]);
  assert.equal(windows(first, "Motionssim", "2026-12-23"), null);
  assert.equal(windows(first, "Allmänt bad", "2026-12-23"), null);
  assert.deepEqual(windows(first, "Allmänt bad", "2026-12-24"), []);
  assert.deepEqual(windows(first, "Simhallens avvikande tider", "2027-01-06"), [{ start: 480, end: 945 }]);
  assert.deepEqual(windows(first, "Allmänt bad", "2027-01-07"), [{ start: 780, end: 1020 }]);
  assert.ok(!first.exceptions.some(item => item.from === "2027-12-23"));
  assert.ok(!parse("2027-12-03", holiday).exceptions.some(item => item.from === "2027-12-23"));
  const retry = parse("2026-12-04", undefined, first);
  const kept = retry.hours.find(group => group.label === "Simhallens avvikande tider");
  assert.equal(kept.source.checkedAt, "2026-12-03T10:00:00Z");
  assert.deepEqual(windows(retry, kept.label, "2026-12-23"), [{ start: 370, end: 1185 }]);
});

test("Höganäs marks published holiday changes with no times unconfirmed across the pool groups", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "hoganas-sportcenter");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const page = `<main><table>${weekdays.map(day => `<tr><th>${day}</th><td>06.00-08.00 motionssim<br>13.00-17.00 bad för alla<br>09.00-10.00 Rehab-bad</td></tr>`).join("")}</table>
    <div><h2>Avvikande öppettider</h2><p>Stängda dagar</p><ul><li>Torsdag 24-dec Julafton (2026)</li></ul>
    <p>Avvikande öppettider<br>(Tiderna läggs ut i samband med respektive dag)</p><ul>
    <li>Tisdag 5-jan Trettondagsafton (2027)</li><li>Onsdag 23-dec Lillejulafton (2026)</li><li>Lördag 26-dec Annandag jul (2026)</li></ul></div></main>`;
  const facility = parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00:00Z");
  const section = facility.sections[0];
  for (const group of section.hours) {
    for (const date of ["2026-12-23", "2026-12-26", "2027-01-05"]) assert.equal(hoursFor(section, group, date), null);
    assert.deepEqual(hoursFor(section, group, "2026-12-24"), []);
    assert.ok(hoursFor(section, group, "2027-01-06").length);
  }
});

test("dated municipal calendars retain public hours and never repeat them the following week", () => {
  const venue = { id: "fixture-sitevision", name: "Municipal pool", operator: "Skellefteå kommun", municipalityCode: "2482",
    format: "datedSitevision", url: "https://example.com/", groups: [{ calendar: "Public pool", label: "Simhall", kind: "swim" }] };
  const openingHours = [
    { date: "onsdag 2 december", time: "07:00–09:00, Vattenträning 11:00–12:00", isToday: true },
    { date: "torsdag 3 december", time: "Endast bokade grupper" },
    { date: "fredag 4 december", time: "Stängt" },
    { date: "lördag 5 december", time: "09.00–16.00", info: "Bassänger stänger 30 minuter före utsatt tid" },
    { date: "söndag 6 december", time: "Dusch och bastu: 08.00–14.00" },
    { date: "måndag 7 december", time: "Stängt" },
    { date: "tisdag 8 december", time: "10.00–19.00" },
  ];
  const html = '<main><script type="application/json" data-id="app_data_test">' +
    JSON.stringify({ items: [{ name: "Public pool", openingHours }] }) + "</script></main>";
  const result = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T12:00Z");
  const section = result.sections[0];
  const [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-02"), [{ start: 420, end: 540 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-03"), []);
  assert.deepEqual(hoursFor(section, group, "2026-12-05"), [{ start: 540, end: 930 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-06"), []);
  assert.equal(hoursFor(section, group, "2026-12-09"), null);
  assert.throws(() => parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T12:00Z"), /Missing current public calendar/u);
});

test("Skellefteå calendars apply published pool cutoffs and current outdoor season closures", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const today = "2026-12-24";
  const parse = (id, openingHours, notes = "") => {
    const venue = venues.find(item => item.id === id);
    const html = '<main>' + notes + '<script type="application/json" data-id="app_data_test">'
      + JSON.stringify({ items: venue.groups.map(({ calendar }) => ({ name: calendar, openingHours })) }) + "</script></main>";
    return parseRegistered(venue, html, undefined, today, "2026-12-24T11:00:00Z").sections[0];
  };
  const openingHours = [
    { date: "torsdag 24 december", time: "09.00–14.00", isToday: true },
    { date: "fredag 25 december", time: "09.00–17.00" },
    { date: "lördag 26 december", time: "09.00–16.00", info: "alla bassänger stänger 30 minuter före utsatt tid" },
    { date: "söndag 27 december", time: "09.00–16.00" },
    { date: "måndag 28 december", time: "Stängt" },
    { date: "tisdag 29 december", time: "Stängt" },
    { date: "onsdag 30 december", time: "Stängt" },
  ];
  const indoor = parse("eddahallen", openingHours,
    "<p>**Bassänger - Lördagar, söndagar samt helgdagar stänger alla bassänger 30 min före utsatt tid.</p>");
  assert.deepEqual(indoor.exceptions.slice(0, 4).map(({ intervals }) => intervals), [
    [{ start: 540, end: 840 }], [{ start: 540, end: 990 }], [{ start: 540, end: 930 }], [{ start: 540, end: 930 }],
  ]);
  const closed = openingHours.map(({ date, isToday }) => ({ date, isToday, time: " ", info: "Stängt för säsongen" }));
  assert.equal(parse("vitbergsbadet", closed).closure.text, "Stängt för säsongen");
  assert.equal(parse("vitbergsbadet", closed).closure.to, "2026-12-30");
  assert.equal(parse("byske-utebad", closed.map(row => ({ ...row, time: row.info, info: "" }))).closure.text, "Stängt för säsongen");
  assert.equal(parse("vitbergsbadet", openingHours).closure, undefined);

  const burea = parse("burea-badhus", [
    { ...openingHours[0], time: "Endast bokade grupper" },
    { ...openingHours[1], time: "Stora bassängen: 12:00–18:30", info: "Barnbassängen: 07:00–18:30" },
    { ...openingHours[2], info: "" }, ...openingHours.slice(3),
  ]);
  const childPool = burea.hours.find(group => group.label === "Barnbassängen");
  assert.deepEqual(hoursFor(burea, childPool, "2026-12-24"), []);
  assert.deepEqual(hoursFor(burea, childPool, "2026-12-25"), [
    { start: 420, end: 1110, restricted: true, note: "Barn till och med 7 år i sällskap med en vuxen över 18 år" },
  ]);
  assert.equal(hoursFor(burea, childPool, "2026-12-26"), null);
});

test("Kalix publishes Friday drop-in baby swim separately from general swimming hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "kalix-sportcity");
  const swim = `<main><table><tr><th>Dag</th><th>Allmänhet</th><th>Motionssim, babybad, vattengympa</th></tr>
    ${["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"].map(day =>
    `<tr><td>${day}</td><td>14.00–18.00</td><td>${day === "Fredag" ? "Babybad 0–3 år i lilla bassängen, drop in" : "–"}</td></tr>`).join("")}</table>
    <table><tr><th>Dag</th><th>Öppet</th></tr><tr><td>Måndag–söndag</td><td>06.00–20.00</td></tr></table></main>`;
  const facts = "<main><p>Babybad 0-3 år fredagar mellan kl 09.00-11.00 drop in! Ej ledarledd- kom och mys med erat barn i lillabassängen.</p></main>";
  const parse = (page, supporting = facts) => parseRegistered(venue, page, supporting, "2026-12-04", "2026-12-04T10:00:00Z").sections[0];
  const { hours } = parse(swim);
  assert.deepEqual(hours[0].week[4], [{ start: 840, end: 1080 }]);
  const baby = hours.find(group => group.label === "Babybad");
  assert.deepEqual(baby.week[4], [{ start: 540, end: 660, restricted: true, note: "Babybad 0–3 år, drop-in" }]);
  assert.equal(baby.poolName, "Barnbassängen");
  assert.equal(baby.source.url, venue.url);
  assert.ok(!parse(swim.replace("Babybad 0–3 år i lilla bassängen, drop in", "–")).hours.some(group => group.label === "Babybad"));
});

test("Arena Skövde counts explicitly available lanes within its dated lap schedule", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "arena-skovde-motionssim");
  const timestamp = "2026-12-11T08:00:00Z";
  const notice = "Lördagen den 12 december kommer 3 banor i motionsbassängen vara uppbokade mellan klockan 09:00-10:30. Bana 4-7 finns tillgängliga för motionssim.";
  const calendar = [
    ["fredag", "11 december", "06:30–16:30"],
    ["lördag", "12 december", "09:15–18:00"],
    ["söndag", "13 december", "Stängt"],
    ["måndag", "14 december", "06:30–19:30"],
  ].map(([day, date, time]) => '<li class="week-day-list">' +
    '<span class="day">' + day + '</span><span class="short-date">' + date +
    '</span><span class="time">' + time + "</span></li>").join("");
  const page = posts => '<main><h2>Påverkan motionssim under närtid</h2><div>' +
    posts.map(post => "<h1>" + post + "</h1>").join("") +
    '</div><h2>Öppettider</h2><ol class="week-list">' + calendar + "</ol></main>";
  const parse = (posts, date = "2026-12-11", project) =>
    parseRegistered(venue, page(posts), undefined, date, timestamp, project).sections[0];
  const sameDateMissingPublic = notice.replace(/\. Bana .+/u, ".");
  const closedDate = notice.replace("Lördagen den 12", "Söndagen den 13");
  const wrongWeekday = notice.replace("Lördagen den 12", "Fredagen den 12");
  const outOfBounds = notice.replace("4-7", "4-8");
  const section = parse([notice, notice, sameDateMissingPublic, closedDate, wrongWeekday, outOfBounds]);
  assert.deepEqual(section.schedules, [{
    title: "Motionssim och banor", url: venue.url, checkedAt: timestamp, length: 25,
    from: "2026-12-12", to: "2026-12-12",
    windows: [{ date: "2026-12-12", start: 555, end: 630, publicLanes: 4, activities: ["Motionssim"] }],
  }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-11"), [{ start: 390, end: 990 }]);
  assert.deepEqual(parse([notice], "2026-12-14").schedules, []);
  const project = "<main><p>Viktiga datum:</p><p>12 december 2026: Hela Arena Skövde Bad stänger för renovering</p>" +
    "<p>Oktober 2028: Motionsbassängen beräknas kunna öppna</p></main>";
  assert.deepEqual(parse([notice], "2026-12-11", project).schedules, []);
});

test("Kälarne reports a break in regular public swimming between published school terms", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "kalarne-simhall");
  const opening = "<main><h3>Gällö</h3><p>Simhallen används bara av skolan.</p>"
    + "<h3>Kälarne</h3><p>Öppet bad på måndagar och torsdagar under terminstid, se Kälarne badet på Facebook.</p></main>";
  const school = "<main><h2>Läsårsdagar 26/27</h2><ul><li>Hösttermin: 2026-08-20 - 2026-12-18</li>"
    + "<li>Vårtermin: 2027-01-12 - 2027-06-11</li></ul><h2>Lovdagar under läsåret 26/27</h2>"
    + "<ul><li>Jullov 2026-12-21 - 2027-01-08</li><li>Lov (studiedag) 2027-01-11, 1 dag</li></ul></main>";
  const parse = (today, calendar) => parseRegistered(venue, opening, undefined, today, today + "T12:00Z",
    undefined, undefined, calendar).sections[0];
  const section = parse("2026-12-03", school);
  assert.deepEqual(section.hours, []);
  assert.equal(section.closure, undefined);
  assert.equal(section.reservationOnly, undefined);
  assert.deepEqual(section.notices, [{
    from: "2026-12-19", to: "2027-01-11", text: "Ordinarie öppet bad har uppehåll mellan höst- och vårterminen.",
    url: venue.hoursCalendarUrl,
  }]);
  assert.equal(visitDisruption(section, section.notices[0], "2026-12-18"), false);
  assert.equal(visitDisruption(section, section.notices[0], "2027-01-11"), true);
  assert.deepEqual(parse("2027-01-12", school).notices, []);
  assert.deepEqual(parse("2026-12-03").notices, []);
  assert.deepEqual(parse("2026-12-03", school.replace("2027-01-12", "2028-01-12")).notices, []);
});

test("Bro imports holiday exceptions from the matching public opening-hours widget", () => {
  const venue = { id: "bro-simhall", name: "Bro simhall", operator: "Upplands-Bro kommun", municipalityCode: "0139",
    format: "datedTables", url: "https://www.upplands-bro.se/uppleva-och-gora/simhallen/oppettider.html",
    groups: [{ heading: "^Öppettider familjebad", label: "Familjebad", kind: "swim" },
      { heading: "^Tider motionssimning", label: "Motionssim", kind: "swim" },
      { heading: "^Öppettider för reception", label: "Kassa", kind: "entry" }] };
  const widget = (id, title, deviating) => {
    const state = { place: { plusboxHeading: title, openinghours: { deviating } } };
    return `<h2>${title}</h2><div><table><tr><th>Dag</th><th>Öppet</th></tr>
      <tr><td>Torsdag 3/12</td><td>14.00–19.30</td></tr></table></div>
      <script>AppRegistry.registerInitialState('${id}',${JSON.stringify(state)});</script>`;
  };
  const times = (date, open, close) => ({ date, open, close, reason: "Jullov" });
  const closed = date => ({ date, reason: "Stängt" });
  const holiday = "2027-01-06";
  const html = "<main>" + widget("family", "Öppettider familjebad simhallen", [
    times("2026-12-03", "10.00", "16.00"), times("2026-12-28", "10.00", "16.00"), times(holiday, "10.00", "16.00"),
    closed("2026-12-24"), times("2027-02-31", "10.00", "16.00"),
  ]) + widget("lap", "Tider motionssimning simhallen", [times("2026-12-28", "09.00", "16.00"), closed(holiday), closed("2026-12-24")])
    + widget("entry", "Öppettider för reception och kassa i simhallen", [times("2026-12-28", "10.00", "16.00"),
      times(holiday, "09.00", "16.00"), closed("2026-12-24")])
    + widget("class", "Vattengympa/vattenträning tider", [times("2026-12-22", "14.00", "15.00")]) + "</main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T12:00Z").sections[0];
  const [family, lap, entry] = section.hours;
  assert.deepEqual(hoursFor(section, family, "2026-12-03"), [{ start: 840, end: 1170 }]);
  assert.deepEqual(publicHoursFor(section, family, "2026-12-28"), [{ start: 600, end: 960 }]);
  assert.deepEqual(hoursFor(section, lap, "2026-12-28"), [{ start: 540, end: 960 }]);
  assert.deepEqual(publicHoursFor(section, lap, "2026-12-28"), [{ start: 600, end: 960 }]);
  assert.deepEqual(hoursFor(section, family, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, entry, "2026-12-24"), []);
  assert.deepEqual(publicHoursFor(section, family, holiday), [{ start: 600, end: 960 }]);
  assert.deepEqual(hoursFor(section, lap, holiday), []);
  assert.equal(hoursFor(section, family, "2026-12-22"), null);
  assert.equal(hoursFor(section, family, "2027-01-08"), null);
  assert(!section.exceptions.some(row => row.from === "2027-02-31"));
});

test("Malung-Sälen distinguishes undated summer hours from a dated open season", () => {
  const season = { id: "summer-pool", name: "Sommarbadet", operator: "Fixture", municipalityCode: "2023",
    format: "summer", url: "https://example.com/", summerHoursPattern: "Öppet alla dagar (\\d{1,2}–\\d{1,2})" };
  const parsed = parseRegistered(season, "<main>Öppet alla dagar 11–19</main>", undefined,
    "2026-07-12", "2026-07-12T08:00:00Z");
  assert.match(parsed.sections[0].visit.notes[0], /11:00–19:00/u);
  assert.equal(availability(parsed, new Date("2026-07-12T10:00:00Z"), true).kind, "unconfirmed");

  const dated = { ...season, format: "datedTjarnhedPool" };
  const announced = '<div class="template-text"><p>Tjärnhedsbadet öppnar 28 maj kl. 10:00.</p>' +
    "<p>Öppet alla dagar 10:00–18:00 tom 30/8 2026.</p></div>";
  const section = parseRegistered(dated, announced, undefined, "2026-07-12", "2026-07-12T08:00:00Z").sections[0];
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-08-30"), [{ start: 600, end: 1080 }]);
  assert.equal(publicHoursFor(section, section.hours[0], "2027-07-12"), null);

  const closed = '<div class="template-text"><p>Tjärnhedsbadet har nu stängt för denna säsong.</p></div>';
  const winter = parseRegistered(dated, closed, undefined, "2026-12-02", "2026-12-02T08:00:00Z");
  assert.equal(availability(winter, new Date("2026-12-02T10:00:00Z"), true).kind, "closed");
});

test("the public swim sentence keeps regular hours, restrictions and seasonal closure distinct", () => {
  const venue = { id: "lovangers-badhus", name: "Lövångers badhus", operator: "Lövångers Folkets Hus", municipalityCode: "2482",
    format: "poolHoursSentence", url: "https://example.com/", hoursPrefix: "^Böljan öppen\\s+", closedPattern: "^Böljan stängd till\\b" };
  const html = "<main><p>Böljan öppen tisdag &amp; torsdag, söndag mellan 16-20</p><p>Barnfritt i poolen kl.19-20</p></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T12:00Z").sections[0];
  assert.deepEqual(section.hours[0].week, [[], [{ start: 960, end: 1200 }], [], [{ start: 960, end: 1200 }], [], [], [{ start: 960, end: 1200 }]]);
  assert.deepEqual(section.hours[0].notes, ["Barnfritt i poolen kl.19-20"]);
  const closure = "<main><p>Böljan stängd till 1/9.</p></main>";
  const summer = parseRegistered(venue, closure, undefined, "2026-08-20", "2026-08-20T12:00Z").sections[0];
  assert.equal(summer.closure.to, "2026-08-31");
  assert.deepEqual(summer.hours, []);
  assert.throws(() => parseRegistered(venue, closure, undefined, "2026-09-02", "2026-09-02T12:00Z"), /after closure/u);
});

test("a section with indoor and outdoor pools matches either setting", () => {
  const now = new Date("2026-12-02T18:00:00Z");
  const mixed = openTestVenue(now);
  mixed.sections[0].environment = "mixed";
  for (const environment of ["indoor", "outdoor"]) {
    assert.equal(findFacilities([mixed], { ...initialFilters(), environment }, "name", undefined, now, true).length, 1);
  }
  assert.equal(translate("sv", "mixed"), "Inomhus och utomhus");
});

test("facility amenities match across pool settings while open status and locations belong to the selected pool", () => {
  const now = new Date("2026-07-12T10:00:00Z");
  const venue = openTestVenue(now);
  const indoor = venue.sections[0];
  indoor.location = [59.32, 18.06];
  indoor.amenities = Object.fromEntries(amenityKeys.filter(key => !["babysim", "divingTower"].includes(key))
    .map(key => [key, { available: true }]));
  indoor.pools.push({ name: "Hoppbassäng med hopptorn", kind: "diving" });
  venue.babysim = stamp(now);
  const outdoor = { ...structuredClone(indoor), id: "fixture-outdoor", name: "Åby utebad", environment: "outdoor",
    location: [59.33, 18.07], amenities: { cafe: { available: true } }, pools: [{ name: "Utomhusbassäng", length: 25 }],
    hours: [{ ...indoor.hours[0], week: Array.from({ length: 7 }, () => [{ start: 780, end: 1020 }]) }] };
  venue.sections.push(outdoor);
  const search = (amenities, options = {}) => findFacilities([venue],
    { ...initialFilters(), environment: "outdoor", amenities: new Set(amenities), ...options }, "name", indoor.location, now, true);

  for (const key of amenityKeys) assert.equal(search([key]).length, 1, key);
  const [result] = search(["classes", "divingTower", "babysim"]);
  assert.equal(result.poolSetting, "outdoor");
  assert.deepEqual(result.sections.map(section => section.id), [outdoor.id]);
  assert.deepEqual(result.nearestSection.location, outdoor.location);
  assert.deepEqual(result.status.today, [{ start: 780, end: 1020 }]);
  assert.equal(confirmedAmenitySetting(venue, "classes"), "indoor");
  assert.equal(confirmedAmenitySetting(venue, "divingTower"), "indoor");
  assert.equal(confirmedAmenitySetting(venue, "babysim"), undefined);
  assert.equal(confirmedAmenitySetting(venue, "cafe"), undefined);
  assert.equal(search(["classes"], { open: true }).length, 0);
  assert.equal(search(["classes"], { open: true, environment: "indoor" }).length, 1);
  outdoor.hours[0].week = indoor.hours[0].week;
  assert.equal(search(["classes"], { open: true }).length, 1);

  indoor.amenities.classes = { available: null };
  venue.classes = { source: stamp(now), date: "2026-07-12", sessions: [{ name: "Vattengympa", start: 600, end: 660 }] };
  assert.equal(search(["classes"]).length, 1);
  assert.equal(confirmedAmenitySetting(venue, "classes"), undefined);
  indoor.amenities.classes = { available: true };
  indoor.environment = "mixed";
  assert.equal(confirmedAmenitySetting(venue, "classes"), undefined);
});

test("amenity filters use the visit date and keep providers open in another section", () => {
  const now = new Date("2026-12-04T10:00:00Z");
  const venue = openTestVenue(now);
  const indoor = venue.sections[0];
  const url = indoor.sources.hours.url;
  indoor.amenities.relaxArea = { available: true };
  indoor.amenities.gym = { available: true };
  indoor.notices = [{ text: "Relaxbadet är stängt.", url, from: "2026-12-03", to: "2026-12-08",
    unavailableAmenities: ["relaxArea"] }];
  venue.babysim = { ...stamp(now), validTo: "2026-12-06" };
  const matches = (key, date) => findFacilities([venue], { ...initialFilters(),
    amenities: new Set([key]), ...(date && { plan: { date, minute: 11 * 60 } }),
  }, "name", undefined, now, true).length;
  assert.equal(matches("relaxArea"), 0);
  assert.equal(matches("relaxArea", "2026-12-08"), 0);
  assert.equal(matches("relaxArea", "2026-12-09"), 1);
  assert.equal(matches("gym"), 1);
  assert.equal(matches("babysim", "2026-12-06"), 1);
  assert.equal(matches("babysim", "2026-12-07"), 0);

  venue.sections.push({ ...structuredClone(indoor), id: "another-pool", notices: [] });
  assert.equal(matches("relaxArea"), 1);
});

test("Ljungsbro lists the named diving pool and the relaxation whirlpool", () => {
  const venue = { id: "ljungsbro-fritidscenter", name: "Ljungsbro Fritidscenter",
    url: "https://www.medley.se/ljungsbro-fritidscenter/", environment: "indoor" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":58.51,"longitude":15.5},"address":{"streetAddress":"Gatan 1"}}</script>';
  const publicWeek = '<table><tbody><tr><td>Simhall</td>' + '<td class="closed">Stängt</td>'.repeat(7) + '</tr></tbody></table>';
  const facts = `<link rel="canonical" href="${venue.url}bad/"><main>
    <h3>Bassänger</h3><div><p>Vi har 3 bassänger. En undervisningsbassäng, en 25-m bassäng och en hoppbassäng.</p></div>
    <h3>Bubbelpool</h3><div><p>I vår Relax har du bland annat tillgång till bubbelpool. Ingen förbokning krävs.</p></div></main>`;
  const parse = html => parseMedley(venue, home, publicWeek, html, "2026-12-03", "2026-12-03T19:00Z").sections[0];
  const section = parse(facts);
  assert.deepEqual(section.pools.filter(pool => pool.kind === "diving" || pool.name === "Bubbelpool"), [
    { name: "Hoppbassäng", kind: "diving" }, { name: "Bubbelpool", kind: "leisure" },
  ]);
  assert.deepEqual(section.amenities.relaxArea, { available: true, source: section.sources.facts });
  const offsite = parse(facts.replace(/ljungsbro-fritidscenter\/bad\//u, "centralbadet/bad/"));
  assert.equal(offsite.pools.some(pool => pool.kind === "diving" || pool.name === "Bubbelpool"), false);
  assert.equal(offsite.amenities.relaxArea, undefined);
  assert.equal(parse(facts.replace("</main>", "<p>Relaxavdelningen är tillfälligt stängd.</p></main>")).amenities.relaxArea, undefined);
});

test("Lögarängsbadet confirms the heated pool's jets on its own indoor pool page", () => {
  const venue = { id: "logarangsbadet", name: "Lögarängsbadet", url: "https://www.medley.se/logarangsbadet/", environment: "indoor" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":59.6,"longitude":16.5},"address":{"streetAddress":"Gatan 1"}}</script>';
  const regularHours = '<td><time datetime="08:00"></time><time datetime="20:00"></time></td>';
  const opening = '<table><tbody><tr><td>Simhall</td>' + regularHours.repeat(7) + '</tr></tbody></table>';
  const description = "Njut av värme och jetstrålarna i vår varmpool.";
  const facts = `<link rel="canonical" href="${venue.url}bad/"><main><h3>Varmpool</h3><div><p>${description}</p></div></main>`;
  const parse = html => parseMedley(venue, home, opening, html, "2026-12-03", "2026-12-03T22:30Z").sections[0];
  assert.deepEqual(parse(facts).amenities.hotTub, { available: true, source: { url: venue.url + "bad/", checkedAt: "2026-12-03T22:30Z" } });
  assert.equal(parse(facts.replace(description, "Här finns en varmpool.")).amenities.hotTub.available, null);
  assert.equal(parse(facts.replace("logarangsbadet/bad/", "sora-simhall/bad/")).amenities.hotTub.available, null);
  assert.equal(parse(facts.replace("</main>", "<p>Bubbelpoolen är tillfälligt stängd.</p></main>")).amenities.hotTub.available, null);
});

test("Centralbadet counts whirlpools from its indoor pool page", () => {
  const venue = { id: "centralbadet", name: "Centralbadet", url: "https://www.medley.se/centralbadet/", environment: "indoor" };
  const home = '<script type="application/ld+json">{"geo":{"latitude":58.6,"longitude":16.2},"address":{"streetAddress":"Gatan 1"}}</script>';
  const regularHours = '<td><time datetime="08:00"></time><time datetime="20:00"></time></td>';
  const opening = '<table><tbody><tr><td>Simhall</td>' + regularHours.repeat(7) + '</tr></tbody></table>';
  const facts = `<link rel="canonical" href="${venue.url}bad/"><main><h3>Bubbelpool</h3><div><p>Njut av värme och bubblor i våra 2 bubbelpooler.</p></div></main>`;
  const parse = html => parseMedley(venue, home, opening, html, "2026-12-03", "2026-12-03T22:30Z").sections;
  const [indoor, outdoor] = parse(facts);
  assert.deepEqual(indoor.amenities.hotTub, { available: true, count: 2, source: indoor.sources.facts });
  assert.equal(outdoor.amenities.hotTub.available, null);
  assert.equal(parse(facts.replace("centralbadet/bad/", "abybadet/bad/"))[0].amenities.hotTub.count, undefined);
});

test("geography uses physical municipalities and a radius matches one qualifying entrance across counties", () => {
  assert.equal(counties.length, 21);
  assert.equal(municipalities.length, 290);
  assert.equal(municipalities.filter(({ code }) => code.startsWith("01")).length, 26);
  const now = new Date("2026-12-02T09:00:00Z");
  const a = openTestVenue(now);
  a.operator = "Medley";
  a.sections[0].location = [59.55, 17.7];
  const b = { ...a, id: "fixture-uppsala", municipality: "Knivsta", municipalityCode: "0330",
    sections: [{ ...a.sections[0], id: "fixture-uppsala-near", location: [59.72, 17.8] },
      { ...a.sections[0], id: "fixture-uppsala-far", location: [60.2, 17.8] }] };
  const all = [a, b];
  const named = { ...initialFilters(), county: "01", municipality: "0180", operator: "Medley" };
  assert.deepEqual(findFacilities(all, named, "name", undefined, now, true).map(result => result.facility.id), [a.id]);
  const near = { ...initialFilters(), radius: 25 };
  const results = findFacilities(all, near, "name", [59.63, 17.74], now, true);
  assert.equal(results.length, 2);
  assert.deepEqual(results.find(result => result.facility.id === b.id).sections.map(section => section.id), ["fixture-uppsala-near"]);
  assert.deepEqual(findFacilities(all, near, "name", undefined, now, true), []);
});

test("official pool galleries retain supplied originals and accept verified photos with blank alt text", () => {
  const page = "https://example.com/swim/";
  const markup = `<div class="gallery">
    <a href="/pools/pool-original.jpg"><img src="/pools/pool-display.jpg" srcset="/pools/pool-small.jpg 640w, /pools/pool-display.jpg 1200w" alt=""></a>
    <img src="/pools/logo.svg" alt="">
  </div>`;
  const photos = registeredImages(page, markup, { selector: ".gallery img", match: "^pool-",
    images: [{ url: "/pools/pool-exterior.jpg", preview: "/pools/pool-exterior-small.jpg", caption: "Pool exterior" }]
  }, { name: "Fixture pool", operator: "A pool operator" });
  assert.equal(photos.length, 2);
  assert.equal(photos[0].url, "https://example.com/pools/pool-exterior.jpg");
  assert.equal(photos[0].preview, "https://example.com/pools/pool-exterior-small.jpg");
  assert.equal(photos[1].url, "https://example.com/pools/pool-original.jpg");
  assert.equal(photos[1].preview, "https://example.com/pools/pool-small.jpg");
  assert.equal(photos[1].caption, "Fixture pool");
  assert.equal(photos[1].source, page);
});

test("reviewed gallery additions preserve existing thumbnails and provide a cover for an empty section", () => {
  const first = { url: "https://example.com/pool.jpg", preview: "https://example.com/pool-small.jpg", cover: true };
  const second = { url: "https://example.com/lane-pool.jpg", source: "https://example.com/gallery", caption: "Simbassängen" };
  const other = { url: "https://example.com/outdoor-pool.jpg", source: "https://example.com/gallery" };
  const fallback = { url: "https://example.com/another-pool.jpg", caption: "" };
  const indoor = { id: "indoor", photos: [first] };
  const outdoor = { id: "outdoor" };
  const existing = { id: "existing", photos: [fallback] };
  const facilities = [{ id: "facility", sections: [indoor, outdoor, existing] }];
  const photos = { indoor: [{ url: first.preview }, second], outdoor: [other], existing: [second], unknown: [first] };
  applyReviewedPhotos(facilities, photos);
  applyReviewedPhotos(facilities, photos);
  assert.deepEqual(indoor.photos, [first, { ...second, cover: false }]);
  assert.deepEqual(outdoor.photos, [{ ...other, cover: true }]);
  assert.ok(gallery(facilities[0]).some(photo => photo.url === second.url));
  assert.deepEqual(facilityThumbnails(facilities).get("existing"), fallback);
  assert.deepEqual(facilityThumbnails(facilities).get("outdoor"), { ...other, cover: true });
  assert.equal(Object.hasOwn(other, "cover"), false);
  assert.equal(Object.hasOwn(second, "cover"), false);

  const preferred = { indoor: [{ ...second, cover: true }] };
  assert.equal(applyReviewedPhotos(facilities, preferred), 1);
  assert.equal(applyReviewedPhotos(facilities, preferred), 0);
  assert.deepEqual(indoor.photos, [{ ...first, cover: false }, { ...second, cover: true }]);
  assert.equal(facilityThumbnails(facilities).get("indoor").url, second.url);

  const preview = "https://example.com/another-pool-small.jpg";
  const withPreview = { existing: [{ ...fallback, preview }] };
  assert.equal(applyReviewedPhotos(facilities, withPreview), 1);
  assert.equal(applyReviewedPhotos(facilities, withPreview), 0);
  assert.deepEqual(existing.photos, [{ ...fallback, preview }, { ...second, cover: false }]);
  assert.deepEqual(facilityThumbnails(facilities).get("existing"), { ...fallback, preview });
});

test("Arena Skövde basin temperatures use the degree glyph and distinguish the training pool", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const source = stamp(new Date("2026-12-03T08:30:00Z"));
  const map = `<main><p>19. Drakpool 34º</p><table>
    <tr><td>19. Drakpool 30º</td><td>20. Utebassäng 30º</td></tr>
    <tr><td>2. Motionsbassäng 29 º</td><td>4. Träningsbassäng 28 º</td></tr></table></main>`;
  const read = id => {
    const { pools, poolTemperatures } = venues.find(venue => venue.id === id);
    const section = { pools };
    refreshNamedPoolTemperatures(section, undefined, poolTemperatures, map, source);
    return section.pools;
  };
  const leisure = read("arena-skovde");
  assert.deepEqual(leisure.find(pool => pool.name === "Drakpool")?.temperature, [30, 30]);
  assert.deepEqual(leisure.find(pool => pool.name === "Utepool")?.temperature, [30, 30]);
  const lap = read("arena-skovde-motionssim");
  assert.deepEqual(lap.map(pool => pool.temperature), [[29, 29], [28, 28]]);
  assert.equal(lap.find(pool => pool.name === "Träningsbassäng")?.restricted, true);
});

test("municipal basin inventories refresh published water temperatures by name", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const cases = [
    ["navet-umea", `<h2>Hur varmt är det i bassängerna?</h2><ul><li>50-metersbassängen: 27°C</li>
      <li>Upplevelsebadet: 30°C</li><li>Hoppbassängen: 28°C</li><li>Multibassängen: 34°C</li>
      <li>Plupp barnbassäng: 32°C</li><li>Bubbelpool: 38°C</li></ul>
      <h2>Relax</h2><p>Multibassängen: 38°C</p>`, [[27, 27], [30, 30], [28, 28], [34, 34], [32, 32], [38, 38]]],
    ["herrljunga-sportcenter", `<h3>Stora bassängen</h3><ul><li>25 x 12,5 meter, 6 banor</li>
      <li>Temperatur 27,7° C</li></ul><h3>Lilla bassängen</h3><ul><li>Temperatur 34,5°</li></ul>`,
    [[27.7, 27.7], [34.5, 34.5]]],
    ["simhallsbadet-malmo", `<h2>50-metersbassäng</h2><ul><li>Djup: 1–1,6 meter.</li>
      <li>Vattentemperatur: 26–27 grader.</li></ul><h2>Undervisningsbassäng</h2><p>Vattentemperatur: 29–30 grader.</p>`,
    [[26, 27]]],
    ["nossebrobadet", `<p>Välkommen och boka in dig till vår ledarledda vattenträning
      Vattenträningen är i vår inomhuspool där vi har 33 varma grader.</p><p>Utomhuspoolen har 23 grader.</p>`, [[33, 33]]],
  ];
  const checkedAt = "2026-12-03T08:30:00Z";
  for (const [id, markup, expected] of cases) {
    const { pools, poolTemperatures: config } = registry.find(venue => venue.id === id);
    const section = { pools };
    const source = { url: config.url, checkedAt };
    const html = "<main>" + markup + "</main>";
    refreshNamedPoolTemperatures(section, undefined, config, html, source);
    assert.deepEqual(section.pools.map(pool => [pool.temperature, pool.temperatureSource]), expected.map(value => [value, source]), id);

    const refreshedAt = { ...source, checkedAt: "2026-12-04T08:30:00Z" };
    const carried = { pools };
    refreshNamedPoolTemperatures(carried, section, config, undefined, refreshedAt);
    assert.deepEqual(carried, section, id);
  }

  const { pools, poolTemperatures: config } = registry.find(venue => venue.id === "navet-umea");
  const section = { pools };
  const amended = `<main><h2>Hur varmt är det i bassängerna?</h2><ul>
    <li>50-metersbassängen: cirka 27–28 grader.</li><li>Upplevelsebadet: målet är 30°C</li>
    <li>Hoppbassängen: 28°C eller varmare</li><li>Multibassängen: 34°C vid babysim</li>
    <li>Bubbelpool: 38°C</li></ul></main>`;
  refreshNamedPoolTemperatures(section, undefined, config, amended, { url: config.url, checkedAt });
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[27, 28], undefined, undefined, undefined, undefined, [38, 38]]);
});

test("Actic partner pool statuses preserve the difference between gym and swimming access", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const nord = venues.find(venue => venue.id === "nordpoolen");
  const hall = venues.find(venue => venue.id === "sporthallens-simhall-hallstahammar");
  const nordGym = nord.amenitiesPages.find(page => page.keys.includes("gym")).url;
  const date = "2026-12-03";
  const checkedAt = date + "T21:55:00Z";
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const pages = new Map([
    [nord.url, `<main><div class="sv-text-portlet"><h2 id="h-Oppettider">Öppettider</h2></div>
      <div class="sv-text-portlet">${days.map(day => `<p>${day} 08.00–20.00</p>`).join("")}</div>
      <p>Samtliga bassänger stänger 30 minuter före ordinarie öppettider.</p>
      <p>På måndagar öppnar äventyret 10.00.</p></main>`],
    [nordGym, "<main><p>Gymleverantören flyttar in i början av januari, då installation av utrustning och de sista förberedelserna påbörjas.</p></main>"],
    [nord.schedule, "<main><p>16.00–16.45 Vattengympa, Bodens Simförening, bana 1–4</p></main>"],
    [hall.url, "<main><p>Sporthallen är för tillfället stängd.</p><p>Här finns också en relaxavdelning med ångbastu.</p></main>"],
    [hall.amenitiesPage.url, `<main><p>Simhallen är tillsvidare stängd, vilket även inkluderar bastu, ångbastu och bubbelpoolen.
      Actics gym samt omklädningsrummen har öppet som vanligt.</p></main>`],
  ]);
  const results = await importRegistered(async url => {
    assert.ok(pages.has(url), "Unexpected fixture URL " + url);
    return pages.get(url);
  }, async (label, read) => [nord.name, hall.name].includes(label) || pages.has(label) ? read() : undefined, undefined, checkedAt, date);
  const amenities = (id, key) => results.find(facility => facility.id === id).sections[0].amenities[key];
  const source = url => ({ url, checkedAt });
  assert.deepEqual(amenities(nord.id, "gym"), { available: false, source: source(nordGym) });
  assert.deepEqual(amenities(nord.id, "classes"), { available: true, source: source(nord.schedule) });
  assert.equal(results.find(facility => facility.id === nord.id).sections[0].hours.some(group => group.kind === "gym"), false);
  assert.deepEqual(amenities(hall.id, "gym"), { available: true, source: source(hall.amenitiesPage.url) });
  for (const key of ["sauna", "hotTub", "relaxArea"]) {
    assert.deepEqual(amenities(hall.id, key), { available: false, source: source(hall.amenitiesPage.url) });
  }
});

test("Piteå lane counts come from the named pool description", async () => {
  const { default: registry } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const checkedAt = "2026-12-03T23:35:00Z";
  const question = "<h3>Jag vill motionssimma och undrar hur många banor som finns tillgängliga?</h3>";
  const cases = [
    { id: "ojeby-simhall", lanes: 5, evidence: question
      + "<p>Det finns 5st motionssimbanor i vår 25-metersbassängen. Vissa tider är bassängen delad med Pitesimklubb.</p>" },
    { id: "munksunds-simhall", lanes: 4, evidence: question
      + "<p>Det finns 4st motionssimbanor i vår 25-metersbassängen. Vissa tider är bassängen delad med Pitesimklubb.</p>" },
    { id: "norrstrandspoolen", lanes: 3, evidence:
      '<div class="panel-body"><p>Det finns 3st motionssimbanor i 25-metersbassängen.</p></div>' },
  ];
  const otherPool = "<h3>Annat bad</h3><p>Det finns 9st motionssimbanor.</p>";
  for (const { id, lanes, evidence } of cases) {
    const venue = registry.find(item => item.id === id);
    const source = { url: venue.poolLaneCounts.url ?? venue.url, checkedAt };
    const section = { pools: venue.pools };
    refreshNamedPoolLaneCounts(section, undefined, venue.poolLaneCounts, "<main>" + evidence + otherPool + "</main>", source);
    assert.deepEqual(section.pools.map(pool => [pool.lanes, pool.lanesSource]),
      [[lanes, source], ...venue.pools.slice(1).map(() => [undefined, undefined])]);
    refreshNamedPoolLaneCounts(section, undefined, venue.poolLaneCounts, "<main>" + otherPool + "</main>", source);
    assert.ok(section.pools.every(pool => pool.lanes === undefined));
  }
});

test("Pontusbadet and Nordpoolen scope small-pool temperatures to the published readings", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const pontus = registry.find(venue => venue.id === "pontusbadet");
  const pontusSection = { pools: pontus.pools };
  const checkedAt = "2026-12-03T08:30:00Z";
  const pontusSource = { url: pontus.url, checkedAt };
  refreshNamedPoolTemperatures(pontusSection, undefined, pontus.poolTemperatures, `<main>
    <h3>Vattentemperatur</h3><p>Våra bassänger håller en temperatur på omkring 27–28 grader.
    När det står att lilla bassängen är uppvärmd ligger temperaturen runt 32–33 grader.</p></main>`, pontusSource);
  assert.deepEqual(pontusSection.pools, pontus.pools.map(pool =>
    ({ ...pool, temperatureRangeApproximate: [27, 28], temperatureSource: pontusSource })));

  const nord = registry.find(venue => venue.id === "nordpoolen");
  const nordSection = { pools: nord.pools };
  const nordSource = { url: nord.poolTemperatures.url, checkedAt };
  refreshNamedPoolTemperatures(nordSection, undefined, nord.poolTemperatures, `<main>
    <h2>Undervisningsbassäng</h2><p>Djupet varierar mellan 50 och 80 centimeter och vattnet håller cirka 30 grader.</p>
    <h2>Barnbassäng</h2><p>Djupet varierar mellan 15 och 25 centimeter och vattnet håller cirka 33 grader.</p></main>`, nordSource);
  assert.deepEqual(nordSection.pools.filter(pool => pool.temperatureApproximate !== undefined)
    .map(pool => [pool.name, pool.temperatureApproximate]), [["Undervisningsbassängen", 30]]);
  assert.deepEqual(nordSection.pools[1].temperatureSource, nordSource);
});

test("Luleå basin temperatures retain approximate values and separate Hertsö's extra heating", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const hertso = registry.find(venue => venue.id === "hertso-badhus");
  const checkedAt = "2026-12-04T08:30:00Z";
  const source = { url: hertso.url, checkedAt };
  const section = { pools: hertso.pools };
  const facts = "<main><h3>Vattentemperatur</h3>" +
    "<p>Stora bassängen håller en temperatur på 27-28 grader, multibassängen 30 grader och barnbassängen ca 33 grader.</p>" +
    "<p>Multibassängen kommer vara uppvärmd till ca 33 grader på lördag, söndag samt måndag.</p></main>";
  for (const config of hertso.poolTemperatures) refreshNamedPoolTemperatures(section, undefined, config, facts, source);
  assert.deepEqual(section.pools.map(pool => [pool.temperature, pool.temperatureApproximate]), [
    [[27, 28], undefined], [undefined, 33], [[30, 30], undefined],
  ]);
  assert.ok(section.pools.every(pool => pool.temperatureSource.url === hertso.url));
  const exceptionalOnly = facts.replace(/<p>Stora bassängen[^<]+<\/p>/u, "");
  const retry = { pools: hertso.pools };
  for (const config of hertso.poolTemperatures) refreshNamedPoolTemperatures(retry, section, config, exceptionalOnly, source);
  assert.deepEqual(retry.pools, hertso.pools);

  for (const id of ["aronsbadet", "ranepoolen"]) {
    const outdoor = registry.find(venue => venue.id === id);
    const { poolTemperatures } = outdoor;
    const section = { pools: outdoor.pools };
    const source = { url: outdoor.url, checkedAt };
    refreshNamedPoolTemperatures(section, undefined, poolTemperatures, "<main><h2>" + poolTemperatures.heading +
      "</h2><p>Hur varmt är vattnet i poolerna?<br>Det håller omkring 28 grader.</p></main>", source);
    assert.deepEqual(section.pools, outdoor.pools.map(pool =>
      ({ ...pool, temperatureApproximate: 28, temperatureSource: source })));
  }
});

test("Åbybadet refreshes each play pool from its own municipal page", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const { pools, poolTemperatures } = registry.find(venue => venue.id === "abybadet-molndal");
  const section = { pools };
  const checkedAt = "2026-12-03T08:30:00Z";
  const readings = [["Lilla lekbassängen", 34], ["Stora lekbassängen", 32]];
  const sources = readings.map(([name, temperature]) => {
    const config = poolTemperatures.find(item => item.heading === name);
    const source = { url: config.url, checkedAt };
    const html = `<main><h1>${name}</h1><p>Temperatur: ${temperature} grader</p>
      <h1>En annan bassäng</h1><p>Temperatur: 28 grader</p></main>`;
    refreshNamedPoolTemperatures(section, undefined, config, html, source);
    return source;
  });
  assert.deepEqual(section.pools.map(pool => [pool.name, pool.temperature, pool.temperatureSource])
    .filter(([name]) => /lekbassäng/iu.test(name)), readings.map(([name, temperature], index) =>
    [name, [temperature, temperature], sources[index]]));
});

test("Actic refreshes the 25-metre pool temperature from the venue's own swim school page", async () => {
  const cases = [
    ["actic-halmstad-simhallsbadet", "Actic Simhallsbadet Halmstad", "gym-i-halmstad/halmstad-simhallsbadet", "Actic Halmstad Simhallsbadet"],
    ["kristiansborgsbadet", "Kristiansborgsbadet", "gym-i-vasteras/vasteras-kristiansborgsbadet", "Actic Kristiansborgsbadet"],
    ["delphinenbadet", "Delphinenbadet", "gym-i-lund/lund-delphinenbadet", "Actic Lund Delphinenbadet"],
  ].map(([id, name, path, heading]) => ({ id, name, heading, base: "https://www.actic.se/hitta-gym/" + path + "/" }));
  const schoolPage = (heading, content) => "<main><h1>Simskola</h1><h2>" + heading + "</h2>" + content + "</main>";
  const lapPhrase = "<p>Simskolan bedrivs i en 25-metersbassäng med en vattentemperatur på ";
  const hours = '<ul id="oppettider"><li><ul class="page-component-center-open-hours-item"><li><span>BAD</span></li><li><ul>'
    + ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"].map(day => "<li>" + day + " 08:00–20:00</li>").join("")
    + "</ul></li></ul></li></ul>";
  const run = (range, previous, stamp) => importRegistered(async url => {
    const venue = cases.find(venue => url.startsWith(venue.base));
    if (url !== venue.base + "simskola/") return hours;
    if (range === "redirected") return schoolPage("Actic Växjö Simhall", lapPhrase + "29 grader.</p>");
    return schoolPage(venue.heading, venue.id === "delphinenbadet" ? "<ul><li>Vattentemperatur: 27 grader</li></ul>" : lapPhrase + range + "</p>");
  }, async (name, fn) => {
    if (!cases.some(venue => name === venue.name || name.startsWith(venue.base))) return;
    try { return await fn(); } catch { return undefined; }
  }, previous, stamp, "2026-12-03");
  const stamp = "2026-12-03T08:30:00Z";
  const later = "2026-12-03T09:00:00Z";
  const pool = (facilities, id) => facilities.find(venue => venue.id === id).sections[0].pools[0];
  const facilities = await run("cirka 27–28 grader, vilket är standard för en motionsbassäng.", undefined, stamp);
  for (const { id, base } of cases) {
    assert.deepEqual(pool(facilities, id).temperature, id === "delphinenbadet" ? [27, 27] : [27, 28]);
    assert.deepEqual(pool(facilities, id).temperatureSource, { url: base + "simskola/", checkedAt: stamp });
  }
  const redirected = await run("redirected", { facilities }, later);
  for (const { id } of cases) assert.deepEqual(pool(redirected, id), pool(facilities, id));
  const updated = await run("28,5 grader.", { facilities }, later);
  assert.deepEqual(pool(updated, cases[0].id).temperature, [28.5, 28.5]);
  assert.equal(pool(updated, cases[0].id).temperatureSource.checkedAt, later);
  const removed = await run("en opublicerad nivå. Bastun håller 35 grader.", { facilities }, later);
  assert.equal(pool(removed, cases[0].id).temperature, undefined);
});

test("Actic and partner pool temperatures follow their named basin and published precision", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const checkedAt = "2026-12-03T08:30:00Z";
  const cases = [
    ["actic-vaxjo-simhall", "<main><p>På simskolan i Växjö simhall simmar vi i multibassängen där vattnet är cirka 29 grader.</p>"
      + "<p>På Solvändan är vattnet cirka 33 grader.</p></main>", { Multibassäng: { temperatureApproximate: 29 } }],
    ["actic-vaxjo-simhall", "<div class='sa-paragraph__body'><div>I multibassängen är temperaturen ca 30 grader. "
      + "I 25-metersbassängen är det ca 27,5 grader.</div></div>", { Motionsbassäng: { temperatureApproximate: 27.5 } }, 1],
    ["maserhallen", "<main><p>Multibassängen är 25 x 8 meter och har en vattentemperatur på 32–34 grader.</p>"
      + "<p>Luften håller 28 grader.</p></main>", { Multibassängen: { temperature: [32, 34] } }],
    ["farila-sim-och-sporthall", "<div class='pagecontent'><p>Simbassängen i Färila simhall är 8 x 16 meter med en vattentemperatur på cirka 28°. "
      + "Undervisningsbassängen är 5 x 8 meter och håller cirka 33°.</p></div>",
    { "Stora bassängen": { temperatureApproximate: 28 }, Undervisningsbassängen: { temperatureApproximate: 33 } }],
  ];
  for (const [id, html, expected, configIndex = 0] of cases) {
    const venue = registry.find(entry => entry.id === id);
    const config = [venue.poolTemperatures].flat()[configIndex];
    const source = { url: config.url ?? venue.url, checkedAt };
    const section = { pools: venue.pools };
    refreshNamedPoolTemperatures(section, undefined, config, html, source);
    assert.deepEqual(section.pools, venue.pools.map(pool => expected[pool.name]
      ? { ...pool, ...expected[pool.name], temperatureSource: source } : pool));
    const retry = { pools: venue.pools };
    refreshNamedPoolTemperatures(retry, section, config, undefined, { ...source, checkedAt: "2026-12-04T08:30:00Z" });
    assert.deepEqual(retry.pools, section.pools);
  }
});

test("Byske and Kalix attach published temperatures to the named basins", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const checkedAt = "2026-12-04T08:30:00Z";
  const byske = registry.find(entry => entry.id === "byske-badhus");
  const byskePlace = skellefteaPoolDetails(load('<div class="sol-collapsible"><h2><button>Våra bassänger</button></h2>' +
    '<div class="sv-decoration-content"><p><strong>Simbassäng:</strong> Det är 3 meter djupt.</p>' +
    '<p><strong>Barnbassäng:</strong> Bassängens temperatur är 33 grader.</p></div></div>'), byske.url);
  const byskeSource = { url: byske.poolTemperatures.url, checkedAt };
  refreshNamedPoolTemperatures(byskePlace, undefined, byske.poolTemperatures,
    "<main><p>Simbassäng: Bassängens temperatur är 28 grader. Djupaste delen är 3 m.</p>" +
    "<p>Barnbassäng: Bassängens temperatur är 33 grader.</p></main>", byskeSource);
  assert.deepEqual(byskePlace.pools.map(pool => [pool.name, pool.temperature, pool.temperatureSource]), [
    ["Simbassäng", [28, 28], byskeSource], ["Barnbassäng", [33, 33], undefined],
  ]);

  const kalix = registry.find(entry => entry.id === "kalix-sportcity");
  const kalixPlace = { pools: kalix.pools };
  const kalixSource = { url: kalix.poolTemperatures.url, checkedAt };
  refreshNamedPoolTemperatures(kalixPlace, undefined, kalix.poolTemperatures,
    '<main><div class="page-article-introduction"><p>I SportCitys stora bassäng är det alltid 28 grader.</p></div>' +
    '<div class="editor-content"><p>I badet finns flera bassänger. Vi erbjuder barnbassäng 32 grader, 25 meters bassäng 28 grader. ' +
    "Vi har också bubbelpool och bastu.</p></div></main>", kalixSource);
  assert.deepEqual(kalixPlace.pools.map(pool => [pool.name, pool.temperature, pool.temperatureSource]), [
    ["Stora bassängen", [28, 28], kalixSource], ["Barnbassängen", [32, 32], kalixSource], ["Bubbelpool", undefined, undefined],
  ]);
});

test("Aquarena scopes basin temperatures and expires dated renovation details", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "aquarena-soderhamn");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const regular = "<table><caption>Öppettider Aquarena</caption><tr><th>Dag</th><th>Öppet</th></tr>" +
    days.map(day => "<tr><td>" + day + "</td><td>07.00-20.00</td></tr>").join("") + "</table>";
  const holidays = "<table><caption>Öppettider helgdagar</caption><tr><th>Helgdag</th><th>Öppet</th></tr>" +
    "<tr><td>Nyårsdagen</td><td>Stängt</td></tr></table>";
  const hours = regular + holidays + "<div class='sv-text-portlet-content'>Kassan stänger en timme innan. " +
    "Bassängerna stänger 30 minuter innan.</div>";
  const facts = "<main><p>Just nu pågår en ombyggnation i Barn- och äventyrsdelen. Följande gäller:" +
    "- Barndelen/Lagunen är öppen förutom 8-11/12 (v. 50). - Rutschkanan är stängd. Öppnar fredag 18/12.</p>" +
    "<h3>Stora bassängen</h3><p>7 stycken 25 meter långa simbanor med varierande djup från 1,2m till 1,8m. " +
    "Temperatur ca. 26-27 grader.</p><h3>Undervisningsbassängen</h3><p>Temperatur ca. 32-33 grader.</p>" +
    "<h3>Hoppdelen</h3><p>Bassängens djup är 3.8 meter.</p>" +
    "<p>Här finns vår barnbassäng Lagunen. Temperatur ca. 33 grader.</p></main>";
  const stamp = "2026-12-04T08:30:00Z";
  const run = (today, previous) => importRegistered(async url => {
    if (url === venue.url) return facts;
    if (url === venue.hoursUrl) return hours;
    throw new Error("Unconfigured fixture URL " + url);
  }, async (name, fn) => {
    if (name !== venue.name && !name.startsWith(venue.url.split("/aquarena-hallasen")[0])) return;
    try { return await fn(); } catch { return undefined; }
  }, previous, stamp, today);
  const result = await run("2026-12-04");
  const section = result.find(facility => facility.id === venue.id).sections[0];
  assert.deepEqual(section.pools.map(pool => [pool.temperature, pool.temperatureApproximate]), [
    [[26, 27], undefined], [[32, 33], undefined], [undefined, 33], [undefined, undefined],
  ]);
  assert.equal(section.pools[0].lanes, 7);
  assert.deepEqual(section.pools[2].temperatureSource, { url: venue.url, checkedAt: stamp });
  const [lagoon, slide] = venue.visitPages.filter(page => page.validTo).map(page => page.rules[0].text);
  assert.ok(section.visit.notes.includes(lagoon));
  assert.ok(section.visit.notes.includes(slide));
  const later = await run("2026-12-12", { facilities: result });
  const laterNotes = later.find(facility => facility.id === venue.id).sections[0].visit.notes;
  assert.ok(!laterNotes.includes(lagoon));
  assert.ok(laterNotes.includes(slide));
  const expired = await run("2026-12-18", { facilities: later });
  assert.ok(!expired.find(facility => facility.id === venue.id).sections[0].visit.notes.includes(slide));
});

test("Iggesund assigns both readings from the shared sentence to their named basins", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "iggesunds-badhus");
  const section = { pools: venue.pools };
  const source = { url: venue.url, checkedAt: "2026-12-04T08:30:00Z" };
  refreshNamedPoolTemperatures(section, undefined, venue.poolTemperatures, "<main><ul>" +
    "<li>en vattentemperatur på 28 grader i stora bassängen och 32,5 grader i barnbassängen.</li>" +
    "<li>en bubbelpool som håller 38 grader</li></ul></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[28, 28], [32.5, 32.5], undefined]);
});

test("Sundbyberg keeps seasonal water temperatures and dated activity restrictions attached to their pool", async () => {
  const home = "https://www.sundbyberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall-och-gym";
  const hours = ["Simhallens öppettider", "Gymmets öppettider", "Kaféet och receptionens öppettider"].map(title =>
    '<div><header><h2>' + title + '</h2></header><li class="date"><span class="date-text">Torsdag 3 december</span><span class="right">06.30–20.30</span></li></div>').join("");
  const slot = (day, note) => '<li class="date"><span class="date-text">' + day + '</span><div class="right"><div class="times"><span>' + note
    + '</span><span class="date-time">Klockan 09.30–11.45</span></div></div></li>';
  const facts = '<main><div><h2>Undervisningsbassäng</h2><p>Bassängen är 1<span>7</span> meter lång.</p>'
    + '<ul><li>Bassängvattnet är 28,5 grader varmt.</li><li>Från september till maj är vattnet upp till 31 grader på torsdagar.</li></ul></div>'
    + '<div class="sv-se-soleil-openingHours-week" id="lek"><h2>Lek i multibassängen</h2><ul>'
    + slot("Torsdag 3 december", "Ingen lek") + slot("Fredag 4 december", "Djup 135-150 centimeter") + slot("Torsdag 10 december", "")
    + "</ul></div></main>";
  const run = (details, previous, stamp) => importRegistered(async url => {
    if (url === home + "/oppettider") return "<main>" + hours + "</main>";
    if (url === home + "/bassanger") return details;
    return "<main><p>Det finns både torr-och våtbastu.</p><ul><li>entré och entréhall tillgänglig för rullstolsburen</li></ul></main>";
  }, async (name, fn) => {
    if (name === home + "/bassanger" && !details) return undefined;
    if (name === "Sundbybergs simhall" || name.startsWith(home)) return fn();
  }, previous, stamp, "2026-12-03");
  const stamp = "2026-12-03T08:30:00Z";
  const facilities = await run(facts, undefined, stamp), section = facilities[0].sections[0];
  assert.deepEqual(section.pools, [{ name: "Undervisningsbassäng", kind: "teaching", length: 17, temperature: [28.5, 31] }]);
  assert.ok(section.visit.notes.some(note => /torsdagar/u.test(note)));
  assert.deepEqual(section.schedules[0], { title: "Lek i multibassängen", url: home + "/bassanger#lek",
    from: "2026-12-03", to: "2026-12-04", checkedAt: stamp, windows: [
      { date: "2026-12-03", start: 570, end: 705, publicLanes: null, activities: ["Ingen lek"] },
      { date: "2026-12-04", start: 570, end: 705, publicLanes: null, activities: ["Djup 135-150 centimeter"] },
    ] });
  assert.equal(section.amenities.accessible.available && section.amenities.cafe.available && section.amenities.sauna.available, true);
  const retry = (await run(undefined, { facilities }, "2026-12-03T09:00:00Z"))[0].sections[0];
  assert.deepEqual(retry.schedules, section.schedules);
  assert.deepEqual(retry.sources.details, section.sources.details);
});

test("Örnsköldsvik refreshes verified pool measurements and splits municipal swimming sessions", async () => {
  const name = "Köpmanholmens simhall";
  const endpoint = "https://ornskoldsvik.ibgo.se/APIBooking/GetFacilityObjectInformation/92";
  const page = '<main><p><strong>' + name + '</strong></p><p>Allmänhetens bad: Helgfria fredagar 17:00 - 20:00.</p>'
    + '<p>Familjebad 17.00 - 18.00, allmänt bad 18:00 - 20:00.</p><p>Allmänhetens motionssim: Helgfria onsdagar 18:00–19:30.</p>'
    + '<p>Tiderna gäller: 11 september–18 december och 6 januari–28 april.</p><a href="/boka">Boka lokal</a></main>';
  const record = { facilityName: "Simhallar", objectName: "Köpmanholmen Simhall",
    generalInformation: "Storlek 6 x 16,3 m Banor 4st Bastu 2st<br>Hyrning av tider sker via Kultur o Fritid 0660-88 114" };
  const run = (details, previous, stamp) => importRegistered(async (url, format) => {
    if (url !== endpoint) return page;
    assert.equal(format, "json");
    return details;
  }, async (key, fn) => {
    if (key === name) return fn();
    if (key === endpoint) {
      try { return await fn(); } catch { return undefined; }
    }
  }, previous, stamp, "2026-12-03");
  const stamp = "2026-12-03T08:30:00Z";
  const facilities = await run(record, undefined, stamp), section = facilities[0].sections[0];
  assert.deepEqual(section.hours.filter(group => group.validTo === "2026-12-18").map(group => [group.label, ...group.week.flat()]), [
    ["Familjebad", { start: 1020, end: 1080 }], ["Allmänt bad", { start: 1080, end: 1200 }], ["Motionssim", { start: 1080, end: 1170 }],
  ]);
  assert.deepEqual(section.pools, [{ name: "Simbassäng", kind: "lap", length: 16.3, width: 6, lanes: 4 }]);
  assert.deepEqual(section.amenities.sauna, { available: true, count: 2 });
  assert.equal(section.contact.phone, "0660-88 114");
  assert.equal(section.booking[0].url, "https://www.ornskoldsvik.se/boka");
  const retry = (await run({ ...record, objectName: "Björna Simhall" }, { facilities }, "2026-12-03T09:00:00Z"))[0].sections[0];
  assert.deepEqual(retry.pools, section.pools);
  assert.deepEqual(retry.sources.details, { url: endpoint, checkedAt: stamp });
  const conflicting = (await run({ ...record, generalInformation: record.generalInformation + "<br>Storlek 8 x 25 m" },
    { facilities }, "2026-12-03T09:30:00Z"))[0].sections[0];
  assert.deepEqual(conflicting.pools, section.pools);
  assert.deepEqual(conflicting.sources.details, { url: endpoint, checkedAt: stamp });
  const listed = (await run({ ...record, generalInformation: "<h5>Köpmanholmens simhall</h5>Banor Omklädningsrum Dusch Bastu<br>" },
    { facilities }, stamp))[0].sections[0];
  assert.deepEqual(listed.pools, []);
  assert.deepEqual(listed.amenities.sauna, { available: true, source: { url: endpoint, checkedAt: stamp } });
  const removed = (await run({ ...record, generalInformation: "Banor Omklädningsrum Dusch. Bastu saknas." }, { facilities }, stamp))[0].sections[0];
  assert.equal(removed.amenities.sauna.available, null);
});

test("Bredbyn withholds conflicting lengths and retains corroborated lanes and sauna", async () => {
  const name = "Bredbyns simhall";
  const url = "https://ornskoldsvik.ibgo.se/APIBooking/GetFacilityObjectInformation/90";
  const page = '<main><p><strong>' + name + '</strong></p><p>Allmänhetens bad helgfria fredagar 17:30–20:30.</p>'
    + '<p>Tiderna gäller: 4 september–18 december.</p></main>';
  const run = async (length, previous) => (await importRegistered(async key => key === url ? {
    facilityName: "Simhallar", objectName: "Bredbyn Simhall", generalInformation: "Storlek 8 x " + length + " meter Banor 4st Bastu 1st",
  } : page, async (key, fn) => {
    if (key === name || key === url && length) return fn();
  }, previous, "2026-12-03T08:30:00Z", "2026-12-03"))[0];
  const facility = await run(16), [section] = facility.sections;
  assert.deepEqual(section.pools, [{ name: "Simbassäng", kind: "lap", lanes: 4 }]);
  assert.equal(section.amenities.sauna.count, 1);
  section.pools[0].length = 16;
  assert.equal((await run(undefined, { facilities: [facility] })).sections[0].pools[0].length, undefined);
  assert.equal((await run(20)).sections[0].pools[0].length, 20);
});

test("Sävsjö scopes written temperature ranges to each basin", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "familjebadet-savsjo");
  const section = { pools: venue.pools };
  const [lap, adventure, whirlpool] = venue.poolTemperatures;
  const checkedAt = "2026-12-04T08:30:00Z";
  const source = config => ({ url: config.url, checkedAt });

  refreshNamedPoolTemperatures(section, undefined, lap,
    "<main><p>Vår stora bassäng är 25 meter lång och har en vattentemperatur på 28 till 29 grader.</p></main>", source(lap));
  refreshNamedPoolTemperatures(section, undefined, adventure,
    "<main><p>I äventyrsbassängen är vattnet lite varmare, 32 till 33 grader.</p>" +
    "<p>Den lilla barnpoolen har ett maxdjup på endast tio centimeter och vattnet är 32 till 33 grader varmt.</p>" +
    "<p>Rutschbanan har en separat landningsbassäng som är en meter djup och har en vattentemperatur på 32 till 33 grader.</p></main>",
    source(adventure));
  refreshNamedPoolTemperatures(section, undefined, whirlpool,
    "<main><p>Motionsbassäng: cirka 29 grader<br>Bubbelpool: cirka 37 grader<br>Övriga bassänger: cirka 32–33 grader</p></main>",
    source(whirlpool));
  assert.deepEqual(section.pools.map(pool => [pool.temperature, pool.temperatureApproximate, pool.temperatureSource]), [
    [[28, 29], undefined, source(lap)],
    [[32, 33], undefined, source(adventure)],
    [[32, 33], undefined, source(adventure)],
    [[32, 33], undefined, source(adventure)],
    [undefined, 37, source(whirlpool)],
  ]);
});

test("Eddahallen fills the reviewed lap length and lane count on fresh and retained pool inventories", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "eddahallen");
  const openingHours = ["fredag 4", "lördag 5", "söndag 6", "måndag 7", "tisdag 8", "onsdag 9", "torsdag 10"].map((day, index) =>
    ({ date: day + " december", time: "07:00–09:00", isToday: index === 0 }));
  const opening = '<main><script type="application/json" data-id="app_data_test">' +
    JSON.stringify({ items: [{ name: "Eddahallen", openingHours }] }) + "</script></main>";
  const facts = `<div class="sol-collapsible"><h2><button>Våra bassänger</button></h2><div class="sv-decoration-content">
    <p><strong>Motions-/simbassängen</strong>, Eddahallens största bassäng.</p>
    <p><strong>Multibassängen</strong>, aktivitets- och utbildningsbassäng.</p></div></div>`;
  const run = async (factsReadable, prior) => (await importRegistered(async url => url === venue.hoursUrl ? opening : facts,
    (key, fn) => key === venue.name || key === venue.url && factsReadable ? fn() : undefined,
    prior, "2026-12-04T05:30:00Z", "2026-12-04"))[0];
  const refreshed = await run(true);
  const { lanesSource } = venue.reviewedLapPoolLaneCounts["Motions-/simbassängen"];
  assert.deepEqual(refreshed.sections[0].pools, [
    { name: "Motions-/simbassängen", kind: "lap", length: 25, lanes: 8, lanesSource },
    { name: "Multibassängen", kind: "teaching" },
  ]);
  const prior = structuredClone(refreshed);
  prior.sections[0].pools[0] = { name: "Motions-/simbassängen", kind: "lap" };
  const retained = await run(false, { facilities: [prior] });
  assert.deepEqual(retained.sections[0].pools, refreshed.sections[0].pools);
  assert.deepEqual(prior.sections[0].pools[0], { name: "Motions-/simbassängen", kind: "lap" });
});

test("registered, dated public hours do not repeat and missing required sources stay unconfirmed", () => {
  const venue = { id: "fixture-dated", name: "Dated", operator: "Fixture", municipalityCode: "0192",
    format: "datedList", url: "https://example.com/",
    groups: [{ heading: "^Simhallens öppettider$", label: "Simhall", kind: "swim" }] };
  const markup = `<main><div><header><h2>Simhallens öppettider</h2></header>
    <ul><li class="date"><span class="date-text">Onsdag 2 december</span>
      <span class="right">06.30–12.00, 15.00–20.30</span></li></ul></div></main>`;
  const at = new Date("2026-12-02T10:00:00Z");
  const dated = parseRegistered(venue, markup, markup, "2026-12-02", at.toISOString());
  const section = dated.sections[0];
  assert.deepEqual(section.exceptions[0].intervals, [{ start: 390, end: 720 }, { start: 900, end: 1230 }]);
  assert.equal(availability(dated, at, true).kind, "open");
  assert.equal(availability(dated, at, true, [section], { date: "2026-12-09", minute: 660 }).kind, "unconfirmed");
  const incomplete = parseRegistered({ ...venue, exceptionsUrl: "https://example.com/notices/" },
    markup, markup, "2026-12-02", at.toISOString());
  assert.equal(availability(incomplete, at, true).kind, "unconfirmed");
});

test("Haganäsbadet publishes one public lane only on the calendar's open lunch-swim dates", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "haganasbadet");
  const today = "2026-12-04";
  const opening = venue.groups.map(({ label, calendar, calendarId }) => {
    const item = (isOpen, isToday = false) => ({ name: calendar, isToday,
      currentRule: { isOpen, opens: ["12.00"], closes: ["13.00"] } });
    const daysMap = {
      "2026-12-03": { items: [item(true)] },
      [today]: { items: [item(label !== "Lunchsim", true)] },
      "2026-12-07": { items: [item(true)] },
      "2026-12-08": { items: [item(false)] },
    };
    return `<script>AppRegistry.registerInitialState('${calendarId}', ${JSON.stringify({ daysMap })});</script>`;
  }).join("");
  const checkedAt = "2026-12-04T08:00:00Z";
  const [section] = parseRegistered(venue, [opening], undefined, today, checkedAt).sections;
  const lunch = section.hours.find(group => group.label === "Lunchsim");
  assert.deepEqual(hoursFor(section, lunch, today), []);
  assert.deepEqual(hoursFor(section, lunch, "2026-12-07"), [{ start: 720, end: 780, note: "Endast en bana" }]);
  assert.deepEqual(hoursFor(section, lunch, "2026-12-08"), []);
  assert.equal(publicHoursFor(section, lunch, "2026-12-14"), null);
  const dated = section.schedules.filter(schedule => schedule.windows?.length);
  assert.deepEqual(dated, [{
    title: "Motionssim och banor", url: venue.hoursUrl, checkedAt, length: 25,
    from: "2026-12-07", to: "2026-12-07",
    windows: [{ date: "2026-12-07", start: 720, end: 780, publicLanes: 1, activities: ["Lunchsim"] }],
  }]);
});

test("Gislebadet preserves exact weekday lap limits and applies municipal holiday overrides", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(item => item.id === "gislebadet");
  const table = (heading, rows) => `<div><h2>${heading}</h2></div><div class="sv-text-portlet">
    <table><tr><th>Dag</th><th>Tid</th></tr>
      ${rows.map(([day, time]) => `<tr><th>${day}</th><td>${time}</td></tr>`).join("")}</table></div>`;
  const opening = `<main><ul><li>Insläppet stänger 30 minuter före stängning.</li></ul>
    ${table("Öppettider Gislebadet - stora bassängen", [
      ["Måndag", "14.00-20.30 (kl 17.15-19.15 endast 2 banor)"],
      ["Tisdag", "06.00-07.30, 14.00-20.30 (17.15-19.15, 2 banor och 2*25 m på djupa delen)"],
      ["Onsdag", "14.00-20.30"],
      ["Torsdag", "14.00-20.30"],
      ["Fredag", "14.00-18.30 (15.00-17.00 begränsat antal banor)"],
      ["Lördag", "10.00-15.30"],
      ["Söndag", "10.00-15.30"],
    ])}
    ${table("Öppettider Gislebadet - lilla bassängen", [
      ["Måndag", "14.00-20.30 (kl 17.15-19.15 endast småbarnsbad)"],
      ...["Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"].map(day => [day, "Stängt"]),
    ])}
    ${table("Öppettider storhelger Gislebadet och Hörsjöbadet", [["Juldagen", "Stängt"]])}</main>`;
  const [section] = parseRegistered(venue, opening, undefined, "2026-12-04", "2026-12-04T08:00:00Z").sections;
  const [lap, teaching, entry] = section.hours;
  const before = { start: 840, end: 1035 };
  const after = { start: 1155, end: 1230 };
  assert.deepEqual(hoursFor(section, lap, "2026-12-07"), [
    before, { start: 1035, end: 1155, note: "Endast två motionsbanor" }, after,
  ]);
  assert.deepEqual(hoursFor(section, lap, "2026-12-08"), [
    { start: 360, end: 450 }, before,
    { start: 1035, end: 1155, note: "Två banor samt två 25-metersbanor i den djupa delen" }, after,
  ]);
  assert.deepEqual(hoursFor(section, lap, "2026-12-11")[1],
    { start: 900, end: 1020, note: "Begränsat antal motionsbanor" });
  assert.deepEqual(hoursFor(section, teaching, "2026-12-07")[1],
    { start: 1035, end: 1155, note: "Endast småbarnsbad", restricted: true });
  assert.deepEqual(hoursFor(section, lap, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, entry, "2026-12-25"), []);
});

test("Norrtälje municipal holiday hours preserve pool closing and last admission separately", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const weekday = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const table = (caption, labels, week) => `<table><caption>${caption}</caption>
    <tr><th>Dag</th>${labels.map(label => `<th>${label}</th>`).join("")}</tr>
    ${week.map((row, day) => `<tr><th>${weekday[day]}</th>${row.map(time => `<td>${time}</td>`).join("")}</tr>`).join("")}</table>`;
  const holiday = (december, extra = "", january = "") => `<main><h1>Avvikande öppettider</h1><h2>Jul och Nyår</h2><ul>
    <li>Onsdag 23 december: ${december}</li>
    ${extra}
    <li>Fredag 25 december: stängt</li>
    <li>Tisdag 5 januari: badhuset stänger klockan 18.00. Kassan stänger klockan 17.30.</li>
    ${january}
    <li>Meröppet utgår hela perioden</li>
    </ul></main>`;
  const close = "Vuxensim utgår, badhuset stänger klockan 18.00. Kassan stänger klockan 17.30.";
  const fixtures = [
    { id: "rimbo-badhus",
      opening: table("Öppettider för vuxensim och allmänt bad", ["Vuxensim", "Allmänt bad"], [
        ["Stängt", "Stängt"], ["06.00–09.00", "09.00–13.00 Meröppet* 13.00–19.00"], ["18.00–20.30", "10.00–18.00"],
        ["-", "13.00–19.00"], ["06.00–09.00", "09.00–19.30"], ["10.00–11.00", "11.00–16.00"], ["-", "10.00–16.00"],
      ]) + "<p>Kassan stänger 30 minuter före badtidens slut.</p>",
      exceptions: holiday(close, "<li>Torsdag 24 december, julafton: information kommer inom kort.</li>"),
      morningEnd: 540, unknownDate: "2026-12-24" },
    { id: "hallstavik-badhus",
      opening: table("Ordinarie öppettider", ["Öppettider"], [
        ["Stängt"], ["06.00–10.30 13.00–19.00"], ["13.00–18.00 18.00–20.30 motionssim från 16 år"],
        ["11.45–13.00 Meröppet* 13.00–19.00"], ["06.00–11.30 13.00–19.30"], ["08.00–10.00 Meröppet* 10.00–16.00"], ["10.00–16.00"],
      ]) + "<p>Reception och café stänger 30 minuter innan simhallen stänger.</p>",
      exceptions: holiday("10.00–18.00 " + close, "",
        "<li>Torsdag 7 januari: 10.001–9.00</li><li>Söndag 10 januari: 10.00–16.00</li>")
        .replace("<h2>Jul och Nyår</h2>", "<p>Jul och Nyår</p>"),
      morningEnd: 630, unknownDate: "2027-01-07" },
  ];
  for (const { id, opening, exceptions, morningEnd, unknownDate } of fixtures) {
    const venue = registry.find(item => item.id === id);
    const openingPage = "<main>" + opening +
      "<ul><li>Vi har alltid en bana reserverad för motionssim.</li></ul></main>";
    const encoded = exceptions.replace("<h1>Avvikande öppettider</h1>",
      '<h1 class="information-page-header">Alla planerade avvikande &#xF6;ppettider p&#xE5; ' + venue.name + "</h1>");
    const facility = parseRegistered(venue, openingPage, undefined, "2026-12-03", "2026-12-03T19:00Z", encoded);
    for (const bad of [exceptions, encoded.replace(venue.name, "Norrtälje badhus"),
      encoded.replace("<ul>", "<ul hidden>"), encoded.replace(/<ul>[\s\S]*?<\/ul>/u, "<ul></ul>"),
      encoded.replace(/<h1.*?<\/h1>/u, "<nav>$&</nav>"),
      encoded.replace(/<h1.*?<\/h1>/u, "<div hidden>$&</div>"),
      encoded.replace(/<h1.*?<\/h1>/u, '<div style="visibility: hidden">$&</div>')]) {
      assert.throws(() => parseRegistered(venue, openingPage, undefined, "2026-12-03", "2026-12-03T19:00Z", bad),
        /Unrecognized exception schedule/u);
    }
    const [section] = facility.sections;
    const [swim, entry] = section.hours;
    assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 600, end: 1080 }]);
    assert.deepEqual(hoursFor(section, entry, "2026-12-23"), [{ start: 600, end: 1050 }]);
    assert.deepEqual(hoursFor(section, swim, "2027-01-05"), [{ start: 360, end: morningEnd }, { start: 780, end: 1080 }]);
    assert.deepEqual(hoursFor(section, swim, "2026-12-25"), []);
    assert.deepEqual(hoursFor(section, entry, "2026-12-25"), []);
    assert.equal(publicHoursFor(section, swim, unknownDate), null);
    if (id === "hallstavik-badhus") {
      for (const date of ["2027-01-02", "2027-01-09"]) {
        assert.deepEqual(hoursFor(section, swim, date), [{ start: 600, end: 960 }]);
        assert.deepEqual(hoursFor(section, entry, date), [{ start: 600, end: 930 }]);
      }
      assert.ok(hoursFor(section, swim, "2027-01-16").some(window => window.restricted));
    }
    assert.equal(availability(facility, new Date("2026-12-03T19:00Z"), true, [section],
      { date: "2026-12-23", minute: 1020 }).lastEntry, true);
    if (venue.holidayEvent) {
      assert.ok(section.visit.notes.includes("Vid ordinarie bad är minst en bana reserverad för motionssim."));
      const { date, url } = venue.holidayEvent;
      const event = venue.restrictedHolidayEvent;
      const restricted = "<main><h1>Jullov på Rimbo badhus</h1><h3>Bad för barn med särskilda behov – tisdag 29 december</h3>" +
        "<p>Klockan 10.00–12.00</p><p>Badhuset är reserverat för de som har svårt att komma till oss under allmänhetens tider.</p>" +
        "<p>Observera att föranmälan krävs.</p></main>";
      const pages = new Map([[venue.hoursUrl, openingPage], [venue.exceptionsUrl, encoded], [url,
        '<main><h1>En jul för alla</h1><dl class="eventpage-dl">' +
        "<dt>Plats:</dt><dd>Rimbo, Rimbo badhus</dd><dt>Datum:</dt><dd>24 december</dd>" +
        '<dt>Tid:</dt><dd>11.00–14.00</dd><dt>Kostnad:</dt><dd>Kostnadsfri</dd></dl>' +
        '<div class="eventpage-text"><p>Bad, dusch och bastu finns för den som vill.</p></div></main>'], [event.url, restricted]]);
      const [imported] = await importRegistered(async address => pages.get(address), (key, read) =>
        key === venue.name || pages.has(key) ? read() : undefined, undefined, "2026-12-03T19:00Z", "2026-12-03");
      assert.deepEqual(imported.sections[0].notices.find(note => note.url === url),
        { from: date, to: date, url, text: "En jul för alla 11.00–14.00. Fri entré med bad, dusch och bastu." });
      assert.equal(publicHoursFor(imported.sections[0], imported.sections[0].hours[0], date), null);
      const refreshed = imported.sections[0], programme = refreshed.hours[0];
      assert.deepEqual(hoursFor(refreshed, programme, "2026-12-29"), [{ start: 360, end: 540 }, { start: 780, end: 1140 }]);
      for (const day of ["2026-12-15", "2027-01-19"]) {
        assert.ok(hoursFor(refreshed, programme, day).some(window => window.restricted && window.note.includes("Meröppet")));
      }
      assert.deepEqual(plannedSwimWindows(refreshed, programme, new Date("2026-12-03T19:00Z"),
        { date: event.date, minute: 630 }), []);
      assert.deepEqual(refreshed.notices.find(item => item.url === event.url), {
        from: event.date, to: event.date, url: event.url,
        text: "Bad för barn med särskilda behov 10.00–12.00. Föranmälan krävs.",
      });
      const importer = previous => importRegistered(async address => pages.get(address), (key, read) =>
        key === venue.name || pages.has(key) ? Promise.resolve().then(read).catch(() => undefined) : undefined,
        previous, "2026-12-03T19:30Z", "2026-12-03");
      pages.set(event.url, restricted.replace("<h3>", "<h3 hidden>"));
      const [untrusted] = await importer();
      assert.equal(untrusted.sections[0].notices.some(item => item.url === event.url), false);
      pages.set(venue.exceptionsUrl, "<main><h1>Avvikande öppettider</h1></main>");
      const [retained] = await importer({ facilities: [imported] });
      assert.deepEqual(retained.sections[0].notices.filter(item => item.url === event.url),
        refreshed.notices.filter(item => item.url === event.url));
      for (const changed of [restricted.replace("tisdag 29 december", "onsdag 30 december"),
        restricted.replace("Observera att föranmälan krävs.", "Badtiden är inställd.")]) {
        pages.set(event.url, changed);
        const [superseded] = await importer({ facilities: [imported] });
        assert.equal(superseded.sections[0].notices.some(item => item.url === event.url), false, changed);
      }
      assert.deepEqual(retained.sections[0].sources.status, refreshed.sources.status);
      assert.deepEqual(hoursFor(retained.sections[0], retained.sections[0].hours[0], event.date),
        hoursFor(refreshed, programme, event.date));
    }
  }
  const mainBath = registry.find(item => item.id === "norrtalje-badhus");
  const opening = "<main>" + table("Öppettider för vuxensim och alla åldrar", ["Vuxensim", "Alla åldrar"],
    Array.from({ length: 7 }, () => ["06.30–10.00", "10.00–20.00"])) +
    table("Öppettider för familjedelen", ["Familjedelen"], Array.from({ length: 7 }, () => ["10.00–20.00"])) +
    "<p>Reception, café och entrédörr stänger 30 minuter innan stora bassängen stänger.</p></main>";
  const [section] = parseRegistered(mainBath, opening, undefined, "2026-12-03", "2026-12-03T19:00Z",
    "<main><h1>Alla planerade avvikande &#xF6;ppettider p&#xE5; Norrt&#xE4;lje badhus</h1><ul><li>Torsdag 31 december: 10.00–17.00</li>" +
    "<li>Tisdag 5 januari, trettondagsafton: 06.30–18.00</li>" +
    "<li>Måndag 11 januari, familjedel, hopplagun, vattenrutschbana och varmpool i relaxavdelning stängda för tekniskt underhåll</li>" +
    "<li>Måndag 21 december, undervisningsbassäng stängd för tekniskt underhåll</li></ul></main>").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-31"), [{ start: 600, end: 1020 }]);
  assert.deepEqual(hoursFor(section, section.hours[2], "2026-12-31"), [{ start: 600, end: 990 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-05"), [{ start: 390, end: 1080 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[1], "2027-01-05"), [{ start: 600, end: 1050 }]);
  assert.deepEqual(hoursFor(section, section.hours[1], "2027-01-11"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-11"), section.hours[0].week[0]);
  assert.deepEqual(hoursFor(section, section.hours[1], "2026-12-21"), section.hours[1].week[0]);
});

test("Lund's shared directory attributes reception numbers, basin inventories and kiosks to their named pool", () => {
  const venue = { id: "sandbybadet", name: "Sandbybadet", format: "factsOnly", municipalityCode: "1281",
    url: "https://example.com/bad", poolDetailsFormat: "lundOutdoor", contactHeading: "Kontakta Sandbybadet",
    pools: [{ name: "25 m", kind: "lap", length: 25 }] };
  const page = "<main><h1>Bad</h1><h3>Dalbybadet</h3><p>På Dalbybadet finns 50-metersbassäng och kiosk.</p>" +
    "<h3>Kontakta Dalbybadet</h3><p>Telefon: 046-359 54 36</p>" +
    "<h3>Sandbybadet</h3><p>På Sandbybadet finns 25 metersbassäng, undervisningsbassäng, barnbassäng.</p>" +
    "<h3>Kontakta Sandbybadet</h3><p>Telefon: 046-359 38 30<br>E-post: bad@example.com<br>Hitta hit</p></main>";
  const section = parseRegistered(venue, page, page, "2026-12-03", "2026-12-03T12:00Z").sections[0];
  assert.equal(section.contact.phone, "046-359 38 30");
  assert.equal(section.contact.email, "bad@example.com");
  assert.deepEqual(section.pools.map(pool => pool.kind), ["lap", "teaching", "leisure"]);
  assert.equal(section.pools[0].length, 25);
  assert.notEqual(section.amenities.cafe?.available, true);
  const withKiosk = page.replace("undervisningsbassäng, barnbassäng.", "undervisningsbassäng, barnbassäng och kiosk.");
  const updated = parseRegistered(venue, withKiosk, withKiosk, "2026-12-03", "2026-12-03T12:00Z").sections[0];
  assert.deepEqual(updated.amenities.cafe, { available: true, source: { url: venue.url, checkedAt: "2026-12-03T12:00Z" } });
  const kioskAfterBasin = page.replace("På Sandbybadet finns 25 metersbassäng, undervisningsbassäng, barnbassäng.",
    "Sandbybadet är ett friluftsbad med en simbassäng, undervisningsbassäng och barnbassäng. På Sandbybadet finns även värdeskåp och kiosk.");
  assert.equal(parseRegistered(venue, kioskAfterBasin, kioskAfterBasin, "2026-12-03", "2026-12-03T12:00Z").sections[0].amenities.cafe.available, true);
});

test("Lund outdoor pool depths stay within the facility's own accordion", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "kallbybadet");
  const markup = `<main><h1>Bad</h1><h3>Vattentemperatur</h3>
    <p>Temperaturen på friluftsbaden är generellt 24 grader men det är väderberoende.</p>
    <p>Alla friluftsbad i Lunds kommun är stängda för säsongen.</p>
    <div class="consid-accordion"><h3>Dalbybadet</h3><p>På Dalbybadet finns 50-metersbassäng, undervisningsbassäng och barnbassäng.</p></div>
    <div class="consid-accordion__content"><h3>Bassängmått</h3><ul><li>Plasken. Djup 20 cm.</li></ul></div>
    <div class="consid-accordion"><h3>Källbybadet</h3><p>Källbybadet är ett friluftsbad med fyra bassänger – en simbassäng, en barnbassäng, en plaskbassäng och en hoppbassäng.</p></div>
    <div class="consid-accordion__content"><h3>Bassängmått</h3><ul><li>50-metersbassäng. Djup 110–180 cm.</li>
    <li>Hoppbassäng. Djup 400 cm.</li><li>Undervisningsbassängen. Djup 60–80 cm.</li><li>Plasken. Djup 30 cm.</li></ul></div></main>`;
  const section = parseRegistered(venue, markup, markup, "2026-12-03", "2026-12-03T12:00Z").sections[0];
  assert.deepEqual(section.pools, [
    { name: "50-metersbassäng", length: 50, kind: "lap" },
    { name: "Hoppbassäng", kind: "diving" },
    { name: "Undervisningsbassäng", kind: "teaching" },
    { name: "Plaskbassäng", kind: "leisure" },
  ]);
  assert.deepEqual(section.visit.notes, ["50-metersbassäng. Djup 110–180 cm.", "Hoppbassäng. Djup 400 cm.",
    "Undervisningsbassäng. Djup 60–80 cm.", "Plaskbassäng. Djup 30 cm.",
    "Temperaturen på friluftsbaden är generellt 24 grader men det är väderberoende."]);
  assert.ok(section.closure);
});

test("Lund Kamratkortet admission follows the named outdoor pool independently of its season", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const dalby = registry.find(venue => venue.id === "dalbybadet");
  const genarp = registry.find(venue => venue.id === "genarpsbadet");
  const directory = dalby.url;
  const source = "https://lund.se/omsorg-och-stod/funktionsnedsattning/stod-for-dig-med-funktionsnedsattning/kamratkortet";
  const link = { title: "Kamratkortet", url: source + "#h-DalbybadetFriluftsbad" };
  const note = "När badet är öppet går en stödperson in gratis med Kamratkortet. Du som har kortet betalar ordinarie inträde.";
  const programme = (venueHeading) => `<main><h1>Kamratkortet</h1>
    <p>Med Kamratkortet kan du som har en funktionsnedsättning gratis ta med dig en stödperson till aktiviteter i Lund.
    Kortinnehavaren betalar ordinarie avgift.</p>${venueHeading}
    <h3 id="h-GenarpsbadetGym">Genarpsbadet (Gym)</h3>
    <h3 id="h-ActicDelphinenbadetGym">Actic Delphinenbadet (Gym)</h3></main>`;
  const participant = '<h3 id="h-DalbybadetFriluftsbad">Dalbybadet (Friluftsbad)</h3>';
  const read = async (date, cardPage, previous) => {
    const markup = "<main><h1>Bad</h1><h3>Dalbybadet</h3><h3>Genarpsbadet</h3>" +
      (date === "2027-03-15" ? "<p>Alla friluftsbad i Lunds kommun är stängda för säsongen.</p>" : "") + "</main>";
    const facilities = await importRegistered(async url => {
      if (url === directory) return markup;
      if (url === source && cardPage) return cardPage;
      if (url === source) throw new Error("Source unavailable");
      return "";
    }, (label, run) => {
      if ([dalby.name, genarp.name, directory, source].includes(label)) return run().catch(() => undefined);
    }, previous, date + "T12:00Z", date);
    return { facilities };
  };
  const section = (catalogue, venue) => catalogue.facilities.find(facility => facility.id === venue.id).sections[0];
  const spring = await read("2027-03-15", programme(participant));
  const summer = await read("2027-07-15", programme(participant));
  assert.ok(section(spring, dalby).closure);
  assert.equal(section(summer, dalby).closure, undefined);
  for (const result of [spring, summer]) {
    assert.ok(section(result, dalby).visit.notes.includes(note));
    assert.ok(section(result, dalby).visit.links.some(item => item.url === link.url && item.title === link.title));
    assert.equal(section(result, dalby).amenities.accessible, undefined);
    assert.ok(!section(result, genarp).visit?.notes.includes(note));
  }
  const stale = await read("2027-03-15", undefined, spring);
  assert.equal(section(stale, dalby).visit.notes.filter(item => item === note).length, 1);
  assert.equal(section(stale, dalby).visit.links.filter(item => item.url === link.url).length, 1);
  const removed = await read("2027-03-15", programme(""), spring);
  assert.ok(!section(removed, dalby).visit?.notes.includes(note));
  assert.ok(!section(removed, dalby).visit?.links.some(item => item.url === link.url));
  assert.equal(section(spring, dalby).visit.notes.filter(item => item === note).length, 1);
});

test("Medley conflicting holiday listings leave pool hours unconfirmed", () => {
  const cells = '<td><time datetime="07:00">07:00</time><time datetime="20:00">20:00</time></td>'.repeat(7);
  const items = ["07:00–11:30", "Stängt", "07:00–11:30"].map(value =>
    `<div class="price-item"><span class="price-label">Julafton (24 Dec)</span><span class="price-value">${value}</span></div>`).join("");
  const page = `<main><table><tbody><tr><td>25m bassängen</td>${cells}</tr>
    <tr><td>Multibassängen</td>${cells}</tr></tbody></table>
    <div class="info-box"><section><h4>25m bassängen</h4>${items}</section><section><h4>Multibassängen</h4>${items}</section></div></main>`;
  const source = { url: "https://www.medley.se/lidingo-simhall/", id: "lidingo-simhall" };
  const section = medleyHours(load(page), source, "2026-12-03", "2026-12-03T12:00Z");
  assert.equal(section.notices.length, 1);
  // medleyHours supplies the data used to construct the section's timetable.
  section.holidays = [];
  for (const pool of section.hours) assert.equal(hoursFor(section, pool, "2026-12-24"), null);
});

test("Medley café rows confirm an amenity only when public times are present", () => {
  const parse = cell => medleyHours(load("<table><tbody><tr><td>Café</td>" + cell.repeat(7) + "</tr></tbody></table>"),
    { url: "https://www.medley.se/fjaras-simhall/" }, "2026-12-03", "2026-12-03T12:00Z");
  const result = parse('<td><time datetime="09:30">09:30</time>–<time datetime="19:00">19:00</time></td>');
  assert.equal(result.cafeHours, true);
  assert.equal(result.hours.length, 0);
  assert.equal(parse('<td class="closed">Stängt</td>').cafeHours, false);
});

test("registered facts accept structured addresses and coordinates and fall back when fields are invalid", () => {
  const venue = { id: "facts-pool", name: "Facts pool", municipalityCode: "0192", operator: "Fixture",
    url: "https://example.com/", format: "factsOnly", address: "Gatan 1", location: [59.3, 18.1] };
  const markup = "<main><h1>Facts pool</h1></main>";
  const facts = (streetAddress, latitude, longitude, link = "") => {
    const data = JSON.stringify({ address: { streetAddress }, geo: { latitude, longitude } });
    const page = `<script type="application/ld+json">${data}</script>${link}`;
    const [section] = parseRegistered(venue, markup, page, "2026-12-02", "2026-12-02T10:00:00Z").sections;
    return { address: section.address, location: section.location };
  };
  assert.deepEqual(facts("  Badvägen  3  ", "59.4", 18.2), { address: "Badvägen 3", location: [59.4, 18.2] });
  assert.deepEqual(facts({ name: "Badvägen" }, null, true), { address: venue.address, location: venue.location });
  const maps = '<a href="https://www.google.com/maps/place/!3d59.5!4d18.3">Karta</a>';
  assert.deepEqual(facts(" ", 91, 18.2, maps), { address: venue.address, location: [59.5, 18.3] });
});

test("Junosuando surfaces its possible closure while availability stays unconfirmed", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(entry => entry.id === "junosuando-badhus");
  const today = "2026-12-03";
  const checkedAt = today + "T10:00:00Z";
  const parse = html => parseRegistered(venue, "<main><h1>Junosuando badhus</h1>" + html + "</main>", undefined, today, checkedAt);
  const heading = "<h2>Denna plats är tillfälligt stängt</h2>";
  const facility = parse('<section class="site-page-closed">' + heading + "</section>");
  const [section] = facility.sections;
  assert.deepEqual(section.notices, [{ url: venue.url, ongoing: true,
    text: "Naturkartan anger att badet kan vara tillfälligt stängt. Kontrollera med badet före besöket." }]);
  assert.equal(section.closure, undefined);
  assert.equal(availability(facility, new Date(checkedAt), true).kind, "unconfirmed");
  assert.deepEqual(parse(heading).sections[0].notices, []);
});

test("Hindåsgården publishes public weekday spa hours and leaves unlisted weekends unknown", () => {
  const venue = { id: "hindasgarden-spa", name: "Hindåsgården Spa", operator: "Hindåsgården",
    municipalityCode: "1401", format: "hindasgardenHours", url: "https://hindasgarden.se/spa/" };
  const source = `<div><p>Det går också bra att komma över dagen.</p><p><strong>Öppettider spa</strong></p>
    <p>Måndag – Torsdag 09,00-20,00<br>Fredag 09,00-14,00</p></div>`;
  const parse = html => parseRegistered(venue, html, html, "2026-12-02", "2026-12-02T18:00:00Z");
  const [section] = parse(source).sections;
  assert.deepEqual(section.hours[0].week, [
    ...Array.from({ length: 4 }, () => [{ start: 540, end: 1200 }]), [{ start: 540, end: 840 }], null, null,
  ]);
  assert.throws(() => parse(source.replace("komma över dagen", "bada som hotellgäst")), /Missing public spa hours/u);
});

test("Pirate Island preserves dated admission and bounds its calendar to the requested years", () => {
  const venue = { id: "pirate-pool", name: "Pirate pool", municipalityCode: "0840", operator: "Fixture",
    url: "https://example.com/", format: "datedPirateIslandCalendar" };
  const event = (start_date, end_date) => ({
    title: "Badöppet", start_date, end_date, description: "<p>Vattenland öppet kl. 11:00–17:00.</p>",
  });
  const parse = events => parseRegistered(venue, { events, total_pages: 1 }, undefined,
    "2026-12-02", "2026-12-02T10:00:00Z").sections[0];
  const section = parse([
    event("2025-12-30 11:00:00", "2026-01-03 17:00:00"),
    event("2027-07-01", "2027-07-07"),
    event("2028-07-01", "2028-07-07"),
  ]);
  assert.deepEqual(section.exceptions.map(({ from, to }) => [from, to]),
    [["2026-01-01", "2026-01-03"], ["2027-07-01", "2027-07-07"]]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2027-07-04"), [{ start: 660, end: 1020 }]);
  assert.equal(publicHoursFor(section, section.hours[0], "2027-07-08"), null);
  assert.throws(() => parse([event("2027-02-29", "2027-03-03")]), /Invalid Pirate Island calendar dates/u);
  assert.throws(() => parse(Array.from({ length: 101 }, () => event("2027-07-01", "2027-07-01"))),
    /Incomplete Pirate Island calendar/u);
});

test("Pirate Island requests the reviewed spanning winter closure without republishing prior-year swim rows", async () => {
  const venue = { id: "pirate-pool", name: "Pirate pool", municipalityCode: "0840", operator: "Fixture",
    url: "https://example.com/", format: "datedPirateIslandCalendar" };
  const old = { title: "Badöppet", start_date: "2026-11-01", end_date: "2026-11-05",
    description: "<p>Vattenland öppet kl. 11:00–17:00.</p>" };
  const crossing = { title: "Stängt för säsongen. Men håll ut vi öppnar i maj",
    start_date: "2026-10-01 00:00:00", end_date: "2027-04-30 23:59:59" };
  const fresh = { ...old, start_date: "2027-05-01", end_date: "2027-05-07" };
  const calls = [], reader = async (url, kind) => {
    calls.push({url, kind});
    return { events: [old, crossing, fresh], total_pages: 1 };
  };
  const payload = await fetchPirateIslandCalendar(venue.url, "2027-01-01", reader);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].kind, "json");
  assert.deepEqual(Object.fromEntries(new URL(calls[0].url).searchParams),
    { start_date: "2026-10-01", end_date: "2028-12-31", per_page: "100" });
  const parse = day => parseRegistered(venue, payload, undefined, day, "2026-12-31T23:08:00Z").sections[0];
  const section = parse("2027-01-01");
  assert.deepEqual(section.closure, { from: "2026-10-01", to: "2027-04-30", text: "Stängt för säsongen", url: venue.url });
  assert.deepEqual(section.exceptions.map(({ from, to }) => [from, to]), [["2027-05-01", "2027-05-07"]]);
  assert.equal(parse("2027-05-01").closure, undefined);
  await fetchPirateIslandCalendar(venue.url, "2027-05-01", reader);
  assert.equal(new URL(calls[1].url).searchParams.get("start_date"), "2027-01-01");
});

test("Gothenburg calendars preserve dates, admission and age-restricted sessions", () => {
  const today = "2026-12-02";
  const checkedAt = "2026-12-02T13:00:00Z";
  const venue = { id: "calendar-pool", name: "Calendar pool", municipalityCode: "1480", operator: "Göteborgs Stad",
    url: "https://example.com/", format: "datedServiceGuide", groups: [
      { calendar: "pool", label: "Simhall", kind: "swim" }, { calendar: "reception", label: "Reception", kind: "entry" },
      { calendar: "teaching", label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching",
        publicActivity: "Hopp och lek", note: "Hopp och lek för barn 0–8 år" },
    ] };
  const calendar = times => ({ entries: Array.from({ length: 7 }, (_, index) => ({
    date: `2026-12-0${index + 2}`,
    entries: [{ type: "function", visit: { open: index !== 1, times: index === 1 ? [] : times } }],
  })) });
  const feeds = {
    pool: calendar([{ start: "07:00", end: "09:00", comment: "Motionssim" },
      { start: "09:00", end: "10:00", comment: "STÄNGT för städning" },
      { start: "10:00", end: "11:00", comment: "Vuxenkväll 18-årsgräns" },
      { start: "11:00", end: "12:00", comment: "För personer med funktionsnedsättning" },
      { start: "12:00", end: "13:00", comment: "Endast kvinnor" }]),
    reception: calendar([{ start: "08:00", end: "12:30", comment: "" }]),
    teaching: calendar([{ start: "08:00", end: "09:00", comment: "Småbarnssim" },
      { start: "09:00", end: "10:00", comment: " Hopp och lek " }]),
  };
  const pool = parseRegistered(venue, feeds, "", today, checkedAt);
  const [section] = pool.sections;
  assert.deepEqual(publicHoursFor(section, section.hours[0], today), [
    { start: 480, end: 540, note: "Motionssim" },
    { start: 600, end: 660, note: "Vuxenkväll 18-årsgräns", restricted: true },
    { start: 660, end: 720, note: "För personer med funktionsnedsättning", restricted: true },
    { start: 720, end: 750, note: "Endast kvinnor", restricted: true },
  ]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-03"), []);
  assert.equal(publicHoursFor(section, section.hours[0], "2026-12-09"), null);
  const teaching = section.hours.find(group => group.poolKind === "teaching");
  assert.deepEqual(publicHoursFor(section, teaching, today), [{ start: 540, end: 600, note: "Hopp och lek för barn 0–8 år" }]);
  assert.deepEqual(publicHoursFor(section, teaching, "2026-12-03"), []);
  feeds.pool.entries[2].date = "2026-12-06";
  assert.throws(() => parseRegistered(venue, feeds, "", today, checkedAt), /Unrecognized calendar entry/u);
});

test("Hamnbadet uses dated Gothenburg place hours for public swimming", () => {
  const today = "2026-12-04";
  const checkedAt = "2026-12-04T18:00:00Z";
  const venue = { id: "hamnbadet-jubileumsparken", name: "Hamnbadet i Jubileumsparken", municipalityCode: "1480",
    operator: "Göteborgs stad", url: "https://example.com/", format: "datedServiceGuide", groups: [
      { calendar: "5770", calendarType: "place", label: "Allmänhetens bad", kind: "swim" },
    ] };
  const dailyTimes = [
    ["08:00", "08:30"], ["11:00", "16:00"], ["11:00", "16:00"], null, ["17:00", "20:00"], null, ["17:00", "20:00"],
  ];
  const feeds = { "5770": { entries: dailyTimes.map((time, index) => ({
    date: `2026-12-${String(4 + index).padStart(2, "0")}`,
    entries: [{
      type: "place", name: venue.name,
      visit: { open: Boolean(time), times: time ? [{ start: time[0], end: time[1], comment: "" }] : [] },
    }],
  })) } };
  const [section] = parseRegistered(venue, feeds, "", today, checkedAt).sections;
  assert.deepEqual(publicHoursFor(section, section.hours[0], today), [{ start: 480, end: 510 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-07"), []);
  assert.equal(publicHoursFor(section, section.hours[0], "2026-12-11"), null);
  feeds["5770"].entries[0].entries[0].name = "Another place";
  assert.throws(() => parseRegistered(venue, feeds, "", today, checkedAt), /Unrecognized calendar entry/u);
});

test("Sörredsbadet reads basin length from its own introduction on each timetable refresh", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "sorredsbadet");
  const parse = description => {
    const html = `<main><h1>Sörredsbadet – vår simhall</h1><p>${description}</p>
      <h2>Motionssim</h2><p>v.49<br>Torsdag 06:30–07:00, 08:00–09:00</p>
      <h2>Våra andra simhallar</h2><p>Simhallen är utrustad med en 50-metersbassäng.</p></main>`;
    return parseRegistered(venue, html, html, "2026-12-03", "2026-12-03T08:30:00Z").sections[0];
  };
  const section = parse("Simhallen är utrustad med en relativt grund 25-metersbassäng och lämpar sig för motionssim.");
  assert.deepEqual(section.pools, [{ name: "Simbassäng", kind: "lap", length: 25 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-03"), [{ start: 390, end: 420 }, { start: 480, end: 540 }]);
  assert.equal(parse("Simhallen är utrustad med en 16,5-metersbassäng.").pools[0].length, 16.5);
  assert.deepEqual(parse("Här erbjuder vi motionssim.").pools, []);
});

test("numbered public swimming weeks cross New Year without repeating unpublished times", () => {
  const venue = { id: "club", name: "Club", municipalityCode: "1480", operator: "Club",
    url: "https://example.com/", format: "datedPublishedWeeks", groups: [{ label: "Motionssim", kind: "swim" }] };
  const html = `<main><h2>Motionssim</h2><p>Följande tider</p><div>
    <p><strong>v.53</strong><br>Måndag 06:30–13:00<br><strong>v.1</strong><br>Måndag 08:00–09:00, 11:00–14:00</p>
    </div><h2>Vattengympa</h2><p>v.2<br>Måndag 16:00–18:00</p></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-30", "2026-12-30T10:00Z").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-28"), [{ start: 390, end: 780 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-04"), [{ start: 480, end: 540 }, { start: 660, end: 840 }]);
  assert.equal(hoursFor(section, section.hours[0], "2027-01-11"), null);
});

test("outdoor season applies dated holiday hours and separate entry and pool cutoffs", () => {
  const venue = { id: "outdoor", name: "Outdoor", municipalityCode: "1280", operator: "Club",
    url: "https://example.com/", format: "datedSeasonWeeks",
    groups: [{ label: "Bassänger", kind: "swim" }, { label: "Insläpp", kind: "entry" }] };
  const html = `<main><p>Öppettider</p><p>15 juni – 16 augusti 2026:</p><ul>
    <li>Måndag – Fredag 10.00–20.00</li><li>Lördag/Söndag 10.00–18.00</li>
    <li>Midsommarafton kl. 10:00–14:00</li></ul><p>Priser</p><table></table>
    <p>Entrén stänger 1 tim innan och bassängerna stänger 30 minuter.</p></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-06-19", "2026-06-19T10:00Z").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-06-19"), [{ start: 600, end: 810 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-06-19"), [{ start: 600, end: 780 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-06-20"), [{ start: 600, end: 1050 }]);
  const [winter] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.equal(winter.closure.from, "2026-08-17");
});

test("Breviksbadet publishes public lane allocation only during confirmed in-season swimming hours", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "breviksbadet");
  const opening = `<main class="entry-content"><p>Säsongen 2026, håller vi öppet 6/6-16/8.</p>
    <h6>Pooler och omklädningsrum</h6><p>6/6-16/8 - 09:00-19:00 alla dagar.<br>
    Stängt midsommarafton och midsommardagen.</p></main>`;
  const statement = "Vi har 3 banor avspärrade för motionssim 09:00-11:00 och 17:00-19:00. Övrig tid är 1 bana tillgänglig för motionssim, men man får ta hänsyn till att barn leker i bassängen.";
  const venueFacts = text => `<main class="entry-content"><p>${text}</p></main>`;
  const parse = (day, facts = venueFacts(statement), homepage = opening) => parseRegistered(venue,
    homepage, facts, day, day + "T08:00:00Z").sections[0];
  const section = parse("2026-06-18");
  const [schedule] = section.schedules;
  assert.equal(section.pools[0].lanes, undefined);
  assert.equal(schedule.length, 25);
  assert.equal(schedule.url, venue.factsUrl);
  assert.equal(schedule.checkedAt, "2026-06-18T08:00:00Z");
  assert.equal(schedule.to, "2026-06-24");
  assert.deepEqual(schedule.windows.filter(window => window.date === "2026-06-18").map(window =>
    [window.start, window.end, window.publicLanes, window.activities]), [
    [540, 660, 3, []], [660, 1020, 1, ["Barn kan leka i bassängen"]], [1020, 1140, 3, []],
  ]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-06-19"), []);
  assert.ok(schedule.windows.every(window => !["2026-06-19", "2026-06-20"].includes(window.date)));
  const clipped = parse("2026-08-16", venueFacts(statement), opening.replace("09:00-19:00", "10:00-18:00")).schedules[0];
  assert.equal(clipped.to, "2026-08-16");
  assert.deepEqual(clipped.windows.map(window => [window.start, window.end, window.publicLanes]),
    [[600, 660, 3], [660, 1020, 1], [1020, 1080, 3]]);
  for (const facts of [null, venueFacts("Vi har 3 banor."), venueFacts(statement.replace("09:00-11:00", "09:00-08:00"))]) {
    const changed = parse("2026-06-18", facts);
    assert.deepEqual(changed.schedules, []);
    assert.deepEqual(publicHoursFor(changed, changed.hours[0], "2026-06-18"), [{ start: 540, end: 1140 }]);
  }
  const winter = parse("2026-12-03");
  assert.equal(winter.closure.from, "2026-08-17");
  assert.deepEqual(winter.schedules, []);
});

test("a dated outdoor calendar preserves season gaps, holiday closures and separate cutoffs", () => {
  const venue = { id: "outdoor-calendar", name: "Outdoor calendar", municipalityCode: "0580", operator: "Club",
    url: "https://example.com/", format: "datedOutdoorCalendar", calendar: "article", calendarYear: "h1" };
  const html = '<h1>Öppettider 2026</h1><article>' +
    '<p><strong>Premiär (23–24/5):</strong> 12–18</p>' +
    '<p><strong>30 maj – 21 juni</strong><br>Vardagar 15:00–19:00, helger 10:00–18:00' +
    '<br>19–20/6 (Midsommar): stängt</p>' +
    '<p>Entrén stänger 30 min innan badet stänger. 15 minuter innan badet stänger ska gäster upp ur vattnet.</p></article>';
  const [section] = parseRegistered(venue, html, undefined, "2026-06-02", "2026-06-02T10:00Z").sections;
  const [swimming, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swimming, "2026-05-23"), [{ start: 720, end: 1065 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-05-23"), [{ start: 720, end: 1050 }]);
  assert.deepEqual(hoursFor(section, swimming, "2026-05-25"), []);
  assert.deepEqual(hoursFor(section, swimming, "2026-06-20"), []);
  assert.throws(() => parseRegistered(venue, html, undefined, "2027-01-02", "2027-01-02T10:00Z"), /new outdoor season/u);
});

test("Navet limits maintenance to lap swimming and keeps swimming open during the competition", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "navet-umea");
  const html = `<main><p>Från måndag 7 december till och med fredag 11 december håller 50-metersbassängen helt stängt för underhåll. <a>Läs mer här</a>.</p>
    <p>• Söndag 6 december arrangerar Umeå Simsällskap en mindre simtävling under eftermiddagen. Motionssimmet är fortsatt tillgängligt men det kommer vara mer aktivitet än vanligt i 50-metersbassängen.<br>• 7–11 december - Rutschbanerummet öppnar 16.30.</p>
    <h3>Motionssim, 50-metersbassängen och bubbelpoolen</h3><p>Vardagar: klockan 06.30–20.00</p><p>Helger: klockan 09.00–18.00</p>
    <h3>Upplevelsebad och vattenrutschkanor</h3><p>Vardagar: klockan 13.00–19.00</p><p>Helger: klockan 09.00–18.00</p>
    <h3>Hoppbassäng</h3><p>Alla dagar: klockan 13.00–18.00</p><p>Under skollov öppnar Hoppbassängen kl 09.00</p>
    <h3>Multibassäng</h3><ul><li>Fredagar: klockan 16.00–19.00</li><li>Lördagar: klockan 13.30–18.00</li>
    <li>Övriga tider är bassängen fullbokad.</li></ul>
    <h3>Barnbad, Pluppbassängen</h3><p>Alla dagar: klockan 13.00–18.00</p>
    <h3>Navet och receptionen</h3><p>Vardagar: klockan 08.00–19.00</p><p>Helger: klockan 09.00–18.00</p></main>`;
  const parse = (day, exceptions) => parseRegistered(venue, html, undefined, day, day + "T10:00Z", exceptions).sections[0];
  const section = parse("2026-12-03");
  assert.equal(section.closure, undefined);
  assert.equal(section.exceptions.length, 1);
  assert.deepEqual(section.notices.map(({ from, to }) => [from, to]), [
    ["2026-12-07", "2026-12-11"], ["2026-12-06", "2026-12-06"],
  ]);
  assert.match(section.notices[0].text, /50-metersbassängen helt stängt för underhåll\.$/u);
  assert.match(section.notices[1].text, /Motionssimmet är fortsatt tillgängligt/u);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-06"), [{ start: 540, end: 1080 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-02"), [{ start: 480, end: 1140 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-07"), []);
  assert.deepEqual(publicHoursFor(section, section.hours[1], "2026-12-07"), [{ start: 780, end: 1140 }]);
  const multi = section.hours.find(group => group.poolName === "Multibassäng");
  assert.deepEqual(publicHoursFor(section, multi, "2026-12-04"), [{ start: 960, end: 1140 }]);
  assert.deepEqual(publicHoursFor(section, multi, "2026-12-06"), []);
  const winter = `<main><article><h3>Vinter</h3><h4>Jullov 21 december – 8 januari</h4>
    <h4>Upplevelsebadet öppnar 09.00</h4><ul><li>23 december: 09.00–15.00</li>
    <li>Juldagen 25 december: 09.00–13.00</li><li>Annandag jul 26 december: 09.00–15.00</li>
    <li>Nyårsdagen 1 januari: 09.00–13.00</li></ul></article></main>`;
  const christmas = parse("2026-12-03", winter);
  assert.deepEqual(publicHoursFor(christmas, christmas.hours[0], "2026-12-23"), [{ start: 540, end: 900 }]);
  assert.deepEqual(publicHoursFor(christmas, christmas.hours[1], "2026-12-21"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(publicHoursFor(christmas, christmas.hours.find(group => group.label === "Hoppbassäng"), "2026-12-25"),
    [{ start: 540, end: 780 }]);
  const christmasMulti = christmas.hours.find(group => group.poolName === "Multibassäng");
  assert.deepEqual(publicHoursFor(christmas, christmasMulti, "2026-12-25"), []);
  assert.deepEqual(publicHoursFor(christmas, christmasMulti, "2026-12-26"), [{ start: 810, end: 900 }]);
  assert.deepEqual(publicHoursFor(christmas, christmas.hours[0], "2027-01-01"), [{ start: 540, end: 780 }]);
  assert.deepEqual(parse("2027-01-09", winter).exceptions.filter(exception => exception.from >= "2026-12-21"), []);
  assert.deepEqual(parse("2027-12-03").exceptions, []);
  assert.deepEqual(parse("2027-12-03").notices, []);
});

test("Uppsala simarena reads arena holiday windows and preserves the published basin exceptions", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "uppsala-simarena");
  const table = (heading, ...rows) => `<table><tr><th>${heading}</th><th>Tid</th><th>Avvikelse</th></tr>
    ${rows.map(([day, time, note = ""]) => `<tr><td>${day}</td><td>${time}</td><td>${note}</td></tr>`).join("")}</table>`;
  const html = `<main><h3>Bassäng 50 meter – tider för allmänheten</h3>
    ${table("Bana 25 meter Dag", ["Torsdag", "6.00–21.30"], ["Fredag", "6.00–14.00 och 14.45–19.00"],
      ["Söndag", "8.00–18.30", "6 december är tiderna 8.00–16.00"])}
    ${table("Bana 50 meter Dag", ["Söndag", "", "endast 25-metersbanor"])}
    <p class="warning">Observera att 50-metersbassängen är stängd från 16.00 den 6 december för luciatåg och klubbmästerskap.</p>
    <h3>Bassäng 25 meter – tider för allmänheten</h3>
    ${table("Dag", ["Onsdag", "13.00–16.00", "Halva bassängen är öppen. 28-30 december är bassängen stängd för service av ventilationen."])}
    <h3>Multibassäng – tider för allmänheten</h3>${table("Dag", ["Onsdag", "13.00–18.00"])}
    <h3>Hoppbassäng – tider för allmänheten</h3>${table("Dag", ["Onsdag", "13.00–18.00"])}
    <h2>Avvikande öppettider under helger och röda dagar</h2>
    <details><summary>Se avvikande öppettider för simarenan</summary><div>
    <h3>Stängda dagar</h3><ul><li>Julafton</li><li>Nyårsafton</li></ul>
    <h3>Öppet 8.00-18.00</h3><ul><li>Juldagen</li><li>Kristi Himmelsfärdsdag.</li></ul>
    </div></details><h2>Mer om Uppsala simarena</h2>
    </main><div id="content-footer"><p class="last-updated"><time datetime="2026-10-19">19 oktober 2026</time></p></div>`;
  const parse = (day, page = html) => parseRegistered(venue, page, undefined, day, day + "T10:00Z").sections[0];
  const section = parse("2026-12-03");
  assert.deepEqual(section.holidays, [
    { name: "julafton", kind: "closed" }, { name: "nyårsafton", kind: "closed" },
    { name: "juldagen", kind: "cap", start: 480, end: 1080 }, { name: "kristi himmelsfärd", kind: "cap", start: 480, end: 1080 },
  ]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-25"), [{ start: 480, end: 840 }, { start: 885, end: 1080 }]);
  assert.deepEqual(hoursFor(section, section.hours[1], "2026-12-25"), []);
  const ascension = holidayDates(2027)["kristi himmelsfärd"];
  assert.deepEqual(hoursFor(section, section.hours[0], ascension), [{ start: 480, end: 1080 }]);
  const closingOnly = parse("2026-12-03", html.replace("Öppet 8.00-18.00", "Öppet till 18.00"));
  assert.deepEqual(hoursFor(closingOnly, closingOnly.hours[0], "2026-12-25"), [{ start: 360, end: 840 }, { start: 885, end: 1080 }]);
  assert.throws(() => parse("2026-12-03", html.replace("Öppet 8.00-18.00", "Öppet 18.00-8.00")), /Invalid published hours/u);
  assert.equal(section.closure, undefined);
  assert.deepEqual(section.notices.map(({ from, to }) => [from, to]), [
    ["2026-12-28", "2026-12-30"], ["2026-12-06", "2026-12-06"],
  ]);
  assert.match(section.notices[0].text, /25-metersbassängen stängd för service/u);
  assert.match(section.notices[1].text, /50-metersbassängen är stängd från 16.00/u);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-06"), [{ start: 480, end: 960 }]);
  assert.deepEqual(hoursFor(section, section.hours[2], "2026-12-30"), []);
  assert.deepEqual(hoursFor(section, section.hours[3], "2026-12-30"), [{ start: 780, end: 1080 }]);
  assert.deepEqual(parse("2027-12-03").notices, []);
});

test("Hylliebadet uses the stated reduced hours and cutoffs for the named date and red days", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "hylliebadet");
  const html = `<main><h2>Ordinarie öppettider</h2><p>Måndag–söndag: 06.30–21.30</p>
    <h2>Avvikande öppettider</h2><p>Stängt: Julafton, juldagen, nyårsdagen.</p>
    <p>Begränsade öppettider: Övriga röda dagar och 23 december är Hylliebadet öppet kl. 09.00–18.00.</p>
    <h2>Besöksinformation</h2><p>60 minuter innan stängning: insläpp stänger.</p>
    <p>30 minuter innan stängning: bassänger stänger.</p></main>`;
  const parse = page => parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00Z").sections[0];
  const section = parse(html);
  const [swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 540, end: 1050 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-23"), [{ start: 540, end: 1020 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-06"), [{ start: 540, end: 1050 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-25"), []);
  const withoutExtraDate = parse(html.replace(" och 23 december", ""));
  assert.deepEqual(hoursFor(withoutExtraDate, withoutExtraDate.hours[0], "2026-12-23"), [{ start: 390, end: 1260 }]);
});

test("Högevall explains last lap admission and the adventure pool booking release", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "hogevall");
  const holidayLapRule = "*Du får stanna kvar i bassängen 30 minuter efter angivet klockslag i tabellen.";
  const table = (day, time, headers = "") => `<table>${headers}<tr><td>${day}</td><td>${time}</td></tr></table>`;
  const headers = "<tr><th>Dag</th><th>Tider</th></tr>";
  const html = `<main><h2>Öppettider jul och nyår 2026</h2>
    <h3>Reception</h3>${table("25 december", "8.30–15.30")}
    <h3>Motionssim</h3>${table("25 december", "8.00–15.00*")}<p>${holidayLapRule}</p>
    <h3>Äventyrsbadet</h3>${table("25 december", "9.00–12.00")}
    <h3>Receptionens öppettider</h3><p>Måndag till fredag: 7–20</p><p>Lördag till söndag: 8–18</p>
    <h3>Motionssimmets öppettider</h3>${table("Måndag–fredag", "6.30–20", headers + "<tr><td>Lördag–söndag</td><td>8–15</td></tr>")}
    <p>Tiderna visar när insläppet till motionssimmet är öppet. Vid stängning får du vara kvar i poolen ytterligare 30 minuter.</p>
    <div class="sv-text-portlet"><h4>Vardagar</h4></div><div class="sv-layout">${table("Måndag–fredag", "11–19", headers)}</div>
    <div class="sv-layout"><h4>Helger, helgdagar och lov</h4></div>
    <div class="sv-layout">${table("Pass 1", "9–12")}</div>
    <p>Vi släpper tider för de olika bokningsbara passen tidigast sju dagar i förväg.</p></main>`;
  const parse = page => parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00Z").sections[0];
  const section = parse(html);
  const [laps, leisure] = section.hours;
  assert.deepEqual(laps.notes, ["Tiderna gäller insläpp till motionssimmet. Du får simma i 30 minuter efter sista insläpp."]);
  assert.deepEqual(leisure.notes, ["Pass på helger, helgdagar och lov kan bokas tidigast sju dagar i förväg."]);
  assert.deepEqual(publicHoursFor(section, laps, "2026-12-25"), [{ start: 510, end: 900 }]);
  assert.deepEqual(parse(html.replace(holidayLapRule, "")).hours[0].notes, []);
});

test("Actic applies shared holiday hours within the bath and gym carousels", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "arena-grosvad");
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const list = (title, rows) => `<ul class="list-opening-hours"><li><span>${title}</span></li>${rows.join("")}</ul>`;
  const week = (title, time) => list(title, weekdays.map(day => `<li><span>${day}</span><span>${time}</span></li>`));
  const entry = (date, time) => `<li><span>${date}</span><span>${time}</span></li>`;
  const group = name => `<li><span>${name}</span></li>`;
  const html = `<main><h2>Actic Grosvad</h2>
    <div class="opening-hours-center-carousel">${week("Gym", "04:00–22:00")}
      ${list("Avvikande tider", [group("Hela gymmet"), entry("22 Dec", "04:00–14:00"), entry("24 Dec", "Stängt")])}
    </div><div class="opening-hours-center-carousel">${week("Bad", "06:00–20:00")}${week("Äventyrsbad", "10:00–19:30")}
      ${list("Avvikande tider", [group("Hela gymmet"), entry("23 Dec", "06:00–16:00"), entry("24 Dec", "Stängt"),
        group("Bad"), entry("25 Dec", "Stängt"), entry("6 Jan", "10:00–18:00")])}
    </div></main>`;
  const parse = page => parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00Z").sections[0];
  const section = parse(html);
  const [gym, swim, adventure] = section.hours;
  assert.deepEqual(hoursFor(section, gym, "2026-12-22"), [{ start: 240, end: 840 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-22"), [{ start: 360, end: 1200 }]);
  assert.deepEqual(hoursFor(section, gym, "2026-12-23"), [{ start: 240, end: 1320 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 360, end: 960 }]);
  assert.deepEqual(hoursFor(section, adventure, "2026-12-23"), [{ start: 600, end: 960 }]);
  assert.deepEqual(section.hours.map(hours => hoursFor(section, hours, "2026-12-24")), [[], [], []]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, adventure, "2026-12-25"), [{ start: 600, end: 1170 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-06"), [{ start: 600, end: 1080 }]);
  assert.throws(() => parse(html.replace("Actic Grosvad", "Actic Södertälje Sydpoolen")), /Missing Actic opening-hours page/u);
});

test("Private pool bookings use the operator's current rule and named booking link", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const varvet = registry.find(entry => entry.id === "varvets-bad-ellos");
  const kaitum = registry.find(entry => entry.id === "kaitumbadet");
  const date = "2026-12-03", checkedAt = date + "T10:00Z";
  const parse = (venue, html) => parseRegistered(venue, html, undefined, date, checkedAt).sections[0];
  const privateRule = "När du bokar hos oss har du alltid hela badanläggningen helt för dig själv.";
  const bookingUrl = "https://www.timecenter.se/hotellvarvet/";
  const hotel = `<h2>Simbassängen helt för er själva!</h2><p>${privateRule}</p><a href="${bookingUrl}">BOKA HÄR</a>`;
  const hall = parse(varvet, hotel);
  assert.equal(hall.reservationOnly, true);
  assert.deepEqual(hall.hours, []);
  assert.deepEqual(hall.booking, [{ title: "Lediga badtider och priser", url: bookingUrl }]);
  assert.deepEqual(hall.sources.booking, { url: varvet.url, checkedAt });
  assert.equal(parse(varvet, hotel.replace(privateRule, "Se våra öppettider för allmänheten.")).reservationOnly, undefined);
  assert.deepEqual(parse(varvet, hotel.replace(bookingUrl, "https://www.timecenter.se/massage/")).booking, []);
  const closed = parse({ ...varvet, closedPattern: "Badanläggningen har stängt", closureText: "Tillfälligt stängt" },
    hotel + "<p>Badanläggningen har stängt</p>");
  assert.equal(closed.closure.text, "Tillfälligt stängt");
  const municipal = parse(kaitum, "<main><p>Föreningar, privatpersoner och företag är välkomna att boka vår varmvattenbassäng vid Kaitumgården, Östra skolans simhall samt sporthall.</p></main>");
  assert.equal(municipal.reservationOnly, true);
  assert.deepEqual(municipal.booking, [{ title: "Schema och bokning för Kaitumbadet", url: kaitum.url }]);
});

test("Simhallsbadet keeps public lap hours on non-holiday weekdays alongside the diving basin closure", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "simhallsbadet-malmo");
  const alert = '<div class="af-importantMsg"><h2>Hoppbassängen avstängd tills vidare</h2></div>';
  const holidayRule = "På Simhallsbadet kan du som privatperson motionssimma fyra timmar varje helgfri vardag.";
  const html = `<main><p>${holidayRule}</p><p>Simhallsbadet håller öppet för motionssim för privatpersoner mellan klockan 09.00–13.00 på vardagar. Receptionen stänger klockan 12.30.</p></main>`;
  const parse = page => parseRegistered(venue, page, undefined, "2026-12-03", "2026-12-03T10:00Z").sections[0];
  const section = parse(alert + html);
  assert.equal(section.closure, undefined);
  assert.deepEqual(section.notices, [{ text: "Hoppbassängen avstängd tills vidare", ongoing: true, url: venue.url }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-03"), [{ start: 540, end: 780 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, section.hours[1], "2027-01-01"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-28"), [{ start: 540, end: 780 }]);
  const noHolidayRule = parse(html.replace(holidayRule, ""));
  assert.deepEqual(noHolidayRule.holidays, []);
  assert.deepEqual(parse(html).notices, []);
  assert.deepEqual(section.schedules, []);

  const allocation = '<p class="preamble">På Simhallsbadet kan du som privatperson motionssimma fyra timmar varje helgfri vardag. ' +
    "På badet finns två banor tillgängliga att simma i.</p>";
  const source = html.replace("<main>", "<main>" + allocation);
  const monday = "2026-12-21";
  const [holidayWeek] = parseRegistered(venue, source, undefined, monday, "2026-12-21T10:00Z").sections;
  assert.deepEqual(holidayWeek.schedules[0].windows.map(window => [window.date, window.start, window.end, window.publicLanes]), [
    ["2026-12-21", 540, 780, 2], ["2026-12-22", 540, 780, 2], ["2026-12-23", 540, 780, 2], ["2026-12-24", 540, 780, 2],
  ]);
  assert.deepEqual(publicHoursFor(holidayWeek, holidayWeek.hours[0], monday), [{ start: 540, end: 750 }]);
  assert.deepEqual(hoursFor(holidayWeek, holidayWeek.hours[0], "2026-12-25"), []);
  assert.equal(venue.reviewedLapPoolLaneCounts["Motionsbassäng"].lanes, 8);
});

test("Sitevision public hours read split sessions under a stand-alone weekday range", () => {
  const venue = { id: "split", name: "Split", municipalityCode: "2480", operator: "Club",
    url: "https://example.com/", format: "sitevisionPoolWeek", groups: [
      { kind: "swim", label: "Motionssim", heading: "^Motionssim$", closedDays: [0, 4, 5, 6] },
    ] };
  const split = '<div class="sol-collapsible"><h3>Motionssim</h3><div class="sv-decoration-content">' +
    '<p>Tisdag-torsdag</p><ul><li>06.15–08.00</li><li>20.00–21.00</li></ul>' +
    '<p>En bana är reserverad för skolan.</p></div></div>';
  const [section] = parseRegistered(venue, split, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(section.hours[0].week[1], [{ start: 375, end: 480 }, { start: 1200, end: 1260 }]);
  assert.deepEqual(section.hours[0].week[6], []);
});

test("IKSU applies every date in a published holiday range to swimming and admission", () => {
  const venue = { id: "day-pass", name: "Day pass", municipalityCode: "2480", operator: "IKSU",
    url: "https://example.com/", format: "iksuHours", swimLabel: "Motionssim", poolKind: "lap" };
  const regular = '<div class="regular-hours"><ul><li><span>Måndag–söndag:</span><span>07:00–22:00</span></li></ul></div>';
  const exceptions = '<div class="deviant-details"><ul>' +
    '<li><span>Julafton 24/12:</span><span>Stängt</span></li>' +
    '<li><span>Juldagarna 25/12–26/12:</span><span>10:00–19:00</span></li></ul></div>';
  const [section] = parseRegistered(venue, regular + exceptions, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(section.exceptions.filter(entry => entry.kind === "swim").map(entry => [entry.from, entry.intervals]),
    [["2026-12-24", []], ["2026-12-25", [{ start: 600, end: 1140 }]], ["2026-12-26", [{ start: 600, end: 1140 }]]]);
  assert.equal(section.exceptions.filter(entry => entry.kind === "entry").length, 3);
});

test("Kokpunkten applies a specific holiday closure within a winter schedule", () => {
  const venue = { id: "action-pool", name: "Action pool", municipalityCode: "1980", operator: "Kokpunkten",
    url: "https://example.com/", format: "kokpunktenHours" };
  const row = (name, dates, hours) => '<div class="fusion-builder-row">' + [name, dates, hours]
    .map(value => '<div class="fusion-layout-column"><p>' + value + '</p></div>').join("") + '</div>';
  const html = '<main><h4>Vardagar kl: 14:00–20:00<br>Helger kl: 09:00–21:00</h4>' +
    '<p>Lämna poolen senast 30 min före stängning.</p><div class="fusion-layout-column"><h3>Särskilda öppettider</h3>' +
    row("Jullov", "21/12–6/1", "09:00–20:00") + row("Julafton", "24/12", "Stängt") + '</div></main>';
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-02"), [{ start: 540, end: 1170 }]);
});

test("Tillbergabadet applies the final admission cutoff across consecutive public swims", () => {
  const venue = { id: "local-pool", name: "Local pool", municipalityCode: "1980", operator: "Tillberga Grannskap",
    url: "https://example.com/", format: "tillbergaHours", groups: [
      { kind: "swim", label: "Familjesim" }, { kind: "swim", label: "Motionssim" },
    ] };
  const html = `<main><section><h2>Öppettider</h2>
    <div class="org-group"><h3>Familjesim</h3><div class="org-row"><span>Tisdag</span><span>16:00–20:00</span></div></div>
    <div class="org-group"><h3>Motionssim</h3><div class="org-row"><span>Tisdag</span><span>20:00–21:30</span></div></div>
    <div class="org-info"><p>Kassan stänger 1 timme innan badets stängningstid, bad &amp; bastu stänger 30 minuter innan badets stängningstid.</p>
    <p>Badet håller stängt nyårsdagen, julafton.</p></div></section></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  const [family, lap, entry] = section.hours;
  assert.deepEqual(family.week[1], [{ start: 960, end: 1200 }]);
  assert.deepEqual(lap.week[1], [{ start: 1200, end: 1260 }]);
  assert.deepEqual(entry.week[1], [{ start: 960, end: 1230 }]);
});

test("a dated public summer schedule keeps the pool cutoff and expires before the following season", () => {
  const venue = { id: "summer-pool", name: "Summer pool", municipalityCode: "0581", operator: "Municipality",
    url: "https://example.com/", format: "datedSummerSentence" };
  const html = `<main><ul><li>Badet är öppet från 30 maj till 13 september 2026, varje dag klockan 07.00–19.00.</li>
    <li>Bassängen stänger klockan 18.30.</li></ul></main>`;
  const [summer] = parseRegistered(venue, html, undefined, "2026-07-14", "2026-07-14T06:00Z").sections;
  assert.deepEqual(publicHoursFor(summer, summer.hours[0], "2026-07-14"), [{ start: 420, end: 1110 }]);
  const [winter] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.equal(winter.closure.to, "2026-12-31");
  const [next] = parseRegistered(venue, html, undefined, "2027-07-14", "2027-07-14T06:00Z").sections;
  assert.equal(publicHoursFor(next, next.hours[0], "2027-07-14"), null);
});

test("Zoezi swimming schedules keep split sessions and distinguish pool-only holiday closures", () => {
  const venue = { id: "zoezi", name: "Zoezi pool", municipalityCode: "1283", operator: "Club",
    url: "https://example.com/oppettider", holidayPath: "/avvikande", format: "zoeziPoolHours",
    groups: [{ label: "Motionssim", kind: "swim" }] };
  const regular = { component: "zoezi-open-hours", props: Object.fromEntries(Array.from({ length: 7 }, (_, index) =>
    ["day" + (index + 1), "06:00–09:00, 13:00–18:00"])) };
  const text = html => ({ component: "zoezi-text-next", props: { html } });
  const routes = [{ path: "/oppettider", config: [text("<h3>Motionssim</h3>"), regular] }, { path: "/avvikande",
    config: [text("<h3>Avvikande öppettider 2026</h3><p>Julafton - 09:00-12:00 (simhall stängd)</p>" +
      "<h3>Avvikande öppettider 2027</h3><p>Trettondagsafton 5/1 - 07:00-15:00</p>")] }];
  const html = "<script>window.HOMEPAGE_CONFIG = " + JSON.stringify({ config: { routes } }) + ";</script>";
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-05"),
    [{ start: 420, end: 540 }, { start: 780, end: 900 }]);
});

test("First Camp's swimming schedule keeps day-visitor admission unconfirmed during the restricted period", () => {
  const venue = { id: "summer-pool", name: "Summer pool", municipalityCode: "1283", operator: "First Camp",
    url: "https://example.com/", format: "datedFirstCampSummer" };
  const html = `<div><p>Poolentré</p><p><strong>Öppettider 2026</strong><br>15 juni – 25 juni<br>Alla dagar: 10-18</p>
    <p>Under perioden 19 juni – 22 juni kan poolområdet vara reserverat för våra boende gäster.</p></div>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-06-20", "2026-06-20T13:00Z").sections;
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-06-18"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-06-20"), [{ start: 600, end: 1080 }]);
  assert.equal(publicHoursFor(section, section.hours[0], "2026-06-20"), null);
});

test("Björknäs keeps map evidence through a download failure and withdraws it when the map changes", async () => {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const venue = registry.find(entry => entry.id === "bjorknas-utebad");
  const map = venue.amenitiesPages.find(entry => entry.reviewedMap);
  const html = `<main><h4>Öppettider poolområde</h4><p>18 juni - 10 augusti 2026<br>10:00 - 18:00</p>
    <p>Här finns en 50-meters simbassäng, rutschkanor, barnpool och bubbelpool.</p></main>`;
  const oldStamp = "2026-12-03T08:30:00Z";
  const previous = parseRegistered(venue, html, "<main></main>", "2026-12-03", oldStamp);
  const old = previous.sections[0];
  const amenity = { available: true, source: { url: map.url, checkedAt: oldStamp } };
  const note = "Tillgänglighet – " + map.reviewedMap.accessibility;
  Object.assign(old.amenities, { sauna: amenity, accessible: amenity });
  old.visit.notes = [...old.visit.notes, note];
  const run = async (published, image) => {
    const mapRequests = [];
    const [facility] = await importRegistered(async (url, format) => {
      if (url === venue.url) return html + (published ? `<script>window.siteMap = "${map.url}";</script>` : "");
      if (url === venue.factsUrl) return "<main></main>";
      if (url === map.url) {
        mapRequests.push(format);
        if (image) return image;
      }
      throw new Error("Unavailable fixture source");
    }, async (label, read) => {
      if (label !== venue.name && !URL.canParse(label)) return;
      try { return await read(); } catch { return undefined; }
    }, { facilities: [previous] }, "2026-12-03T09:00:00Z", "2026-12-03");
    assert.deepEqual(mapRequests, published ? ["bytes"] : []);
    return facility.sections[0];
  };
  const failed = await run(true);
  assert.deepEqual(failed.amenities.sauna, amenity);
  assert.deepEqual(failed.amenities.accessible, amenity);
  assert.ok(failed.visit.notes.includes(note));
  for (const section of [await run(true, new Uint8Array([0, 1, 2])), await run(false)]) {
    assert.deepEqual(section.amenities.sauna, { available: null });
    assert.equal(section.amenities.accessible, undefined);
    assert.equal(section.amenities.hotTub.available, true);
    assert.ok(!section.visit.notes.includes(note));
  }
});

test("Billesholm applies separate morning and afternoon admission cutoffs and closes on public holidays", () => {
  const venue = { id: "billesholm", name: "Billesholm", municipalityCode: "1260", operator: "Bjuvs kommun",
    url: "https://example.com/", format: "billesholmWeek" };
  const html = `<main><div><h2>Ordinarie öppettider:</h2><p>Måndag: Stängt</p>
    <p>Tisdag: Motionssim kl 06:15–08:00 och kl 15:00–20:00</p>
    <p>Torsdag: Motionssim kl 06:15–08:00, bad för alla kl 15:00–20:00</p>
    <p>Fredag: Bad för alla kl 14:00–20:00</p><p>Lördag: Bad för alla kl 09:00–13:30</p><p>Söndag: Stängt</p>
    <p>Kassan stänger 30 min före simhallens stängning. Dag före röd dag har badet öppet klockan 13.00–17.00. Röd dag är badet stängt.</p></div></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-08"), [{ start: 375, end: 450 }, { start: 900, end: 1170 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[1], "2026-12-24"), [{ start: 780, end: 990 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[1], "2026-12-25"), []);
});

test("Landskrona separates the lap timetable from family swim, pool cutoff and a dated competition closure", () => {
  const venue = { id: "temp", name: "Temporary pool", municipalityCode: "1282", operator: "Landskrona stad",
    url: "https://example.com/", format: "landskronaTables", groups: [
      { caption: "motionssim", label: "Motionssim", kind: "swim", poolKind: "lap" },
      { caption: "allmänhetens bad", label: "Allmänhetens bad", kind: "swim", poolKind: "leisure" },
    ] };
  const html = `<main><table><caption>Öppettider – motionssim</caption><tr><th>Dag</th><th>Tid</th></tr>
    <tr><td>Måndag-fredag</td><td>06.00-07.30</td></tr><tr><td>Onsdag</td><td>19.00-20.30 (insläpp 18.45)</td></tr></table>
    <table><caption>Öppettider – allmänhetens bad</caption><tr><th>Dag</th><th>Tid</th></tr><tr><td>Lördag</td><td>13.00-16.00</td></tr>
    <tr><td>19 december</td><td>Stängt på grund av simtävling</td></tr></table><p>Bassängen stänger 30 minuter innan stängning.</p></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-09"), [{ start: 360, end: 450 },
    { start: 1140, end: 1230, note: "insläpp 18.45" }]);
  assert.deepEqual(hoursFor(section, section.hours[1], "2026-12-12"), [{ start: 780, end: 930 }]);
  assert.deepEqual(hoursFor(section, section.hours[1], "2026-12-19"), []);
  assert.deepEqual(section.notices, [{ from: "2026-12-19", to: "2026-12-19",
    text: "Allmänhetens bad: Stängt på grund av simtävling", url: venue.url }]);
});

test("Bålsta starts all public pool hours at the published reopening time after the competition", () => {
  const venue = { id: "balsta", name: "Bålsta simhall", municipalityCode: "0305", operator: "Håbo kommun",
    url: "https://example.com/", format: "balstaHours", groups: [
      { heading: "^Reception$", label: "Reception", kind: "entry" },
      { heading: "^Stora bassängen$", label: "25-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 25 },
      { heading: "^Barnbadet$", label: "Småbarnsbassängen", kind: "swim", poolKind: "leisure" },
      { heading: "^Gym$", label: "Gym", kind: "gym" },
    ] };
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const hoursTable = (heading, time) => `<table><tr><th>Dag</th><th>${heading}</th></tr>
    ${days.map(day => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}</table>`;
  const html = `<main>${hoursTable("Reception", "09.00-16.30")}${hoursTable("Stora bassängen", "09.00-16.30")}
    ${hoursTable("Barnbadet", "09.00-16.00")}${hoursTable("Gym", "07.00-20.00")}
    <div class="sv-collapsible-content"><p>Ändrade öppettider 2026 &amp; 2027</p>
    <p>Sista insläpp 60 minuter innan stängning.</p>
    <table><tr><th>Dag</th><th>Tid</th><th>Information</th></tr>
    <tr><td>Söndag 13 december</td><td>14.00-17.00</td><td>Simtävling fram till klockan 14.00. Gym egen ingång.</td></tr></table>
    </div></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T19:00Z").sections;
  assert.deepEqual(section.hours.map(group => hoursFor(section, group, "2026-12-13")), [
    [{ start: 840, end: 960 }], [{ start: 840, end: 1020 }], [{ start: 840, end: 960 }], [{ start: 420, end: 1200 }],
  ]);
});

test("Myresjö can verify its published holiday closures when the Vetlanda calendar widget is absent", () => {
  const url = "https://example.com/oppettider";
  const venue = { id: "myresjo-simhall", name: "Myresjö simhall", municipalityCode: "0685", url,
    format: "vetlandaHours", hoursHeading: "Bad Myresjö" };
  const ordinary = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<li>${day}: Motionssim 06.15–8</li>`).join("");
  const html = `<main><div class="sv-collapsible-content"><h3>Bad Myresjö</h3>
    <h4>Ordinarie öppettider</h4><ul>${ordinary}</ul>
    <h4>Avvikande öppettider</h4><p>Följande helgdagar är anläggningen stängd:</p>
    <ul><li>Nyårsdagen</li><li>Julafton, juldagen, annandag jul</li><li>Pingstafton och pingstdagen</li></ul></div></main>`;
  const today = "2026-12-06";
  const stamp = today + "T09:00:00Z";
  const [section] = parseRegistered(venue, html, undefined, today, stamp).sections;
  assert.equal(section.sources.hours.checkedAt, stamp);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-23"), [{ start: 375, end: 480, note: "Motionssim" }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-26"), []);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2027-01-01"), []);
  const withoutConfirmation = html.replace("är anläggningen stängd", "gäller andra öppettider");
  assert.throws(() => parseRegistered(venue, withoutConfirmation, undefined, today, stamp), /Missing Vetlanda holiday schedule/u);
});

test("Falkenberg calendars cover the directory's full planning window across New Year", async () => {
  const url = "https://example.com/oppettider";
  const calendarUrl = "https://example.com/calendar";
  const today = "2026-12-06";
  const dates = [];
  const pages = await fetchFalkenbergCalendar(calendarUrl, today, async (address, format) => {
    assert.equal(format, "json");
    const request = new URL(address);
    const date = request.searchParams.get("start");
    dates.push(date);
    const end = new Date(Date.parse(date) + 7 * 86_400_000).toISOString().slice(0, 10);
    const events = date === "2027-01-04" ? [{ facility: "Simhall", date: "2027-01-06",
      title: "Simhall Klitterbadet", start_time: "09:00", end_time: "15:30", is_all_day: false }] : [];
    return { start_date: date, end_date: end, facilities: ["Simhall"], events };
  });
  assert.deepEqual(dates, ["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04"]);
  const venue = { id: "klitterbadet", name: "Klitterbadet", municipalityCode: "1382", url, calendarUrl,
    format: "datedFalkenbergCalendar", groups: [{ calendar: "Simhall", label: "Simhall", kind: "swim" }] };
  const [section] = parseRegistered(venue, pages, undefined, today, today + "T09:00:00Z").sections;
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-31"), []);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2027-01-06"), [{ start: 540, end: 930 }]);
  assert.equal(publicHoursFor(section, section.hours[0], "2027-01-11"), null);
});

test("Värnamo reads a dated competition closure from the hours page when the disruption list omits it", () => {
  const venue = { id: "varnamo", name: "Värnamo simhall", municipalityCode: "0683", operator: "Värnamo kommun",
    url: "https://example.com/", hoursUrl: "/hours", exceptionsUrl: "https://example.com/notices", format: "varnamoIndoor",
    groups: [{ heading: "Stora bassängen", label: "Stora bassängen", kind: "swim", poolKind: "lap", poolLength: 25 },
      { heading: "Mellanbassängen", label: "Mellanbassängen", kind: "swim", poolKind: "teaching" }] };
  const days = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
  const competition = "Simhallen och bastun är stängda lördag 5 december på grund av simtävling.";
  const html = `<main>${days.map(day => `<div class="vmo-accordion">Öppettider ${day}ar</div>
    <div><div class="sv-decoration-content"><h3>Receptionen</h3><p>12.00–15.30</p></div></div>
    ${venue.groups.map(group => `<table><caption>Öppettider i ${group.heading}, ${day}ar.</caption>
      <tr><td>12.00–16.00</td><td>Öppet</td></tr></table>`).join("")}`).join("")}
    <h2>Lördag 5 december är simhallen och bastun är stängda</h2><p>${competition}</p>
    <p>Öppettiderna gäller främst för receptionen, gymmet, simhallen och bastun 2026.</p>
    <table><caption>Ändrade öppettider</caption>
    <tr><td>Nyårsdagen, 1 januari</td><td>Simhallen, bastun, receptionen och gymmet är stängda.</td></tr>
    <tr><td>Trettondag jul, 6 januari</td><td>Simhallen och bastun är öppna kl. 10.00–14.00.</td></tr>
    <tr><td>Julafton 24 december</td><td>Simhallen, bastun, receptionen och gymmet är stängda.</td></tr></table></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T19:00Z",
    "<h1>Driftmeddelanden</h1>").sections;
  assert.deepEqual(section.hours.map(group => hoursFor(section, group, "2026-12-05")),
    [[], [], [{ start: 720, end: 930 }]]);
  assert.ok(section.notices.some(notice => notice.from === "2026-12-05" &&
    notice.text === competition && notice.url === "https://example.com/hours"));
  assert.equal(hoursFor(section, section.hours[0], "2027-01-01"), null);
  assert.equal(hoursFor(section, section.hours[0], "2027-01-06"), null);
  const updated = html.replace("gymmet är stängda.</td></tr></table>", "gymmet är stängda.</td></tr>" +
    "<tr><td>Trettondag jul, 6 januari 2027</td><td>Simhallen och bastun är öppna kl. 10.00–14.00.</td></tr></table>");
  const next = parseRegistered(venue, updated, undefined, "2026-12-03", "2026-12-03T19:00Z").sections[0];
  assert.deepEqual(hoursFor(next, next.hours[0], "2027-01-06"), [{ start: 600, end: 840 }]);
});

test("Bäckefors holiday closures cross the new year and expire with the published edition", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "backefors-varmvattenbassang");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const html = `<main><div><h3>Bokningsbara tider</h3><table>${days.map(day =>
    `<tr><td>${day}</td><td><p>09.00–10.00</p></td></tr>`).join("")}</table>
    <p><strong>Avvikande öppetider:</strong></p><p>24–27 december: Bassängen är stängd</p>
    <p>31 december - 3 januari: Bassängen är stängd</p></div></main>
    <dl><dt>Senast uppdaterad:</dt>\n<dd>29 oktober 2026</dd></dl>`;
  const parse = today => parseRegistered(venue, html, undefined, today, today + "T12:00:00Z").sections[0];
  const section = parse("2026-12-06");
  assert.deepEqual(section.exceptions, [
    { from: "2026-12-24", to: "2026-12-27", intervals: [] },
    { from: "2026-12-31", to: "2027-01-03", intervals: [] },
  ]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-01"), []);
  assert.equal(hoursFor(section, section.hours[0], "2027-01-04")[0].restricted, true);
  assert.deepEqual(parse("2027-12-06").exceptions, []);
});

test("Scandic Karlskrona publishes only its verified winter wellness hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "scandic-karlskrona-wellness");
  const html = `<main><section><h1>Wellness</h1><h3>Öppettider</h3>
    <p>Till och med 20/12</p><p>Mån- tors 15:00-20:45</p><p>Fre - lör 11:00-20.45</p><p>Sön 11:00-16.45</p>
    <p>21/12-10/1</p><p>Alla dagar 11:00-16:45</p><p>Undantag 24, 26, 31/12 har vi öppet 11:00-14:45</p>
    <p>25/12 har vi öppet 11:00-20:45</p><p>11/1-28/2</p><p>Ons - tors 15:00-20:45</p><p>Fre - lör 11:00-20:45</p>
    <h3>Bokningsbara tider</h3><p>Alla dagar 07:00–21:00</p></section></main>`;
  const parse = today => parseRegistered(venue, html, undefined, today, today + "T12:00:00Z").sections[0];
  const section = parse("2026-12-06");
  const [december, holiday, winter] = section.hours;
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(hoursFor(section, december, "2026-12-07"), [{ start: 900, end: 1245 }]);
  assert.deepEqual(hoursFor(section, holiday, "2026-12-24"), [{ start: 660, end: 885 }]);
  assert.deepEqual(hoursFor(section, holiday, "2026-12-25"), [{ start: 660, end: 1245 }]);
  assert.deepEqual(hoursFor(section, holiday, "2027-01-06"), [{ start: 660, end: 1005 }]);
  assert.deepEqual(hoursFor(section, winter, "2027-01-11"), []);
  assert.deepEqual(hoursFor(section, winter, "2027-01-13"), [{ start: 900, end: 1245 }]);
  assert.deepEqual(parse("2027-03-01").hours, []);
  assert.equal(parse("2027-03-01").sources.hours.checkedAt, "");
  const current = html.replace(/<p>Till och med 20\/12<\/p>.*?<p>Sön 11:00-16.45<\/p>/s, "")
    .replace("Undantag 24, 26, 31/12 har vi öppet", "Undantag 31/12, då har vi öppet")
    .replace("<p>25/12 har vi öppet 11:00-20:45</p>", "");
  const parseCurrent = page => parseRegistered(venue, page, undefined, "2026-12-31", "2026-12-31T12:00:00Z").sections[0];
  const [currentHoliday, currentWinter] = parseCurrent(current).hours;
  const currentSection = parseCurrent(current);
  assert.deepEqual(hoursFor(currentSection, currentHoliday, "2026-12-31"), [{ start: 660, end: 885 }]);
  assert.deepEqual(hoursFor(currentSection, currentHoliday, "2027-01-01"), [{ start: 660, end: 1005 }]);
  assert.deepEqual(hoursFor(currentSection, currentWinter, "2027-01-11"), []);
  assert.throws(() => parseCurrent(current.replace("31/12, då har vi öppet", "30/12, då har vi öppet")), /Missing reviewed spa exception/);
});

test("public water park hours apply only within the operator's dated edition", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "barnens-gard-vattenland");
  const page = year => `<main><h1>Poolfloden</h1><h2>Öppettider - 2025</h2><p>1 Maj till 6 Maj 08:00 - 09:00</p>
    <p>Vattenlandets attraktioner stänger kl. 17.45.</p>
    <p>Samtliga attraktioner i vattenlandet stänger 15 minuter innan parken stänger.</p>
    </main><footer><div class="text">
    <h1>Öppettider - ${year}</h1><p>13 Juni till 16 Augusti 10:00 - 18:00</p>
    <p>Midsommarafton har vi stängt!</p></div></footer>`;
  const parse = (today, year) => parseRegistered(venue, page(year), undefined, today, today + "T12:00:00Z").sections[0];
  const section = parse("2026-06-15", 2026);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-06-18"), [{ start: 600, end: 1065 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-06-19"), []);
  assert.equal(hoursFor(section, section.hours[0], "2027-06-18"), null);
  assert.deepEqual(parse("2027-01-01", 2026).hours, []);
  assert.equal(parse("2027-01-01", 2026).closure, undefined);
  const next = parse("2027-06-15", 2027);
  assert.deepEqual(hoursFor(next, next.hours[0], "2027-06-24"), [{ start: 600, end: 1065 }]);
  assert.deepEqual(hoursFor(next, next.hours[0], "2027-06-25"), []);
});

test("Nybro keeps the whole-hall holiday hours separate from the regular swimming activities", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "nybro-simhall");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const week = days.map(day => `<p>${day}: 12:00–15:00</p>`).join("");
  const faq = (label, content) => `<button class="faq-button">${label}</button><div class="faq_answer">${content}</div>`;
  const html = `<main id="mainContent"><ul><li>Kassan stänger 60 minuter innan badet.</li></ul>
    ${faq("Receptionstider", week)}${faq("Stora bassängen", "<h3>Motionssim</h3>" + week + "<h3>Frisim</h3>" + week)}
    ${faq("Familjebad", week)}
    ${faq("Avvikande tider", `<h2>Stängda/ändrade öppettider för simhallen:</h2>
      <p>23 december 06:00–17:00</p><p>Annandag jul 26 december: Stängt</p>
      <p>6/1 Trettondag jul 10:00–14:00</p><h2>2027</h2><p>Långfredagen: Stängt för klorering</p>`)}</main>`;
  const parse = today => parseRegistered(venue, html, undefined, today, today + "T12:00:00Z").sections[0];
  const section = parse("2026-12-03");
  const [reception, lap, free, family, holiday] = section.hours;
  assert.deepEqual(hoursFor(section, reception, "2026-12-23"), [{ start: 360, end: 960 }]);
  assert.deepEqual(hoursFor(section, holiday, "2026-12-23"), [{ start: 360, end: 1020 }]);
  assert.deepEqual(publicHoursFor(section, holiday, "2027-01-06"), [{ start: 600, end: 780 }]);
  for (const activity of [lap, free, family]) {
    assert.equal(hoursFor(section, activity, "2026-12-23"), null);
    assert.deepEqual(hoursFor(section, activity, "2026-12-26"), []);
    assert.deepEqual(hoursFor(section, activity, "2026-12-27"), [{ start: 720, end: 900 }]);
  }
  const nextWinter = parse("2027-12-03");
  assert.equal(nextWinter.exceptions.some(item => item.from >= "2027-12-03"), false);
  assert.equal(nextWinter.hours.some(group => group.label === holiday.label), false);
});

test("Badriket scopes warm-pool temperatures and depths without extending holiday availability", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "kristianstads-badrike");
  const hours = `<main><h3>Motionssim</h3><p>Måndag–söndag kl. 06.00–21.00</p>
    <h3>Vattenlandet</h3><p>Måndag–söndag kl. 10.00–20.00</p>
    <h3>Receptionen</h3><p>Måndag–söndag kl. 09.00–20.00</p>
    <h2>Avvikande öppettider</h2><p>25 december kl. 10.00–17.00<br>1 januari – Stängt</p></main>`;
  const warm = `<main><h1>Varmvattenbassäng</h1>
    <p>För dig som önskar bada i lite varmare vatten finns en separat varmvattenbassäng med en vattentemperatur på ca 34 grader.</p>
    <p>Våra varmvattenbassänger heter Vassen och Märlan.</p>
    <div class="sv-text-portlet-content"><p><strong>Öppettider<br></strong>Märlan<br>
    Tisdagar 12.00-13.00<br>Fredagar 12.00-13.00</p>
    <p>Vassen <br>Onsdagar 14.00-15.00<br>Fredagar 18.00-19.00<br>Lördagar 15.00-17.00</p></div>
    <footer><p>Vassen<br>Fredagar 00.00-23.00</p></footer></main>`;
  const parse = (calendar, previous, date = "2026-12-04") =>
    parseRegistered(venue, hours, undefined, date, date + "T12:00Z", undefined, previous, calendar).sections[0];
  const section = parse(warm);
  const marlan = section.hours.find(group => group.label === "Märlan");
  const vassen = section.hours.find(group => group.label === "Vassen");
  assert.equal(vassen.source.url, venue.hoursCalendarUrl);
  assert.deepEqual(hoursFor(section, marlan, "2026-12-25"), [{ start: 720, end: 780 }]);
  assert.deepEqual(hoursFor(section, vassen, "2026-12-18"), [{ start: 1080, end: 1140 }]);
  assert.deepEqual(hoursFor(section, vassen, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, marlan, "2027-01-01"), []);
  const fallback = parse(undefined, section, "2026-12-05");
  assert.deepEqual(fallback.hours.find(group => group.label === "Vassen").source, vassen.source);
  assert.equal(parse(warm.replace("<p>Vassen", "<p>Other pool"), section).hours.some(group => group.label === "Vassen"), false);

  const [lap, school, waterPark] = venue.visitPages;
  const sources = new Map([
    [venue.hoursUrl, hours],
    [venue.hoursCalendarUrl, warm],
    [lap.url, "<main><h1>Motionssim</h1><p>Motionsbassängen är 25 meter lång och 110 cm till 180 cm djup.</p></main>"],
    [school.url, `<main><h2>Årskurs 1</h2><p>Undervisningsbassängen heter Uttern och har en höj-och sänkbar botten.</p>
      <h2>Årskurs 5</h2><p>Eleverna i årskurs 5 håller till i träningsbassängen. Den är 25 meter lång.
      Bassängen är 1.80 meter djup.</p></main>`],
    [waterPark.url, "<main><h2>Hoppbassäng</h2><p>Hoppbassängen är 3.8 meter djup.</p></main>"],
  ]);
  const checkedAt = "2026-12-04T12:00Z";
  const imported = await importRegistered(async url => sources.get(url),
    (label, read) => label === venue.name || sources.has(label) ? read() : undefined, undefined, checkedAt, "2026-12-04");
  const verified = imported.find(item => item.id === venue.id).sections[0];
  assert.deepEqual(verified.pools.filter(pool => pool.temperatureApproximate).map(pool => [pool.name, pool.temperatureApproximate, pool.temperatureSource]),
    ["Vassen", "Märlan"].map(name => [name, 34, { url: venue.hoursCalendarUrl, checkedAt }]));
  assert.equal(verified.pools.find(pool => pool.name === "Uttern").restricted, true);
  assert.ok(verified.visit.notes.includes("Motionsbassängen är 110–180 centimeter djup."));
  assert.ok(verified.visit.notes.includes("Träningsbassängen är 25 meter lång och 1,80 meter djup. Den används för bland annat skolsim."));
  assert.ok(verified.visit.notes.includes("Hoppbassängen är 3,8 meter djup."));
});

test("Lidköping caps warm-pool sessions at holiday basin closing time", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "lidkopings-badhus");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const week = days.map(day => day + " 06:00-20:00" + (day === "Tisdag" ? " (från 17:30 är det 15-årsgräns)" : "")
    + (day === "Onsdag" ? " (här krävs ett badkort för att komma in då kassan öppnar 09:00)" : "")).join("<br>");
  const page = `<main><p>${week}</p><p>Avvikande öppettider:</p><p>23 dec 06:00-15:00 (badkort krävs 06:00-09:00, kassan öppnar 09:00)<br>24 dec Julafton stängt</p>
    <p>Kassan och entrén stänger alltid en timme innan anläggningen. Simbassänger, bastu och gym stänger 20 minuter innan anläggningen.</p>
    <ul><li>Ingen motionssim under barnens tid på fredagar kl 15:00-17:00</li></ul>
    <h2>Varmvattenbassängen</h2><p>${days.map(day => day + " 07:15-08:00, 13:00-16:00, 17:30-19:00").join("<br>")}</p>
    <p>Senast uppdaterad: 3 december 2026</p></main>`;
  const section = parseRegistered(venue, page, undefined, "2026-12-04", "2026-12-04T12:00Z").sections[0];
  const warm = section.hours.find(group => group.label === "Varmvattenbassäng");
  assert.deepEqual(hoursFor(section, warm, "2026-12-23"), [
    { start: 435, end: 480, restricted: true, note: "Badkort krävs" }, { start: 780, end: 880 },
  ]);
  assert.deepEqual(hoursFor(section, warm, "2026-12-24"), []);
  assert.equal(hoursFor(section, warm, "2026-12-30").at(-1).end, 1140);
});

test("Åmål limits rehab swimming to the shortened holiday hall hours and retains last admission", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "amals-simhall");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const table = (heading, window) => `<h2>${heading}</h2><table><caption>Gäller för perioden 1/10, 2026 – 28/3, 2027</caption>
    ${days.map(day => `<tr><td>${day}${day === "Onsdag" ? " *18-årsgräns från 18:00" : ""}</td><td>${window}</td></tr>`).join("")}</table>`;
  const html = `<main>${table("Simhallens öppettider", "06:30–10:00, 13:00–19:30")}
    <p>Efter att kassan är stängd får du bada en halvtimme.</p>
    <h3>Avvikande öppettider</h3><p>Ändrade öppettider</p><table>
    <tr><td>2026</td><td></td></tr><tr><td>23/12 Dag före julafton</td><td>06:30–15:00</td></tr>
    <tr><td>24/12 Julafton</td><td>Stängt</td></tr><tr><td>2027</td><td></td></tr>
    <tr><td>6/1 Trettondag jul</td><td>06:30–15:00</td></tr></table>
    ${table("Rehab bassängens öppettider", "06:30–08:30, 14:00–19:00")}</main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T12:00:00Z").sections;
  const [reception, hall, rehab] = section.hours;
  assert.deepEqual(hoursFor(section, reception, "2026-12-23"), [{ start: 390, end: 900 }]);
  assert.deepEqual(hoursFor(section, hall, "2026-12-23"), [{ start: 390, end: 930 }]);
  assert.deepEqual(hoursFor(section, rehab, "2026-12-23"), [{ start: 390, end: 510 }, { start: 840, end: 930 }]);
  assert.deepEqual(publicHoursFor(section, rehab, "2027-01-06"), [{ start: 390, end: 510 }, { start: 840, end: 900 }]);
  assert.deepEqual(hoursFor(section, rehab, "2026-12-24"), []);
  assert.equal(hoursFor(section, rehab, "2026-12-16").at(-1).restricted, true);
});

test("Säffle uses the dated reception change and preserves the published lap and age restrictions", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "saffle-simhall");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const html = `<main><p>Gäller från vecka 35, 2026.</p><table><tr><th>Dag</th><th>Reception</th></tr>
    ${days.map(day => `<tr><td>${day}</td><td>12:00–19:30${day === "Torsdag" ? " (18 årsgräns 18:00–20:00)" : ""}</td></tr>`).join("")}</table>
    <p>Efter att receptionen är stängd får man bada en halvtimme.</p>
    <p>Tisdag erbjuder vi motionssim på 25m och 50m fram till och med kl 11:00.</p>
    <p>Onsdag erbjuder vi motionssim på 25m.</p>
    <table><tr><th>Datum</th><th>Dag</th><th>Öppettid</th></tr>
    <tr><td>10:e december</td><td>Torsdag (öppnar senare)</td><td>16:00–19:30</td></tr>
    <tr><td>23 december</td><td>Dag före julafton</td><td>10:00–15:00</td></tr>
    <tr><td>24 december</td><td>Julafton</td><td>Stängt</td></tr>
    <tr><td>29 december</td><td></td><td>10:00–17:00</td></tr>
    <tr><td>6 januari 2027</td><td>Trettondag jul</td><td>10:00–15:00</td></tr></table></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T12:00:00Z").sections;
  const [leisure, lap25, lap50, reception] = section.hours;
  assert.deepEqual(hoursFor(section, reception, "2026-12-10"), [{ start: 960, end: 1170 }]);
  assert.deepEqual(hoursFor(section, leisure, "2026-12-10"), [{ start: 960, end: 1080 },
    { start: 1080, end: 1200, restricted: true, note: "18-årsgräns" }]);
  assert.deepEqual(hoursFor(section, lap25, "2026-12-23"), [{ start: 600, end: 930 }]);
  assert.deepEqual(hoursFor(section, lap50, "2026-12-23"), []);
  assert.deepEqual(hoursFor(section, lap50, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, lap50, "2026-12-29"), [{ start: 600, end: 660 }]);
  assert.deepEqual(hoursFor(section, lap50, "2027-01-06"), []);
});

test("Gävle opening lists preserve the evening access rule and apply holiday hours instead", () => {
  const venue = { id: "gavle", name: "Gävle pool", municipalityCode: "2180", operator: "Gävle kommun",
    url: "https://example.com/", format: "gavleOpeningLists",
    groups: [{ heading: "^Simhall$", label: "Simhall", kind: "swim" }] };
  const html = `<main><ul><li>Kvällssim. Åldersgräns 18 år.</li></ul><div class="place-info"><h3>Simhall</h3>
    <div class="opening-list-section"><div class="opening-list">
      <div><p>Måndag–onsdag</p><p>06.30–19.30</p></div><div><p>Torsdag (19.00–21.30 kvällssim*)</p><p>06.30–19.00</p></div>
      <div><p>Fredag–söndag</p><p>10.00–17.30</p></div></div></div>
    <div class="opening-list-section"><p class="opening-section-title">Avvikande öppettider 2026</p>
      <div class="opening-list"><div><p>Julafton 24 december</p><p>06.30–11.30</p></div></div></div></div></main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-03"), [{ start: 390, end: 1140 },
    { start: 1140, end: 1290, note: "Kvällssim. Åldersgräns 18 år.", restricted: true }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), [{ start: 390, end: 690 }]);
});

test("Sundsvall keeps swim and gym hours separate and stops using a past season", () => {
  const venue = { id: "sundsvall", name: "Testbad", municipalityCode: "2281",
    url: "https://example.com/", format: "sundsvallAccordions", swimHeadings: ["Bad"] };
  const accordion = (heading, content) => `<div class="sundsvall-main__accordion"><h2>${heading}</h2>
    <div class="sv-decoration-content">${content}</div></div>`;
  const daily = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => `<h4>${day}</h4><ul><li>07.00–09.00: Motionssim</li><li>10.00–11.00 Pensionärsbad 65+</li></ul>`)
    .join("");
  const html = `<main>
    ${accordion("Ordinarie öppettider 24 augusti 2026–5 juni 2027",
      `<h3>Bad</h3>${daily}<h3>Gym</h3><h4>Måndag</h4><p>07.00–22.00</p>`)}
    ${accordion("Öppettider skollov", "<h3>Jullov</h3><h4>24 december</h4><ul><li>Stängt.</li></ul>")}
    <p>Badet är stängt lördagen 5 december på grund av simtävling.</p>
   </main>`;
  const [section] = parseRegistered(venue, html, undefined, "2026-12-02", "2026-12-02T10:00Z").sections;
  const hours = section.hours[0];
  assert.deepEqual(hoursFor(section, hours, "2026-12-07"), [{ start: 420, end: 540 }]);
  assert.deepEqual(hoursFor(section, hours, "2026-12-05"), []);
  assert.deepEqual(hoursFor(section, hours, "2026-12-24"), []);
  assert.equal(hoursFor(section, hours, "2027-06-07"), null);
});

test("Sundsvall's shared outdoor pool page does not share contacts between facilities", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const season = '<h3>Öppettider 13 juni–23 augusti 2026</h3>'
    + '<ul><li>Måndag–fredag klockan 10.00–18.00</li><li>Lördag–söndag klockan 10.00–16.00</li></ul>';
  const html = '<main><h2 id="h-Kubenbadet">Kubenbadet</h2><p>Kubenbadets intresseförening</p>'
    + '<p><a href="https://www.facebook.com/kubenbadet/">Kubenbadet</a></p>'
    + '<h2 id="h-Malandsbadet">Malandsbadet</h2>' + season + '<p><a href="tel:0730677901">073-067 79 01</a></p>'
    + '<h2 id="h-Nackstabadet">Nackstabadet</h2>' + season + '<p><a href="https://www.facebook.com/Badetnacksta">Nackstabadet</a></p></main>';
  const get = id => parseRegistered(venues.find(item => item.id === id), html, html,
    "2026-12-03", "2026-12-03T08:00:00Z").sections[0].contact;
  assert.equal(get("malandsbadet").phone, "073-067 79 01");
  assert.equal(get("malandsbadet").facebook, undefined);
  assert.equal(get("nackstabadet").facebook, "https://www.facebook.com/Badetnacksta");
  assert.equal(get("nackstabadet").phone, undefined);
  assert.equal(get("kubenbadet").facebook, "https://www.facebook.com/kubenbadet/");
  assert.equal(get("kubenbadet").phone, undefined);
});

test("Lillhagsbadet marks the published father-and-child swim as restricted", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "lillhagsbadet");
  const opening = '<main><h2>Öppettider och adress</h2><div>Tisdag: 8.00–11.00<br>Fredag: 16.00–19.00<br>Söndag: 16.00–19.00</div>';
  const withActivity = opening + '<h2>Badaktiviteter</h2><ul><li>Pappa-barn bad fredagar klockan 16:00-19:00.</li></ul></main>';
  const parse = html => parseRegistered(venue, html, undefined, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  assert.deepEqual(parse(withActivity).hours[0].week[4], [{ start: 960, end: 1140, note: "Pappa-barnbad", restricted: true }]);
  assert.deepEqual(parse(withActivity).hours[0].week[6], [{ start: 960, end: 1140 }]);
  assert.deepEqual(parse(opening + '</main>').hours[0].week[4], [{ start: 960, end: 1140 }]);
});

test("Edsbyn distinguishes adult morning and evening sessions from open public swimming", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "edsbyns-simhall");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const regular = days.map(day => `<tr><td>${day}</td><td>15.00-20.00${
    day === "Tisdag" ? "<br>18.00-20.00 vuxensim" : ""}</td></tr>`).join("");
  const html = `<main><div class="sv-text-portlet-content"><h2>Ordinarie öppettider</h2>
    <table><tr><th>Dag</th><th>Tid</th></tr>${regular}</table>
    <h3>Morgonsimning för vuxna med årskort/biljett</h3>
    <table><caption>Tider för morgonsimning</caption><tr><th>Dag</th><th>Tid</th></tr>
    <tr><td>Måndag-fredag</td><td>06.00-10.00</td></tr></table>
    <p>Bassängerna stänger 30 min innan stängning. Kassan stänger 45 min före stängning.</p>
    <p>Öppettider jul och nyår. Ingen morgonsimning 23 dec - 30dec</p>
    <table><tr><th>Vecka 52</th><th>Tid</th></tr>
    <tr><td>Tisdag 22/12</td><td>15.00-20.00</td></tr>
    <tr><td>Onsdag 23/12</td><td>10.00-15.00</td></tr>
    <tr><td>Torsdag Julafton 24/12</td><td>Stängt</td></tr>
    <tr><td>Fredag Nyårsdagen 1/1</td><td>Stängt</td></tr>
    <tr><td>Tisdag 6/1</td><td>Stängt</td></tr></table>
    <p>Senast uppdaterad 2026-12-04 13.34</p></div></main>`;
  const section = parseRegistered(venue, html, undefined, "2026-12-04", "2026-12-04T12:00Z").sections[0];
  const swim = section.hours.find(group => group.kind === "swim");
  const tuesday = hoursFor(section, swim, "2026-12-08");
  assert.deepEqual(tuesday.map(({ start, end, restricted }) => [start, end, Boolean(restricted)]),
    [[360, 570, true], [900, 1080, false], [1080, 1170, true]]);
  const saturday = hoursFor(section, swim, "2026-12-05");
  assert.deepEqual(saturday, [{ start: 900, end: 1170 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-22").map(window => window.start), [360, 900]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 600, end: 870 }]);
  assert.deepEqual(hoursFor(section, section.hours.find(group => group.kind === "entry"), "2026-12-23"), [{ start: 600, end: 855 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), []);
  assert.equal(section.exceptions.some(override => override.from === "2027-01-06"), false);
});

test("Borås reads the holiday paragraphs beneath regular hours and leaves a misdated row unknown", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "sandaredsbadet");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const regular = days.map(day => "<li>" + day + ": 14.00-18.00</li>").join("");
  const html = '<main><div class="pagecontent"><ul>' + regular + "</ul>" +
    "<p>Öppettider under jul och nyår</p><p>Tisdag 22/12 kl. 11.00-20.00</p>" +
    "<p>Onsdag 23/11 kl. 06.00-13.30</p><p>Julafton 24/12 Stängt</p>" +
    "<p>Nyårsafton Stängt</p><p>Nyårsdagen Stängt</p><p>Lördag 2/1 kl. 8.00-12.30</p></div>" +
    "<p>Senast ändrad: 4 december, 2026</p></main>";
  const section = parseRegistered(venue, html, undefined, "2026-12-06", "2026-12-06T09:00Z").sections[0];
  const [swim] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-22"), [{ start: 660, end: 1200 }]);
  assert.equal(hoursFor(section, swim, "2026-12-23"), null);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, swim, "2026-12-31"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-02"), [{ start: 480, end: 750 }]);
});

test("Ekerö's dated holiday schedule and child pool outage stay scoped to the published dates", async () => {
  const { default: registry } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = registry.find(item => item.id === "ekero-badhus");
  const opening = `<main><time datetime="2026-12-04T12:52:22+01:00">4 december 2026</time>
    <h2>Barnlandet stängt</h2><p>Vi räknar med att barnlandet kommer att vara stängt hela helgen och en bit in i nästa vecka.</p>
    <h2>Öppettider under jul- och nyår</h2><p>Följande dagar har vi förändrade öppettider:</p>
    <p>23 december öppet klockan 10.00–17.00<br>24 december STÄNGT<br>1 januari STÄNGT<br>6 januari öppet klockan 10.00–17.00</p>
    <h3>Våra ordinarie öppettider är:</h3><p>Måndagar och tisdagar klockan 06.00–20.00<br>Onsdagar klockan 10.00–20.00<br>
    Torsdagar klockan 06.00–20.00<br>Fredagar klockan 10.00–19.00<br>Lördagar och söndagar klockan 09.00–17.00</p>
    <p>OBS! Rekreationen, barnland, multi- och undervisningsbassängen stänger 19:30 på vardagar.</p></main>`;
  const [section] = parseRegistered(venue, opening, undefined, "2026-12-06", "2026-12-06T09:30:00Z").sections;
  const [hall, children] = section.hours;
  assert.deepEqual(publicHoursFor(section, children, "2026-12-06"), []);
  assert.equal(publicHoursFor(section, children, "2026-12-07"), null);
  assert.deepEqual(publicHoursFor(section, hall, "2026-12-06"), [{ start: 540, end: 1020 }]);
  for (const day of ["2026-12-24", "2027-01-01"]) {
    assert.deepEqual(publicHoursFor(section, hall, day), []);
    assert.deepEqual(publicHoursFor(section, children, day), []);
  }
  assert.deepEqual(publicHoursFor(section, children, "2027-01-06"), [{ start: 600, end: 1020 }]);
  assert.ok(section.notices.some(item => item.text.startsWith("Barnlandet är tillfälligt stängt")));
});

test("Lycksele reads the pool's Christmas table independently of the gym and seasonal Sundays", async () => {
  const { default: registry } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = registry.find(item => item.id === "lycksele-simhall");
  const table = rows => `<div><table>${rows.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join("")}</table></div>`;
  const ordinary = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag (5 okt - 21 mar)"].map(day => [day, "15.00–19.30"]);
  const holidays = [["Onsdag 23/12 *", "12:00–17:30"], ["Torsdag 24/12 - lördag 26/12", "STÄNGT"],
    ["Torsdag 31/12 - fredag 1/1", "STÄNGT"], ["Onsdag 6/1", "STÄNGT"], ["Måndag 7/1", "12:00–17:30"]];
  const opening = '<main><div class="paragraph">Öppettider kassa och bassänger</div>' + table(ordinary) +
    '<div class="paragraph">Utöver de ordinarie öppettiderna är barnbassängen öppen onsdagar 06.30–11.00 för barn-bad.</div>' +
    '<div class="paragraph"><strong>Öppettider under jul och nyår kassa och bassänger</strong><br>Andra öppettider.</div>' + table(holidays) +
    '<div class="paragraph">Avvikande öppettider i motionsrummet</div>' + table([["Torsdag 24/12", "06:00–18:00"]]) + "</main>";
  const [section] = parseRegistered(venue, opening, undefined, "2026-12-06", "2026-12-06T09:30:00Z").sections;
  const [hall, children] = section.hours;
  assert.deepEqual(publicHoursFor(section, hall, "2026-12-23"), [{ start: 720, end: 1050 }]);
  assert.deepEqual(publicHoursFor(section, hall, "2026-12-24"), []);
  assert.deepEqual(publicHoursFor(section, hall, "2026-12-26"), []);
  assert.deepEqual(publicHoursFor(section, hall, "2027-01-01"), []);
  assert.deepEqual(publicHoursFor(section, children, "2027-01-06"), []);
  assert.deepEqual(publicHoursFor(section, hall, "2027-01-07"), [{ start: 900, end: 1170 }]);
});

test("Sorsele applies holiday swimming sessions and public closures across New Year", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "sorsele-simhall");
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const regular = days.map(day => "<tr><td>" + (day === "Lördag" ? day + " (jämna veckor)" : day) + "</td><td>14.00-18.00</td><td>11.30-12.00</td><td>Stängt</td></tr>").join("");
  const html = "<main><table><tr><th>Dag</th><th>Allmänt bad</th><th>Motionssim</th><th>Minibad</th></tr>" + regular + "</table></main>";
  const holiday = '<main><article id="main-content"><h1>Avvikande öppettider</h1>' +
    "<p>Sorsele Simhall:s öppettider under jullovet 2026-2027</p><p>Tisdag 22/12</p>" +
    "<p>Kl 06.30-09.00 Motionssim/Bastu<br>Kl 10.00-13.00 Allmänt bad/Bastu<br>Kl 18.00-20.30 Allmänt bad/Bastu</p>" +
    "<p>Onsdag 23/12-Söndag 27/12<br>Stängt! Simhallen går att hyra.</p>" +
    "<p>Onsdag 30/12-Söndag 3/1<br>Stängt!</p>" +
    "<p>Torsdag 7/1<br>Kl 06.30-09.00 Motionssim/Bastu<br>Kl 10.00-13.00 Allmänt bad/Bastu</p>" +
    "<p>15 minuter innan stängning: bassäng, bastu och kiosken stänger</p></article></main>";
  const timestamp = "2026-12-06T09:00Z";
  const section = parseRegistered(venue, html, undefined, "2026-12-06", timestamp, holiday).sections[0];
  const [family, lap, small] = section.hours;
  assert.deepEqual(section.sources.status, { url: venue.exceptionsUrl, checkedAt: timestamp });
  assert.deepEqual(hoursFor(section, lap, "2026-12-22"), [{ start: 390, end: 540 }]);
  assert.deepEqual(hoursFor(section, family, "2026-12-22"), [{ start: 600, end: 780 }, { start: 1080, end: 1215 }]);
  assert.deepEqual(hoursFor(section, small, "2026-12-22"), []);
  assert.deepEqual(hoursFor(section, family, "2026-12-26"), []);
  assert.equal(section.exceptions.filter(item => item.label === family.label && item.from === "2026-12-26").length, 1);
  assert.deepEqual(hoursFor(section, family, "2027-01-01"), []);
  assert.deepEqual(hoursFor(section, family, "2027-01-07"), [{ start: 600, end: 765 }]);
  const outage = parseRegistered(venue, html, undefined, "2026-12-06", "2026-12-06T09:30Z", undefined, section).sections[0];
  assert.deepEqual(outage.sources.status, section.sources.status);
  assert.equal(outage.exceptions.filter(item => item.label === family.label && item.from === "2026-12-26").length, 1);
  assert.deepEqual(hoursFor(outage, outage.hours[0], "2026-12-26"), []);
  assert.deepEqual(hoursFor(outage, outage.hours[0], "2027-01-01"), []);
});

test("Bergsjö marks the published school break without assuming spring opening hours", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "bergsjo-simhall");
  const pool = `<main><div class="sv-text-portlet-content"><h2>Öppettider simhallen, från 9 september 2026</h2>
    <p>Onsdagar 18.00–21.00 – Öppet endast för motionssim och aromabastu.</p>
    <p>Fredagar 17.00–21.00 – Öppet för allmänt bad.</p><p>Lördagar 10.00–14.00 – Öppet för allmänt bad.</p>
    <p>Lördag 19 december är sista baddagen för säsongen.</p>
    <p>Påsk-, sommar- och jullov är simhallen stängd.</p></div></main>`;
  const school = `<main><table><caption>Elevernas läsårstider 2026–2027</caption>
    <tr><td>Höstterminen 2026</td><td>onsdag 19 augusti – fredag 18 december</td></tr>
    <tr><td>Vårterminen 2027</td><td>måndag 11 januari – torsdag 10 juni</td></tr></table></main>`;
  const parse = (date, html = pool, calendar = school) =>
    parseRegistered(venue, html, undefined, date, date + "T12:00Z", undefined, undefined, calendar).sections[0];
  const section = parse("2026-12-04");
  const swim = section.hours.find(group => group.kind === "swim");
  assert.deepEqual(section.closure, { from: "2026-12-20", to: "2027-01-10", text: "Stängt under jullovet", url: venue.url });
  assert.deepEqual(hoursFor(section, swim, "2026-12-19"), [{ start: 600, end: 840 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-20"), []);
  assert.equal(hoursFor(section, swim, "2027-01-11"), null);
  assert.equal(parse("2026-12-24").closure.to, "2027-01-10");
  assert.equal(parse("2027-01-11").closure, undefined);
  assert.equal(parse("2026-12-04", pool.replace("jullov är simhallen stängd", "jullov kan tiderna variera")).closure, undefined);
  assert.equal(parse("2026-12-04", pool, school.replace("2026–2027", "2025–2026")).closure, undefined);
});

test("Älvsbyn publishes lane counts only for explicit dates that agree with the timetable", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(item => item.id === "alvsbyns-sportcenter");
  const html = `<main><div class="content-block__container">
    <h2>Öppettider Älvsbyns Sportcenter Simhall</h2>
    <p>Vecka 49-51</p>
    <p>Tisdag 1/1</p><p>Motionssim: 16:00-20:00 (1 bana)</p>
    <p>Torsdag 3/12</p><p>Motionssim: 10:00-12:00 (hel bassäng) &amp; 16:00-20:00 (3 banor)</p>
    <p>Fredag 4/12</p><p>Motionssim: 05:30-08:00 &amp; 10:00-12:00 (hel bassäng) &amp; 16:00-20:00 (1 bana)</p>
    <p>Lördag &amp; Söndag 5-6/12</p><p>Motionssim: 09:00-10:00 (hel bassäng) &amp; 10:00-16:00 (1 bana)</p>
    <p>Allmänbad: 10:00-16:00 (3 banor)</p>
    </div><p>Senast uppdaterad: 2026-12-01</p></main>`;
  const parse = today => parseRegistered(venue, html, undefined, today, today + "T12:00:00Z").sections[0];
  const section = parse("2026-12-03");
  assert.deepEqual(section.schedules[0].windows.map(({ date, start, end, publicLanes }) => [date, start, end, publicLanes]), [
    ["2026-12-03", 960, 1200, 3], ["2026-12-04", 960, 1200, 1],
    ["2026-12-05", 600, 960, 1], ["2026-12-06", 600, 960, 1],
  ]);
  assert.equal(section.schedules[0].length, 25);
  assert.equal(section.schedules[0].url, venue.hoursUrl);
  assert.equal(section.schedules[0].to, "2026-12-06");
  assert.deepEqual(parse("2026-12-07").schedules, []);
});

test("public outdoor seasons use only their own published calendar edition", async () => {
  const venues = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const parse = (id, html, day) => parseRegistered(venues.find(venue => venue.id === id), html, undefined,
    day, day + "T12:00Z").sections[0];
  const obbola = '<main><h2>Öppettider</h2><p>Vi öppnar för säsongen onsdag 10 juni. Varmt välkommen till oss!</p>' +
    '<p>Vi har öppet alla dagar klockan 11–17 fram till 16 augusti. Stängt midsommarhelgen, 19–21 juni.</p>' +
    '<h2>Badregler</h2><time>2026-08-17</time></main>';
  const skultuna = '<main><h3>Öppettider 2026</h3>' +
    '<p>Sommaren 2026 har vi öppet 13 juni - 14 augusti (midsommarafton är det stängt).</p>' +
    '<ul><li>Badet öppet alla dagar kl 11-17 från 13 juni till 5 juli (sista insläpp en timme innan).</li>' +
    '<li>Badet öppet alla dagar kl 10-18 från 6 juli till 14 augusti (sista insläpp en timme innan).</li>' +
    '<li>Caféet stänger en timme före badets stängning.</li></ul></main>';
  const drottninghog = '<main><h3>Säsongsöppning 1 maj 2026</h3><h4>Öppettider</h4>' +
    '<p><strong>1 maj - 14 juni</strong><br>måndag-fredag: 14:00-18:00<br>lördag-söndag: 10:00-18:00<br>' +
    '<strong>15 juni - 3 juli</strong><br>måndag-fredag: 12:00-18:00<br>lördag-söndag: 10:00-18:00<br>' +
    '<strong>Stängt:</strong><br>5 juni<br>19 juni (midsommarafton)<br>20 juni (midsommardagen)</p></main>';
  const obbolaSection = parse("obbolabadet", obbola, "2026-06-22");
  assert.deepEqual(hoursFor(obbolaSection, obbolaSection.hours[0], "2026-06-21"), []);
  assert.deepEqual(hoursFor(obbolaSection, obbolaSection.hours[0], "2026-06-22"), [{ start: 660, end: 1020 }]);
  assert.throws(() => parse("obbolabadet", obbola.replace("2026-08-17", "2027-01-15"), "2027-07-01"), /Obbolabadet outdoor season/);

  const skultunaSection = parse("skultunabadet", skultuna, "2026-06-21");
  const [swim, entry] = skultunaSection.hours;
  assert.deepEqual(hoursFor(skultunaSection, swim, "2026-06-19"), []);
  assert.deepEqual(hoursFor(skultunaSection, entry, "2026-06-19"), []);
  assert.deepEqual(hoursFor(skultunaSection, swim, "2026-07-05"), [{ start: 660, end: 1020 }]);
  assert.deepEqual(hoursFor(skultunaSection, entry, "2026-07-05"), [{ start: 660, end: 960 }]);
  assert.deepEqual(hoursFor(skultunaSection, swim, "2026-07-06"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(skultunaSection, entry, "2026-07-06"), [{ start: 600, end: 1020 }]);

  const drottninghogSection = parse("drottninghogsbadet", drottninghog, "2026-06-13");
  assert.deepEqual(hoursFor(drottninghogSection, drottninghogSection.hours[0], "2026-06-05"), []);
  assert.deepEqual(hoursFor(drottninghogSection, drottninghogSection.hours[0], "2026-06-12"), [{ start: 840, end: 1080 }]);
  assert.deepEqual(hoursFor(drottninghogSection, drottninghogSection.hours[0], "2026-06-13"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(drottninghogSection, drottninghogSection.hours[0], "2026-06-15"), [{ start: 720, end: 1080 }]);

  for (const [id, html, closedFrom] of [["obbolabadet", obbola, "2026-08-17"],
    ["skultunabadet", skultuna, "2026-08-15"], ["drottninghogsbadet", drottninghog, "2026-07-04"]]) {
    const current = parse(id, html, "2026-12-03");
    assert.equal(current.closure.from, closedFrom);
    assert.equal(current.closure.to, "2026-12-31");
    const unpublished = parse(id, html, "2027-07-01");
    assert.deepEqual(unpublished.hours, []);
    assert.deepEqual(unpublished.exceptions, []);
    assert.equal(unpublished.closure, undefined);
    assert.equal(unpublished.sources.hours.checkedAt, "");
  }
});

test("Stödehuset scopes summer hours and indoor amenities to their respective pools", async () => {
  const registered = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const indoor = registered.find(venue => venue.id === "stodehuset");
  const outdoor = registered.find(venue => venue.id === "stodehuset-utebad");
  const summer = '<h3>Öppettider sommar 2026</h3><h3>13 juni–23 augusti</h3>' +
    '<p>Måndag–fredag</p><ul><li>Bad: klockan 10.00–17.00</li><li>Gym: klockan 08.00–17.00</li>' +
    '<li>Motionssimning: måndag, onsdag, fredag klockan: 09.00–10.0</li></ul>' +
    '<p>Lördag–söndag</p><ul><li>Bad: klockan 10.00-16.00</li><li>Gym: klockan 10.00–16.00</li>' +
    '<li>Motionssimning: söndag klockan 09.00-10.00</li></ul><p>Midsommarafton och midsommardagen: Stängt.</p>' +
    '<h3>Hydrohex vattenträning</h3><p>Måndag–fredag klockan 09.00 Beat måttlig</p>';
  const html = '<main><p>Utomhus finns en simbassäng</p>' + summer +
    '<h3>Sommarsimskola 2026</h3><h4>15 juni–26 juni</h4><p>Grupp 1 klockan 8.20–9.00</p>' +
    '<h2>Tillgänglighet och trivselregler</h2><ul><li>Tillgänglighetsanpassade toaletter</li>' +
    '<li>Dörröppnare till samtliga dörrar i omklädningsrum och simhall</li></ul></main>';
  const parse = (venue, page, date) => parseRegistered(venue, page, page, date, date + "T12:00Z").sections[0];
  const section = parse(outdoor, html, "2026-07-01");
  const [swim, lap] = section.hours;
  assert.equal(section.amenities.accessible, undefined);
  assert.equal(section.address, "Stödevägen 4, 860 13 Stöde");
  assert.equal(section.address, indoor.address);
  assert.deepEqual(hoursFor(section, swim, "2026-08-22"), [{ start: 600, end: 960 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-06-19"), []);
  assert.deepEqual(hoursFor(section, lap, "2026-06-19"), []);
  assert.deepEqual(hoursFor(section, lap, "2026-07-01"), [{ start: 540, end: 600 }]);
  assert.deepEqual(hoursFor(section, lap, "2026-08-22"), []);
  assert.equal(hoursFor(section, swim, "2027-07-01"), null);
  const nextSummer = parse(outdoor, html.replace("Öppettider sommar 2026", "Öppettider sommar 2027"), "2027-07-01");
  assert.deepEqual(hoursFor(nextSummer, nextSummer.hours[0], "2027-07-01"), [{ start: 600, end: 1020 }]);
  assert.throws(() => parse(indoor, html, "2026-07-01"), /Missing Sundsvall regular season dates/);
  for (const [page, date] of [[html, "2026-12-03"], [html, "2027-07-01"], [html.replace(summer, ""), "2026-07-01"]]) {
    const unpublished = parse(outdoor, page, date);
    assert.deepEqual(unpublished.hours, []);
    assert.equal(unpublished.sources.hours.checkedAt, "");
  }
});

test("catalogue includes both operators, verified entrances, schedules and the renovation alternative", () => {
  assert.equal(fixture.version, 1);
  assert.ok(fixture.facilities.filter(entry => entry.operator === "Stockholms stad").length >= 19);
  assert.ok(fixture.facilities.filter(entry => entry.operator === "Medley").length >= 15);
  const eriks = facility("eriksdalsbadet");
  assert.equal(eriks.sections.length, 2);
  assert.notDeepEqual(eriks.sections[0].location, eriks.sections[1].location);
  assert.equal(eriks.sections[0].amenities.hotTub.count, 3);
  assert.deepEqual(facilityAmenity(eriks, "sauna"), { available: true });
  assert.deepEqual(facilityAmenity(eriks, "hotTub"), { available: true, count: 3 });
  assert.equal(facility("vallingby-simhall").alternative, "nalstabadet");
  assert.notDeepEqual(eriks.sections[0].location, facility("nalstabadet").sections[0].location);
  assert.equal(facility("medley-myrsjo-badhus").upcoming, true);
  assert.equal(facility("medley-nackenbadet").sections[0].pools.find(pool => pool.length === 25).lanes, 6);
  assert.match(directions("google", eriks.sections[1].location), /dir_action=navigate/u);
  assert.match(directions("apple", eriks.sections[0].location), /^https:\/\/maps.apple.com\/directions/u);
});

test("directions group repeated visitor addresses and preserve distinct destinations", () => {
  const [shared] = directionDestinations(facility("medley-hjortensbergsbadet").sections);
  assert.equal(shared.address, "Stockholmsvägen 36");
  assert.equal(shared.sections.length, 2);
  assert.deepEqual(shared.location, shared.sections[0].location);
  const [a, b] = [shared.location, [58.77, 17.03]];
  const grouped = directionDestinations([{ address: " A   1 ", location: a }, { address: "a 1", location: b },
    { location: b }, { address: "B 2", location: a }, {}, { location: [59, 18] }, { location: [59, 18] }]);
  assert.deepEqual(grouped.map(item => item.sections.length), [3, 1, 2]);
  assert.equal(grouped[0].location, undefined);
  assert.equal(grouped[1].location, undefined);
  assert.deepEqual(grouped[2].location, [59, 18]);
});

test("registered and published visit links have nonempty titles", async () => {
  const registered = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  const sections = [...registered, ...fixture.facilities.flatMap(entry => entry.sections)];
  for (const section of sections) for (const link of section.visit?.links ?? []) {
    assert.ok(typeof link.title === "string" && link.title.trim(), section.id + " has an untitled visit link");
  }
});

test("a missing Färila holiday source preserves the fresh closure from the main page", () => {
  const venue = { id: "farila-sim-och-sporthall", name: "Färila sim- och sporthall", operator: "Ljusdals kommun", municipalityCode: "2161",
    url: "https://example.com/farila", exceptionsUrl: "https://example.com/farila/jullov", format: "farilaSwim",
    groups: [{ label: "Entré", kind: "entry" }, { label: "Motionssim", kind: "swim", poolKind: "lap" }] };
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const page = days => '<main><div class="sv-text-portlet"><h2>Öppettider bad och motionssim</h2></div>' +
    '<div class="sv-text-portlet">' + days.map(day => "<p>" + day + " 09:00–17:00</p>").join("") + "</div></main>";
  const date = "2026-12-03";
  const otherDate = "2026-12-18";
  const checkedAt = "2026-12-02T20:50:00Z";
  const now = new Date("2026-12-02T21:40:00Z");
  const prior = parseRegistered(venue, page(rows), undefined, "2026-12-02", checkedAt).sections[0];
  prior.sources.status = { url: venue.exceptionsUrl, checkedAt };
  prior.exceptions = [
    { from: date, to: date, kind: "swim", label: "Motionssim", cap: 960 },
    { from: otherDate, to: otherDate, kind: "swim", label: "Motionssim", intervals: [{ start: 660, end: 720 }] },
  ];
  prior.notices = [{ url: venue.exceptionsUrl, text: "Jullovstider" }, { url: venue.url, text: "Tidigare driftmeddelande" }];
  const html = page(rows.map(day => day === "Torsdag" ? day + " 3/12 stängt" : day));
  const parsed = parseRegistered(venue, html, undefined, "2026-12-02", now.toISOString(), undefined, prior);
  const section = parsed.sections[0];
  assert.equal(section.sources.status.checkedAt, checkedAt);
  assert.deepEqual(section.exceptions.filter(override => override.from === date).map(override => override.intervals), [[], []]);
  assert.deepEqual(section.exceptions.find(override => override.from === otherDate), prior.exceptions[1]);
  assert.deepEqual(section.notices, [prior.notices[0]]);
  assert.equal(availability(parsed, now, true, [section], { date, minute: 600 }).kind, "opens");
});

test("all 16 locales cover every UI key and preserve replacement fields", () => {
  assert.equal(Object.keys(languages).length, 16);
  assert.equal(resolveLanguage("auto", ["pt-PT"]), "pt-PT");
  assert.equal(resolveLanguage("auto", ["zh-Hans-HK", "sv-SE"]), "sv");
  assert.equal(translate("sv", "facilityAmenities"), "Anläggningens utbud");
  assert.equal(translate("sv", "plannedEntry"), "Planerad inpassering");
  for (const locale of Object.keys(languages).filter(locale => locale !== "en")) {
    for (const key of ["facilityAmenities", "noPoolListing", "editFilters", "trySwimTime", "widenSearchRadius",
      "reviewUnconfirmedHours", "officialHours", "swimPlan", "timeToSwim", "swimmingSession", "swimPlanUnavailable",
      "chooseMarket", "changeMarket", "useLocation", "findingLocation", "marketLocationUnavailable", "marketSuggestionFailed",
      "suggestedMarket", "marketSuggested", "pilotCatalogue", "pilotReportsUnavailable", "browseRegions", "allRegions",
      "searchRegions", "noPoolsInRegion", "coverageReviewed", "coverageNoEligiblePool", "coverageInReview", "coverageUnreviewed",
      "coverageSources", "ratePool", "rateStars", "ratingSummary", "ratingNone", "ratingRemove",
      "ratingSaved", "ratingRemoved", "ratingFailed", "ratingsUnavailable"]) {
      assert.notEqual(translate(locale, key), english[key], `${locale}: ${key}`);
    }
  }
  for (const locale of Object.keys(languages)) for (const [key, value] of Object.entries(english)) {
    const translated = translate(locale, key);
    assert.ok(translated, `${locale}: ${key}`);
    const keys = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
    assert.deepEqual(keys(translated), keys(value), `${locale}: ${key}`);
  }
});

test("the seven tour steps and replay action are localized in every app language", () => {
  const englishTour = tourCopy("en");
  for (const locale of Object.keys(languages)) {
    const copy = tourCopy(locale);
    assert.deepEqual(Object.keys(copy.steps), Object.keys(englishTour.steps));
    for (const key of ["welcome", "invitation", "hint", "start", "skip", "back", "next", "exit", "finish", "replay", "demo"]) {
      assert.ok(copy[key]?.trim(), locale + " " + key);
    }
    if (locale !== "en") assert.notEqual(copy.welcome, englishTour.welcome);
    assert.doesNotMatch(copy.progress(4, 7), /[{}]/u);
    assert.ok(copy.move("Arena Skövde").includes("Arena Skövde"));
    for (const { title, body } of Object.values(copy.steps)) {
      assert.ok(title.trim() && body.trim(), locale);
      assert.doesNotMatch(body, /[{}]/u, locale);
    }
    for (const key of ["hours", "pools", "classes", "photos", "map"]) {
      assert.ok(copy.steps.details.body.includes(translate(locale, key)), locale + " " + key);
    }
  }
});

test("installation help follows the browser and device and preferences cover all supported languages", async () => {
  const iosSafari = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1";
  const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/145.0.0.0 Safari/537.36";
  const ipadSafari = iosSafari.replace(/iPhone[^)]*/, "Macintosh; Intel Mac OS X 10_15_7");
  assert.equal(installGuidance({ userAgent: iosSafari, platform: "iPhone", maxTouchPoints: 5 }), "ios");
  assert.equal(installGuidance({ userAgent: iosSafari.replace("Version/", "CriOS/"), platform: "iPhone", maxTouchPoints: 5 }), "installIOSChrome");
  assert.equal(installGuidance({ userAgent: ipadSafari, platform: "MacIntel", maxTouchPoints: 5 }), "ios");
  assert.equal(installGuidance({ userAgent: chrome, platform: "Win32", maxTouchPoints: 0 }), "installDesktop");
  assert.equal(installGuidance({ userAgent: chrome, platform: "Win32", maxTouchPoints: 0 }, true), "installDesktopPrompt");
  assert.equal(installGuidance({ userAgent: chrome + " Edg/145.0", platform: "Win32", maxTouchPoints: 0 }), "installEdge");
  assert.equal(installGuidance({ userAgent: chrome.replace("Windows NT 10.0; Win64; x64", "Linux; Android 15"), platform: "Linux", maxTouchPoints: 5 }), "android");
  assert.equal(formatLengths([25, 50], "en", "metric"), "25/50 m");
  assert.equal(formatLengths([25, 50], "en", "imperial"), "82/164 ft");
  const flagPaths = Object.keys(languages).map(language => new URL(`../public/flags/${languageFlags[language]}.svg`, import.meta.url));
  for (const flag of await Promise.all(flagPaths.map(path => readFile(path, "utf8")))) assert.match(flag, /<svg[\s>]/u);
  for (const language of Object.keys(languages)) {
    const install = translate(language, "install");
    assert.ok(translate(language, "installDesktopPrompt", { install }).includes(install), language);
  }
  for (const language of Object.keys(languages).filter(language => language !== "en")) {
    for (const key of ["availability", "installDesktop", "installDesktopPrompt", "installIOSOther", "installAndroidOther", "installFailed", "distanceUnits"]) {
      assert.notEqual(translate(language, key), english[key], `${language}: ${key}`);
    }
  }
});

test("English source copy preserves access rules and leaves new notices available as originally published", () => {
  assert.equal(englishForSource("bara öppet för personer med funktionsnedsättning"), "Open only to people with disabilities");
  assert.match(englishForSource("Barn under 12 år måste, oavsett simkunnighet, alltid ha sällskap av ombytt, simkunnig och betalande vuxen. Läs igenom våra säkerhetsregler före ditt besök här hos oss."),
    /paying adult who can swim and is wearing swimwear/u);
  assert.equal(englishForSource("Priser"), "Prices");
  assert.equal(englishForSource("Boka via BokaMera"), "Book through BokaMera");
  assert.equal(englishForSource("Leklandskapet Inkariket"), "Inkariket play area");
  assert.equal(englishForSource("Motionssim (18+)"), "Lap swimming (18+)");
  assert.equal(englishForSource("Motionssim (16+)"), undefined);
  assert.equal(englishForSource("Frisim"), "Open swim");
  assert.equal(englishForSource("En inomhusbarnpool med en rutschkana, fontäner och människor som leker i vattnet."),
    "A children’s indoor pool with a slide, fountains and people playing in the water.");
  assert.equal(englishForSource("Opåverkad bassäng öppnar först när felet har avhjälpts."), undefined);
});

test("source translation distinguishes descriptive copy from operator access rules", () => {
  const rows = new Map(sourceTexts(fixture));
  assert.equal(rows.get("bara öppet för personer med funktionsnedsättning"), true);
  assert.equal(rows.get("En inomhusbarnpool med en rutschkana, fontäner och människor som leker i vattnet."), false);
  const hours = englishForSource("bara motionssim till lugn musik 20.00–21.00");
  assert.equal(reviewedSource(hours, "de"), "Nur Bahnschwimmen mit ruhiger Musik 20:00–21:00");
  for (const language of Object.keys(languages).filter(language => language !== "sv" && language !== "en")) {
    assert.match(reviewedSource(hours, language), /20:00–21:00/u);
  }
});

test("visit notices separate today's swimming disruptions from music and future repairs", () => {
  const [section] = facility("farsta-simhall").sections;
  const repair = section.notices.find(notice => notice.from === "2027-01-11");
  const music = section.notices.find(notice => /musik/u.test(notice.text));
  assert.equal(visitDisruption(section, repair, "2026-12-02"), false);
  assert.equal(visitDisruption(section, repair, "2027-01-12"), true);
  assert.equal(visitDisruption(section, music, "2026-12-02"), false);
});

test("distance uses compact local units and pool lengths keep their own scale", () => {
  assert.equal(formatLengths([12.5], "sv", "metric"), "12,5 m");
  assert.equal(formatDistance(0.35, "en", "metric"), "350 m");
  assert.equal(formatDistance(2.13, "en", "metric"), "2.13 km");
  assert.equal(formatDistance(14.376, "sv", "metric"), "1,44 mil");
  assert.equal(formatDistance(14.376, "en", "metric"), "14.38 km");
  assert.equal(formatDistance(0.01, "en", "imperial"), "11 yd");
  assert.equal(formatDistance(2.13, "en", "imperial"), "1.32 mi");
  assert.equal(formatLengths([25, 50], "en", "metric"), "25/50 m");
  assert.equal(formatLengths([25, 50], "en", "imperial"), "82/164 ft");
});

test("city classes finish today's pages, exclude cancellations and join official site names", async () => {
  const date = "2026-12-02";
  const checkedAt = "2026-12-02T09:00:00Z";
  const row = { Place: "Forsgrenska badet", Name: "Vattengympa", StartTime: date + " 13:15:00", EndTime: date + " 14:00:00", CancelReason: null };
  const facility = { id: "forsgrenska-badet", name: "Forsgrénska badet", operator: "Stockholms stad" };
  const fetchTimetable = async (url, format, request) => {
    assert.equal(format, "json");
    assert.equal(request.method, "POST");
    if (url.endsWith("/base/filters")) return { activeFilters: [{ filterId: 0, filters: [{ text: row.Place }] }] };
    const { pageNumber } = JSON.parse(request.body);
    if (pageNumber === 0) return { Count: 4, DayActivities: [{ DateValue: date, Activities: [row, { ...row, Name: "Yoga", CancelReason: "Inställt" }] }] };
    assert.equal(pageNumber, 1);
    return { Count: 4, DayActivities: [
      { DateValue: date, Activities: [row] }, { DateValue: "2026-12-03", Activities: [{ ...row, Name: "Monday class" }] },
    ] };
  };
  const results = await importCityClasses(fetchTimetable, [facility], date, checkedAt);
  assert.deepEqual(results.get(facility.id).sessions, [{ name: "Vattengympa", start: 795, end: 840 }]);
  assert.equal(results.get(facility.id).source.checkedAt, checkedAt);
});

test("city classes during maintenance retain only same-day checks and never follow a redirected POST", async () => {
  const date = "2026-12-03";
  const sameDay = { date, source: { checkedAt: "2026-12-03T05:30:00Z" }, sessions: [] };
  const stale = { ...sameDay, date: "2026-12-02" };
  const venues = ["same-day", "yesterday", "unknown"].map(id => ({ id, operator: "Stockholms stad", sections: [] }));
  const previous = [{ ...venues[0], classes: sameDay }, { ...venues[1], classes: stale }];
  for (const [location, expectMaintenance] of [
    ["/Aktivitetsbokningen/base/EService-Closed", true],
    ["/Aktivitetsbokningen/EService-Closed", true], ["/login", false],
    ["https://example.org/Aktivitetsbokningen/EService-Closed", false],
  ]) {
    let calls = 0;
    const fetchTimetable = (url, _format, init) => fetchSourceResponse(url, init, async () => {
      calls++;
      return new Response(null, { status: 302, headers: { location } });
    });
    const request = importCityClasses(fetchTimetable, venues, date, "2026-12-03T06:00:00Z");
    if (expectMaintenance) {
      assert.equal(await request, undefined);
      venues[1].classes = stale;
      applyClassTimetables(venues, previous, date, undefined, new Map());
      assert.equal(venues[0].classes, sameDay);
      assert.equal(venues[1].classes, undefined);
      assert.equal(venues[2].classes, undefined);
    } else await assert.rejects(request, /Unexpected redirect/u);
    assert.equal(calls, 1);
  }
});

test("the city's group-training location confirms the indoor offer without remaining sessions", async () => {
  const date = "2026-12-03";
  const checkedAt = "2026-12-03T18:08:00Z";
  const venue = (id, name, environment = "indoor") => ({ id, name, operator: "Stockholms stad",
    sections: [{ environment, booking: [], amenities: { classes: { available: null } } }] });
  const facilities = [venue("beckomberga-simhall", "Beckomberga simhall"),
    venue("vallingby-simhall", "Vällingby simhall"), venue("nalstabadet", "Nälstabadet", "outdoor")];
  const timetables = await importCityClasses(async url => url.endsWith("/base/filters")
    ? { activeFilters: [{ filterId: 0, filters: [{ text: "Beckomberga simhall" }, { text: "Nälstabadet" }] }] }
    : { Count: 0, DayActivities: [] }, facilities, date, checkedAt);
  applyClassTimetables(facilities, [], date, timetables, new Map());
  assert.deepEqual(facilities[0].classes.sessions, []);
  assert.deepEqual(facilities.map(facility => facility.sections[0].amenities.classes), [
    { available: true, source: { url: "https://etjanster.stockholm.se/Aktivitetsbokningen/exercise", checkedAt } },
    { available: null }, { available: null },
  ]);
});

test("Medley classes retry an intermittent timetable timeout on a fresh page", async t => {
  const { chromium } = await import("playwright");
  const url = "https://www.medley.se/rasslabadet/boka-pass/";
  const date = "2026-12-04";
  const checkedAt = "2026-12-04T14:00:00Z";
  const venue = { id: "medley-rasslabadet", sections: [{ booking: [{ url }] }] };
  let pages = 0, closed = 0;
  t.mock.method(chromium, "launch", async () => ({
    close: async () => {},
    async newPage() {
      const attempt = ++pages;
      return {
        goto: async address => ({ ok: () => true, url: () => address }),
        async waitForResponse(predicate) {
          if (attempt === 1) throw Object.assign(new Error("Timetable response timed out"), { name: "TimeoutError" });
          const response = {
            url: () => `https://api-brp.medley.se/Products/ExtendedGroupActivities?businessUnitIds=91&periodStart=${date}T00%3A00`,
            ok: () => true, json: async () => [],
          };
          assert.equal(predicate(response), true);
          return response;
        },
        close: async () => { closed++; },
      };
    },
  }));
  const result = await importMedleyClasses(async () => [{ slug: "rasslabadet", brp_key: 91 }],
    async (_url, read) => read(), [venue], date, checkedAt);
  assert.equal(pages, 2);
  assert.equal(closed, 2);
  assert.deepEqual(result.get(venue.id), { source: { url, checkedAt }, date, sessions: [] });
});

test("Medley classes use Stockholm time across the clock change and reject wrong facility data", () => {
  const date = "2026-03-29";
  const available = { name: "Vattengympa", businessUnit: { id: 1 }, cancelled: false,
    duration: { start: date + "T00:50:00Z", end: date + "T01:20:00Z" } };
  const body = [[{ groupActivities: [available, { ...available, name: "Yoga", cancelled: true }] }]];
  assert.deepEqual(medleyClassSessions(body, "1", date), [{ name: "Vattengympa", start: 110, end: 200 }]);
  assert.throws(() => medleyClassSessions(body, "2", date), /Unexpected Medley timetable facility/u);
  assert.throws(() => medleyClassSessions(body, "1", "2026-03-30"), /Unrecognized class title or Stockholm time/u);
});

test("older catalogues keep named holiday closures without breaking availability", () => {
  const { sections: [section] } = openTestVenue(new Date("2026-12-24T12:00:00Z"));
  section.holidays = ["julafton", null, { kind: "closed" }, { name: "juldagen", kind: "cap", end: 720 }];
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-25"), [{ start: 360, end: 720 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-26"), [{ start: 360, end: 1020 }]);
  assert.equal(upcomingHolidays(section.holidays, "2026-12-24")[0].date, "2026-12-24");
});

test("Göteborg amenities retain dedicated sources and honor a hot tub closure", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const arena = venues.find(venue => venue.id === "angered-arena");
  const saunaUrl = arena.amenitiesPages.find(page => page.keys.includes("sauna")).url;
  const relaxUrl = arena.amenitiesPage.url;
  const detailsUrl = arena.supplementalPoolsUrl;
  const today = "2026-12-04";
  const checkedAt = today + "T06:00:00Z";
  const entries = Array.from({ length: 7 }, (_, index) => ({
    date: `2026-12-${String(4 + index).padStart(2, "0")}`,
    entries: [{ type: "function", visit: { open: true, times: [{ start: "09:00", end: "17:00" }] } }],
  }));
  const pages = new Map([
    [saunaUrl, '<main><p class="c-text--intro">Angered Arena har tio omklädningsrum och fem bastur.</p></main>'],
    [detailsUrl, "<title>Bassänger - Angered Arena - Göteborgs Stad</title><main>"
      + "<h2>Hoppbassäng</h2><p>Här finns en hoppbassäng med hopptorn.</p><p>Temperatur: 27 grader</p>"
      + "<h2>Relaxavdelningen</h2><p>Här finns en bubbelpool som är 38 grader.</p></main>"],
  ]);
  const relax = "<main><p>Det är 18-årsgräns för besökare i relaxen. Detta gäller under både tider som relaxen är öppen för allmänheten och om du abonnerat relaxen.</p>"
    + "<p>I relaxen finns en bubbelpool som håller 38 grader.</p>";
  const refresh = (at, previous) => importRegistered(async (url, format) => {
    if (format === "json" && new URL(url).hostname === "microservices.goteborg.se") return { entries };
    return pages.get(url);
  }, (label, read) => label === arena.name || pages.has(label) ? read() : undefined, previous, at, today);
  const state = facilities => facilities.find(facility => facility.id === arena.id).sections[0];
  const sourced = (available, url, at = checkedAt) => ({ available, source: { url, checkedAt: at } });

  pages.set(relaxUrl, relax + "</main>");
  const initial = await refresh(checkedAt);
  assert.deepEqual(state(initial).amenities.sauna, { ...sourced(true, saunaUrl), count: 5 });
  assert.deepEqual(state(initial).amenities.hotTub, sourced(true, relaxUrl));
  assert.deepEqual(state(initial).amenities.divingTower, sourced(true, detailsUrl));

  pages.set(relaxUrl, relax + "<p>Bubbelpoolen är avstängd tills vidare.</p></main>");
  const nextCheck = today + "T06:30:00Z";
  const closed = await refresh(nextCheck, { facilities: initial });
  assert.deepEqual(state(closed).amenities.hotTub, sourced(false, relaxUrl, nextCheck));
  assert.deepEqual(state(closed).amenities.relaxArea, sourced(true, relaxUrl, nextCheck));

  pages.delete(detailsUrl);
  const lastCheck = today + "T07:00:00Z";
  const legacy = structuredClone(initial);
  state(legacy).visit = { notes: [], links: [{ title: "Besöksinformation", url: arena.url }] };
  const fallback = state(await refresh(lastCheck, { facilities: legacy }));
  assert.deepEqual(fallback.amenities.hotTub, sourced(false, relaxUrl, lastCheck));
  assert.deepEqual(fallback.amenities.divingTower, sourced(true, detailsUrl));
  assert.deepEqual(fallback.visit, {
    notes: arena.visit.notes,
    links: [...state(legacy).visit.links, ...arena.visit.links],
  });
});
