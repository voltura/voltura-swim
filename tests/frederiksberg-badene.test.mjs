import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { frederiksbergHoursUrl, frederiksbergHolidayUrl, frederiksbergVenue } from "../scripts/frederiksberg-badene-hours.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";

const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
const dates = "/om-os/nyheder/julens-aabningstider-2026";
const table = (label, a, b) => `<h3>${label}</h3><table>${row("Mandag-fredag", a)}${row("Weekend og helligdage", b)}</table>`;
const venue = (name, family, lap, familyTimes, spa) => `<div class="js-accordion"><h2>${name} Svømmehal</h2>
${table("25 meter-bassin", ...lap)}${table(family, ...familyTimes)}${table("Kurbad", ...spa)}
<p>Adgang kun med særlig billet. Vi anbefaler, at du på forhånd køber en tid, hvis du ønsker at benytte ${name} Kurbad. Til de sene kurbadstider skal billetten bookes online. Læs mere om online booking her</p></div>`;
const normal = `<main><h2>Åbningstider jul/nytår 2026</h2><p><a href="${dates}">Se julens åbningstider her</a></p>
${venue("Frederiksberg", "Familiehallen", ["kl. 6.15-20.30 - seneste indgang kl. 19.45", "kl. 8.00-18.00 - seneste indgang kl. 17.15"], ["15.00-17.00", "9.00-16.00"], ["kl. 9.00-22.05", "kl. 9.00-22.05"])}
${venue("Flintholm", "Familieområde", ["kl. 6.15-21.00", "kl. 8.00-18.00"], ["kl. 8.00-19.00", "kl. 8.30-17.30"], ["kl. 13.00-20.50", "kl. 9.00-20.50"])}</main>`;
const items = lines => "<ul>" + lines.map(line => "<li>" + line + "</li>").join("") + "</ul>";
const programme = (date, ...lines) => "<h4>" + date + "</h4>" + (lines.length ? items(lines) : "");
const holiday = `<main><h1>Julens åbningstider</h1>
${items(["I Familieområdet i Flintholm Svømmehal er der 1-timesbegrænsning alle åbningsdage i skolernes juleferie og mulighed for at booke plads i bookingsystemet (21. december-4. januar, begge inkl.)"])}
<h3>Frederiksberg Svømmehal</h3>
${programme("24. december:", "25 meter-hal: 9-14", "Familiehal: 10-14", "Kurbad: 10-13.50", "Omklædninger 8.45-14.20", "Seneste indgang kl. 13.15")}
${programme("25.-26. december: lukket")}
${programme("27. december:", "25 meter-hal: 8-18", "Familiehal: 9-16", "Kurbad: 9-22.05", "Almindelig omklædning 7.45-18.25", "Luksusomklædning 8.30-18.25 (herefter kun åben for kurbadsgæster)", "Seneste indgang for gæster til 25 meter-hal/Familiehal kl. 17.15")}
${programme("28.-30. december:", "25 meter-hal: 6.15-20.30", "Familiehal: 9-16", "Kurbad: 9-22.05", "Almindelig omklædning: 6.15-20.55", "Luksusomklædning: 8.30-20.55 (herefter kun åben for kurbadsgæster)", "Seneste indgang for gæster til 25 meter-hal/Familiehal kl. 19.45")}
${programme("31. december:", "Svømmehal og almindelig omklædning lukket", "Kurbad: 10-13.50", "Luksusomklædning: 9.30-14.20")}
${programme("1. januar: lukket")}<h3>Flintholm Svømmehal</h3>
${programme("24.-26. december: lukket")}
${programme("27.-30. december:", "25 meter-bassin: 8-18", "Familieområde: 8.30-17.30 (28/12 dog kun til 16.30)", "Omklædning: 7.45-21.30", "Kurbad: 9-20.50")}
${programme("31. december: lukket")}${programme("1. januar: lukket")}<h2>Virker din billet i juleferien?</h2>
${items(["Begge typer onlinebilletter med 40 % rabat: Kan ikke benyttes", "Onlinebillet ”25 meter (15 %)”: Kan godt bruges i Flintholm Svømmehal. Kan ikke bruges i Frederiksberg Svømmehal", "Gamle klippekort fra før 1. oktober 2025, som gælder mandag-fredag før kl. 15: Kan ikke benyttes"])}
</main>`;
const now = new Date("2026-12-10T23:10:00Z");
const seed = async () => {
  const c = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  c.facilities = c.facilities.filter(f => frederiksbergVenue(f));
  assert.equal(c.facilities.length, 2);
  return c;
};
const divingUrl = "https://frederiksbergbadene.frederiksberg.dk/frederiksberg-svoemmehal/faciliteter/vipper";
const divingHtml = "<title>Vipper</title><h1>Vipper</h1><p>I 25 meter-hallen er der en 1 meter-vippe, en 3 meter-vippe og en 5 meter-platform.</p>";
const cafeUrl = "https://frederiksbergbadene.frederiksberg.dk/flintholm-svoemmehal/cafeer";
const cafeHtml = "<title>Caféer</title><h1>Caféer</h1><p>Flintholm Svømmehal har tre caféer med et bredt udvalg af sund mad</p>";
const babyUrl = "https://frederiksbergbadene.frederiksberg.dk/baby-og-holdsvoemning";
const babyHtml = "<title>Baby- og holdsvømning</title><h1>Baby- og holdsvømning</h1>";
const feed = body => new Response(body, { headers: { "content-type": "text/html" } });
const get = (snapshot, name) => snapshot.facilities.find(f => f.id === "dk-" + name + "-svoemmehal");
const run = (snapshot, changes = {}) => refreshNordicCatalogue(snapshot, { now, report() {},
  fetchImpl: async url => feed(url === frederiksbergHoursUrl ? normal : holiday), ...changes });
