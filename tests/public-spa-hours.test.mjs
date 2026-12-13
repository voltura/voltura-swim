import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import registry from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { availability, hoursFor, publicHoursFor } from "../src/availability.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const venue = id => registry.find(entry => entry.id === id);
const stamp = "2026-12-04T10:00:00Z";
const parse = (id, opening, special, calendar) =>
  parseRegistered(venue(id), opening, undefined, "2026-12-04", stamp, special, undefined, calendar);
const page = (entry, content, edition = "") => {
  const url = new URL(entry.hoursUrl ?? entry.url, entry.url).href;
  return `<head><link rel="canonical" href="${url}">${edition
    ? `<meta property="article:modified_time" content="${edition}">` : ""}</head>
    <main>${entry.requiredSourceHeading ? `<h1>${entry.requiredSourceHeading}</h1>` : ""}${content}</main>`;
};
const matchesOpenNow = (facility, now) =>
  findFacilities([facility], { ...initialFilters(), open: true }, "name", undefined, new Date(now), true).length > 0;

const satra = `<main><h3>Allmänbad i Pool &amp; Bubbelpool</h3>
  <p>Onsdagar, torsdagar &amp; fredagar 09.00–12.00<br>(åldersgräns 13 år)</p>
  <h3>Gym</h3><p>Onsdag–lördag 09.00–19.30</p><p>Söndag 09.00–16.30</p></main>`;
const ribersborg = `<main>${[
  ["Vintertid (1 Okt - 31 Mars)", "10:00 - 19:00", "<br>OBS! Mix-Morgondopp 07:00-09:00"],
  ["Sommartid (1 April - 30 Sept)", "09:00 - 21:00", ""],
].map(([season, endOfWeek, morning]) => `<h4>Öppettider ${season}</h4>
  <div class="accordion-item__dropdown">
  <p>Mån 09:00 - 21:00</p><p>Tis 09:00 - 21:00${morning}</p><p>Ons 09:00 - 21:00</p>
  <p>Tors ${endOfWeek}</p><p>Fre ${endOfWeek}</p><p>Lör 09:00 - 18:00</p>
  <p>Sön 09:00 - 18:00</p><p>Helgdagar 09:00 - 18:00</p></div>`).join("")}</main>`;
const ribersborgEvent = (title, date, start, end) => `<article class="eventlist-event">
  <h2 class="eventlist-title">${title}</h2><time class="event-date" datetime="${date}"></time>
  <time class="event-time-localized-start">${start}</time><time class="event-time-localized-end">${end}</time></article>`;
const ribersborgCalendar = `<div class="sqs-announcement-bar-text-inner">
  <p>Öppet till 21:00 Måndag-Onsdag året ut. Sista insläpp är 20:30.</p></div>
  ${ribersborgEvent("MIX KALLIS", "2026-12-07", "09:00", "21:00")}
  ${ribersborgEvent("Julens öppettider", "2026-12-22", "10:00", "19:00")}
  ${ribersborgEvent("Mix-Morgondopp", "2026-12-22", "07:00", "09:00")}
  ${ribersborgEvent("Julafton - STÄNGT", "2026-12-24", "09:00", "10:00")}
  ${ribersborgEvent("Restaurangen - STÄNGT", "2026-12-25", "09:00", "10:00")}
  ${ribersborgEvent("MIX KALLIS", "2027-01-04", "10:00", "19:00")}`;

test("Sätra Brunn's Open now filter uses public pool hours and excludes gym hours", () => {
  const pool = parse("satra-brunn-spa", satra);
  const [section] = pool.sections;
  assert.deepEqual(section.hours[0].week, [[], [], [{ start: 540, end: 720 }],
    [{ start: 540, end: 720 }], [{ start: 540, end: 720 }], [], []]);
  assert.equal(matchesOpenNow(pool, "2026-12-04T10:59:00Z"), true);
  assert.equal(matchesOpenNow(pool, "2026-12-04T11:00:00Z"), false);
  assert.equal(matchesOpenNow(pool, "2026-12-05T10:00:00Z"), false);
});

test("Ribersborg's public availability respects each season, holiday dates and last admission", () => {
  const pool = parseRegistered(venue("ribersborgs-kallbadhus"), ribersborg, undefined,
    "2026-12-04", "2026-12-04T17:00:00Z", ribersborgCalendar);
  const [section] = pool.sections;
  const swim = section.hours[0];
  assert.deepEqual(publicHoursFor(section, swim, "2026-07-03"), [{ start: 540, end: 1260 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-04"), [{ start: 600, end: 1140 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-07"), [{ start: 540, end: 1230 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-22"), [{ start: 420, end: 540 }, { start: 600, end: 1140 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-24"), []);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-25"), [{ start: 540, end: 1080 }]);
  assert.deepEqual(publicHoursFor(section, swim, "2027-01-04"), [{ start: 600, end: 1140 }]);
  assert.equal(publicHoursFor(section, swim, "2027-01-05"), null);
  assert.equal(matchesOpenNow(pool, "2026-12-04T17:59:00Z"), true);
  assert.equal(matchesOpenNow(pool, "2026-12-04T18:00:00Z"), false);
  const now = new Date("2026-12-04T17:00:00Z");
  assert.equal(availability(pool, now, true, [section], { date: "2026-12-07", minute: 1229 }).lastEntry, true);
  assert.notEqual(availability(pool, now, true, [section], { date: "2026-12-07", minute: 1230 }).kind, "open");
});

const simpleSpaHours = [
  ["mora-hotell-spa", "<h2>Information om vår spaavdelning</h2><p>Spat är öppet dagligen kl. 09.00 till 22.00.</p><p>Förbokning av spa är inte möjlig.</p><h2>Gym</h2>", 540, 1320],
  ["hallstaberget-spa", '<div class="jet-toggle__content-inner"><p>Öppettider, Spa: 08.00–22.00 alla dagar året om.</p><p>Entré till spa</p><p>Fredagar: i mån av plats.</p><p>Gymmet har öppet 06.00–22.00.</p></div>', 480, 1320],
  ["clarion-arlanda-takpool", '<p>Entré till utomhuspoolen och relaxen tillkommer med träningskort för en dag.</p><div><h2>Öppettider</h2></div><ul class="facility-list"><li><p>Måndag–söndag</p><p>07:00–21:00</p></li></ul>', 420, 1260],
  ["elements-spa-umea", "<h3>Öppettider</h3><p><strong>Ordinarie öppettider</strong><br>Måndag–torsdag 16:00–20:00<br>Fredag–söndag 10:00–20:00</p><p>Elements Gym 06:00–22:00</p><p>Vi tar drop in i mån av plats.</p>", 600, 1200],
];
for (const [id, markup, start, end] of simpleSpaHours) {
  test(`${id} imports the scheduled public spa hours`, () => {
    const [section] = parse(id, page(venue(id), markup)).sections;
    assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-04"), [{ start, end }]);
    assert.equal(section.sources.hours.checkedAt, stamp);
  });
}

test("Elements Spa Stockholm applies dated Christmas hours, including the New Year midnight boundary", () => {
  const entry = venue("elements-spa-stockholm");
  const html = page(entry, `<div><h3>Öppettider</h3><p>Måndag: Stängt<br>Tisdag–torsdag 12.00–20.00<br>
    Fredag 12.00–22.00<br>Lördag 09.00–22.00<br>Söndag 09.30–18.00</p>
    <p>Öppettider jul &amp; nyår:</p><p>24/12: 09.00–12.00<br>31/12: 12.00–00.30<br>1/1: 12.00–22.00</p></div>
    <p>Har ni drop in tider?</p><p>I mån av plats.</p>`, "2026-11-26T09:02:45Z");
  const [section] = parse(entry.id, html).sections;
  const swim = section.hours[0];
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), [{ start: 540, end: 720 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-31"), [{ start: 720, end: 1440 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), [{ start: 0, end: 30 }, { start: 720, end: 1320 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-12-24"), [{ start: 720, end: 1320 }]);
});

test("Garden Spa excludes the private pool booking and separates children's hours from holiday hours", () => {
  const entry = venue("garden-spa-ronneby-brunn");
  const html = page(entry, `<div class="elementor-widget-container"><strong>Garden Spa</strong><br>
    Mån–Tor: 8.30–19.30<br>Fre: 08.30–22.00<br>Lör: 09.00–22.00<br>Sön: 09.30–18.30<br>
    <strong>Barntider:</strong><br>Onsdag 10.00–17.00<br>
    <strong>Öppettider i spa under julen:</strong><br>24/12: 10.00–18.00 (barntider 10.00–17.00)<br>
    Poolen är abonnerad på tisdagar kl 9.00–10.00 mellan vecka 39–49.</div>
    <div class="elementor-widget-container"><h3>För ej boende gäster (Vuxna)</h3></div>`, "2026-12-03T15:19:20Z");
  const [section] = parse(entry.id, html).sections;
  const swim = section.hours[0];
  assert.deepEqual(hoursFor(section, swim, "2026-12-01"), [{ start: 510, end: 540 }, { start: 600, end: 1170 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-08"), [{ start: 510, end: 1170 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), [{ start: 600, end: 1080 }]);
});

test("Elements Spa Sundsvall requires separate drop-in evidence for its published hours", () => {
  const entry = venue("elements-spa-sundsvall");
  const html = page(entry, `<div><h2>Öppettider</h2></div><ul class="facility-list">
    <li><p>Måndag–torsdag</p><p>16:00–20:00</p></li><li><p>Fredag</p><p>14:00–20:00</p></li>
    <li><p>Lördag</p><p>11:00–20:00</p></li><li><p>Söndag</p><p>11:00–15:00</p></li></ul>`);
  assert.throws(() => parse(entry.id, html), /drop-in terms/u);
  const [section] = parse(entry.id, html, undefined, "<main><p>Vi tar drop in i mån av plats.</p></main>").sections;
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-06"), [{ start: 660, end: 900 }]);
});

test("Hotel Skansen's external-guest timetable is scoped to its two listed pools", () => {
  const entry = venue("bastad-hotel-skansen-spa");
  const html = page(entry, `<p>Hotellet stänger efter utcheckning den 13 december och öppnar igen till lunch den 19 december 2027.</p>
    <h3>SPA</h3><p>NEDRE SPA (vån 1)<br>Måndag–söndag 08.00–23.00 (för hotellgäster)<br>
    Externa gäster i mån av plats 09.00–19.00</p><h3>ROOFTOP</h3><p>Måndag–söndag 09.00–23.00 (hotellgäster)<br>
    Externa gäster måndag–söndag från 09.00–19.00 i mån av plats</p><h3>KALLBADHUSET</h3><p>07.00–16.00</p>`);
  const [section] = parse(entry.id, html).sections;
  assert.deepEqual(section.hours.map(group => group.poolName), ["Klöverformad inomhuspool", "Horisontpoolen"]);
  for (const swim of section.hours) {
    assert.deepEqual(hoursFor(section, swim, "2026-12-04"), [{ start: 540, end: 1140 }]);
    assert.equal(hoursFor(section, swim, "2027-12-13"), null);
    assert.deepEqual(hoursFor(section, swim, "2027-12-14"), []);
  }
});

test("unreadable public hours and a failed exception calendar preserve the previous check times", async () => {
  const first = venue("satra-brunn-spa"), second = venue("ribersborgs-kallbadhus");
  const names = new Set([first.name, second.name]);
  const collect = (previous, checkedAt) => importRegistered(async url => {
    if (url === first.url) return previous ? "<main><h1>Tillfälligt underhåll</h1></main>" : satra;
    if (url === first.factsUrl || url === second.url) return ribersborg;
    if (!previous && url === second.exceptionsUrl) return ribersborgCalendar;
    throw new Error("Unreachable fixture " + url);
  }, async (label, run) => {
    if (!names.has(label) && !URL.canParse(label)) return;
    try { return await run(); } catch { return undefined; }
  }, previous, checkedAt, "2026-12-04");
  const before = await collect(undefined, stamp);
  const after = await collect({ facilities: before }, "2026-12-04T18:00:00Z");
  for (const entry of [first, second]) {
    const [prior] = before.find(facility => facility.id === entry.id).sections;
    const [current] = after.find(facility => facility.id === entry.id).sections;
    assert.ok(prior.hours.length);
    assert.equal(prior.sources.hours.checkedAt, stamp);
    assert.deepEqual(current.sources.hours, prior.sources.hours);
    assert.deepEqual(current.sources.status, prior.sources.status);
    assert.deepEqual(current.hours, prior.hours);
    assert.deepEqual(current.exceptions, prior.exceptions);
    assert.equal(availability({ sections: [current] }, new Date("2026-12-07T12:00:00Z"), true).kind, "unconfirmed");
  }
});

test("Hotel Skansen's current Christmas notice closes only its spa pools and preserves known noon boundaries", () => {
  const entry = venue("bastad-hotel-skansen-spa");
  const content = [
    "<h3>SPA</h3><p>NEDRE SPA (vån 1)<br>Externa gäster i mån av plats 09.00–19.00</p>",
    "<p>En liten paus före jul 13–18 december<br>Spa stänger 13 december 12.00 och öppnar igen 19 december 12.00</p>",
    "<h3>ROOFTOP</h3><p>Externa gäster måndag–söndag från 09.00–19.00 i mån av plats</p>",
    "<p>En liten paus före jul 13–18 december<br>Rooftop stänger 13 december 12.00 och öppnar igen 19 december 12.00</p>",
    "<h3>KALLBADHUSET</h3><p>En liten paus före jul: 13 december: 07.00–16.00. 14–15 december: Stängt</p>",
  ];
  const issued = "2026-12-10T14:20:36+00:00";
  const run = (parts = content, edition = issued, prior, today = "2026-12-12") =>
    parseRegistered(entry, page(entry, parts.join(""), edition), undefined, today, stamp, undefined, prior).sections[0];
  const section = run();
  assert.deepEqual(section.hours.map(group => group.label), ["Nedre spa", "Rooftop"]);
  assert.deepEqual([...new Set(section.exceptions.map(item => item.label))], ["Nedre spa", "Rooftop"]);
  for (const group of section.hours) {
    assert.deepEqual(hoursFor(section, group, "2026-12-13"), [{ start: 540, end: 720 }]);
    assert.deepEqual(hoursFor(section, group, "2026-12-14"), []);
    assert.deepEqual(hoursFor(section, group, "2026-12-18"), []);
    assert.deepEqual(hoursFor(section, group, "2026-12-19"), [{ start: 720, end: 1140 }]);
    assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 540, end: 1140 }]);
  }
  assert.match(section.notices[0].text, /13 december kl\. 12:00, öppnar igen 19 december kl\. 12:00/);
  assert.throws(() => run(content, ""), /Missing or conflicting/u);
  assert.throws(() => run(content.map(row => row.replace("Rooftop stänger 13 december 12.00",
    "Rooftop stänger 13 december 13.00"))), /Missing or conflicting/u);
  assert.throws(() => run(content.filter((_, i) => i !== 1 && i !== 3), issued, section), /Could not reverify/u);
  assert.equal(run(content, issued, section, "2026-12-20").exceptions.length, 0);
});