const window = (s, i, day) => hoursFor(s, s.hours[i], day);

test("Frederiksberg Badene update all four exact sections with two shared hours requests and separate baby-swim, café and diving requests and preserve ticket scope", async () => {
  const fetched = [];
  const updated = await run(await seed(), { fetchImpl: async url => {
    fetched.push(url);
    if (url === divingUrl) return feed(divingHtml);
    if (url === cafeUrl) return feed(cafeHtml);
    if (url === babyUrl) return feed(babyHtml);
    return feed(url === frederiksbergHoursUrl ? normal : holiday);
  } });
  assert.deepEqual(fetched, [babyUrl, cafeUrl, frederiksbergHoursUrl, frederiksbergHolidayUrl, divingUrl]);
  const [pool, spa] = get(updated, "frederiksberg").sections;
  const [flin, flinSpa] = get(updated, "flintholm").sections;
  assert.equal(pool.amenities.divingTower.source.url, divingUrl);
  assert.equal(spa.amenities.divingTower?.available ?? null, null);
  for (const section of [pool, spa, flin, flinSpa]) {
    assert.equal(section.sources.hours.checkedAt, now.toISOString());
    assert.equal(section.sources.hoursSupplement.url, frederiksbergHolidayUrl);
  }
  assert.deepEqual(window(pool, 0, "2026-12-24"), [{ start: 540, end: 840 }]);
  assert.deepEqual(window(pool, 1, "2026-12-24"), [{ start: 540, end: 795 }]);
  assert.deepEqual(window(pool, 1, "2026-12-27"), [{ start: 480, end: 1035 }]);
  assert.deepEqual(window(pool, 1, "2026-12-29"), [{ start: 375, end: 1185 }]);
  assert.deepEqual(pool.hours.map(h => h.kind), ["swim", "entry"]);
  assert.equal(pool.hours[0].poolName, "Motionsbassin");
  assert.equal(pool.hours[0].poolLength, 25);
  assert.match(pool.hours[0].notes.join(" "), /24\. december 10:00–14:00/u);
  assert.deepEqual(window(pool, 0, "2026-12-31"), []);
  assert.equal(window(spa, 0, "2026-12-31"), null);
  assert.deepEqual(spa.exceptions.find(d => d.from === "2026-12-31").intervals.map(({ start, end }) => [start, end]), [[600, 830]]);
  assert.equal(availability(get(updated, "frederiksberg"), now, true, [spa], { date: "2026-12-31", minute: 660 }).kind, "unconfirmed");
  assert.deepEqual(plannedSwimWindows(spa, spa.hours[0], now, { date: "2026-12-31", minute: 660, duration: 30 }), []);
  assert.deepEqual(window(spa, 0, "2027-01-01"), []);
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) assert.deepEqual(window(flin, 0, day), []);
  assert.deepEqual(window(flin, 0, "2026-12-28"), [{ start: 480, end: 1080 }]);
  assert.equal(flin.amenities.cafe.available, true);
  assert.equal(flin.amenities.cafe.source.url, cafeUrl);
  assert.equal(flin.hours[0].poolName, "25 m bassin");
  assert.equal(flin.hours[0].poolLength, 25);
  assert.equal(flin.hours.length, 1);
  assert.match(flin.hours[0].notes.join(" "), /28\. december 08:30–16:30/u);
  assert.equal(flin.hours.some(group => group.kind === "entry"), false);
  assert.equal(window(flinSpa, 0, "2026-12-28"), null);
  assert.match(flin.hours[0].notes.join(" "), /21\. december-4\. januar/u);
  assert.match(flin.hours[0].notes.join(" "), /15 %-onlinebillet til 25 m gælder kun i Flintholm/u);
});

test("Frederiksberg Badene keeps last-good data after required page failure and isolates changed venue scope", async () => {
  const before = await run(await seed());
  const later = new Date("2026-12-11T00:00:00Z");
  const failed = await run(before, { now: later, fetchImpl: async url =>
    url === frederiksbergHolidayUrl ? new Response("Not found", { status: 404 }) : feed(normal) });
  assert.deepEqual(failed, before);
  const changed = await run(before, { now: later, fetchImpl: async url => url === frederiksbergHoursUrl ?
    feed(normal) : feed(holiday.replace("28/12 dog kun til 16.30", "28/12 dog kun til 15.30")) });
  assert.deepEqual(get(changed, "flintholm"), get(before, "flintholm"));
  assert.equal(get(changed, "frederiksberg").sections[1].sources.hours.checkedAt, later.toISOString());
  assert.deepEqual(await run(before, { now: later, fetchImpl: async url => url === frederiksbergHoursUrl ?
    feed(normal.replace(dates, dates + "-draft")) : feed(holiday) }), before);
  const fetches = [];
  assert.deepEqual(await run(before, { now: new Date("2027-01-17T23:00:00Z"), fetchImpl: async url => {
    fetches.push(url);
    return new Response("Not found", { status: 404 });
  } }), before);
  // An independently scheduled admission page may move to this slot when
  // the global reviewed-price list changes; the expired hours routes must
  // still never start. Permit only that exact independent source in addition
  // to the three original filter pages.
  const admissionUrl = "https://frederiksbergbadene.frederiksberg.dk/priser";
  assert.deepEqual(fetches.filter(url => url !== admissionUrl), [babyUrl, cafeUrl, divingUrl]);
  assert.ok(fetches.filter(url => url === admissionUrl).length <= 1);
});

test("Frederiksberg's updated changing-room labels renew the exact unchanged Christmas programme", async () => {
  const current = new Date("2026-12-31T05:55:00Z");
  const revised = holiday
    .replace("<li>Omklædninger 8.45-14.20</li>", "<li>Almindelig omklædning: 8.45-14.20</li><li>Luksusomklædning: 8.45-14.20</li>")
    .replace("Almindelig omklædning 7.45-18.25", "Almindelig omklædning: 7.45-18.25")
    .replace("Luksusomklædning 8.30-18.25", "Luksusomklædning: 8.30-18.25");
  const original = await run(await seed());
  const update = await run(original, { now: current, fetchImpl: async url =>
    feed(url === frederiksbergHoursUrl ? normal : revised) });
  const [pool, spa] = get(update, "frederiksberg").sections;
  assert.equal(pool.sources.hours.checkedAt, current.toISOString());
  assert.equal(spa.sources.hours.checkedAt, current.toISOString());
  assert.deepEqual(window(pool, 0, "2026-12-31"), []);
  assert.equal(window(spa, 0, "2026-12-31"), null);
  assert.deepEqual(spa.exceptions.find(d => d.from === "2026-12-31").intervals.map(({ start, end }) => [start, end]), [[600, 830]]);
  assert.deepEqual(window(spa, 0, "2027-01-01"), []);
  const changed = await run(update, { now: new Date("2026-12-31T06:25:00Z"), fetchImpl: async url =>
    feed(url === frederiksbergHoursUrl ? normal : revised.replace("25 meter-hal: 9-14", "25 meter-hal: 9-13")) });
  assert.deepEqual(get(changed, "frederiksberg"), get(update, "frederiksberg"));
});
