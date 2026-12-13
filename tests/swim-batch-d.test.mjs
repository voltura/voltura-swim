import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const { hoursFor } = await import("../src/availability.ts");

// Batch D (hotel/spa chains, 2026-12-10): Vana Spa, Elements Spa
// Göteborg and Rooftop Spa Landskrona gain published timetables.
// Hagabadet is NOT wired here: its hours live in JS tabs and the parser
// DOM is unverified — needs one live render on the Lenovo first.
// reservationOnly is HELD for all venues except Vana Spa Vasastan (seed
// keeps the flag, the parsers do not return reservationOnly: false):
// Sense Spa and Wellbox still carry the flag alongside wired hours.
// Vasastan's flag was removed 2026-12-11 after the per-venue policy
// check: walk-in is possible there (pre-booking "recommended", not
// required). The other Vana flags stay: booking required at Skellefteå,
// Eskilstuna, Kiruna and Snäckviken (verified 2026-12-11); Saltsjöqvarn
// and Borlänge unresolved, flag left as is.
// Batch D (hotel/spa chains, 2026-12-10): Vana Spa, Hagabadet, Elements
// Spa Göteborg and Rooftop Spa Landskrona gain published timetables.
// These tests run against the PATCHED seed — apply
// gothenburg-hours-batches/batch-d/patches/seed-changes.json and
// gothenburg-hours-batches/batch-d/patches/parsers-batch-d.mjs first.
// Fixture HTML is representative of the live pages (verified 2026-12-10,
// see ../gothenburg-hours-batches/batch-d/verdicts.json); the Hagabadet
// hub page is JS-tabbed, so its fixture mirrors the published hours
// rather than a verbatim DOM scrape.

async function batchDVenue(id) {
  const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
  return registry.find(entry => entry.id === id);
}

const batchDToday = "2026-12-10";
const batchDCheckedAt = "2026-12-10T12:00:00Z";

function vanaPage(venue, heading, body) {
  return `<main><link rel="canonical" href="${venue.url}"><h1>${heading}</h1>${body}</main>`;
}

test("Batch D: Vana Spa Vasastan reads inline spa hours and ignores gym hours", async () => {
  const venue = await batchDVenue("vana-spa-vasastan");
  const html = vanaPage(venue, "Vana Spa i Vasastan",
    `<p>pool, hydromassagebad</p>` +
    `<p><strong>Öppettider Spa</strong>, Måndag-fredag 07.30-21.30, Lördag-söndag 08.00-20.00, ` +
    `<strong>Öppettider Gym</strong>, Måndag-fredag 06.30-21.30, Lördag-söndag 08.00-20.00</p>` +
    `<p>Barntider: vardagar 09.00-10.00, helger 08.00-09.00.</p>`);
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  const [group] = section.hours;
  // 2026-12-11 policy check (verified 2026-12-11): walk-in possible at
  // Vasastan. Elite Palace Hotel page says pre-booking is "recommended",
  // not required — "För att besöka Vana Spa rekommenderar vi att man
  // förbokar sitt spabesök eller behandling."
  // (https://www.elite.se/hotell/stockholm/elite-palace-hotel-stockholm/)
  // — and the spa page invites walk-ins: "Kom förbi för en avkopplande
  // spadag" (https://www.elite.se/vana-spa/stockholm/vana-spa-vasastan/).
  // Elite reserves "måste förhandsbokas" for the school-holiday
  // children's slots only ("Begränsade platser, måste förhandsbokas.",
  // https://www.elite.se/vana-spa/barn-spa/). Flag removed from the seed;
  // the booking link stays. No live slot inventory is published on these
  // pages, so availability of a specific slot is not asserted here.
  assert.equal(section.reservationOnly, undefined);
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 450, end: 1290 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-19"), [{ start: 480, end: 1200 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 480, end: 1200 }]);
  const operatorBody = vanaPage(venue, "Vana Spa i Vasastan",
    "<p>pool, hydromassagebad</p><p><strong>Öppettider Spa<br></strong>Måndag-fredag 07.30-21.30<br>Lördag-söndag 08.00-20.00</p>" +
    "<p><strong>Öppettider Gym<br></strong>Måndag-fredag 06.30-21.30<br>Lördag-söndag 08.00-20.00</p>");
  const actualShape = parseRegistered(venue, operatorBody, undefined, batchDToday, batchDCheckedAt).sections[0];
  assert.deepEqual(actualShape.hours[0].week, group.week);
  assert.throws(() => parseRegistered(venue, operatorBody.replace("<br>Lördag-söndag 08.00-20.00</p>", "</p>"),
    undefined, batchDToday, batchDCheckedAt), /Unrecognized Vana Spa Vasastan/u);
});

test("Batch D: Vana Spa Saltsjöqvarn reads heading hours and ignores barntider", async () => {
  const venue = await batchDVenue("vana-spa-saltsjoqvarn");
  const html = vanaPage(venue, "Vana Spa Saltsjöqvarn",
    `<p>Pool och traditionellt hamam</p>` +
    `<h2>Öppettider</h2><p>Måndag-fredag: 06.30-22.00<br>Lördag: 07.00-22.00<br>Söndag: 07.00-20.00</p>` +
    `<p>Barntider: helger 08.00-09.30.</p>`);
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  const [group] = section.hours;
  assert.equal(section.reservationOnly, true); // held: flag kept pending Joakim's decision, see parsers
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 390, end: 1320 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-19"), [{ start: 420, end: 1320 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 420, end: 1200 }]);
});

test("Batch D: Vana Spa Skellefteå applies the Christmas Eve closure", async () => {
  const venue = await batchDVenue("vana-spa-skelleftea");
  const html = vanaPage(venue, "Vana Spa i Skellefteå",
    `<p>den härliga utomhuspoolen</p>` +
    `<h2>Öppettider</h2><p>Måndag-lördag: 09.00-21.30<br>Söndag: 09.00-19.00</p>` +
    `<p>Julafton 24 dec -stängt</p>` +
    `<div class="spa-service-block" id="123976"><h2>Spa-entré</h2></div>` +
    `<div id="spaSectionFour"><div class="accordion-block__text"><h4>Bokningsbara slottider (2,5 timmar)</h4>` +
    `<p>09.00–11.30<br>11.30–14.00<br>14.00–16.30<br>16.30–19.00<br>19.00–21.30</p>` +
    `<p>Du behöver inte vara gäst på hotellet för att besöka oss.</p></div></div>`);
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  const [group] = section.hours;
  const dates = [540, 690, 840, 990, 1140];
  const slot = start => ({ start, end: start + 150, restricted: true, publicBookable: true });
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), dates.map(slot));
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), dates.slice(0, 4).map(slot));
  assert.deepEqual(hoursFor(section, group, "2026-12-24"), []);
});

test("Batch D: Vana Spa Borlänge reads seven-day booking slots, not the building envelope", async () => {
  const venue = await batchDVenue("vana-spa-borlange");
  const html = vanaPage(venue, "Vana Spa i Borlänge",
    `<p>en varm pool och två kallbad</p>` +
    `<h2>Öppettider</h2><p>Måndag-söndag: 06.30-22.00</p>` +
    `<button id="button-78268-top-cta">Boka dagsspa</button>` +
    `<div id="spaSectionFour"><div class="accordion-block__text"><h5>Spatider med 18-årsgräns</h5>` +
    `<p>Slottider: 06.30-09.00 och 19.30-22.00</p><h5>Spatider för både barn &amp; vuxna</h5>` +
    `<p>Måndag-söndag: 09.00-19.30<br>Slottider: 09.00-11.30, 12.00-14.30, 14.30-16.30 och 17.00-19.30</p>` +
    `<h5>Öppettider gym</h5><p>Måndag-söndag: 05.00-23.00</p></div></div>`);
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  const [group] = section.hours;
  const slots = [[390, 540], [540, 690], [720, 870], [870, 990], [1020, 1170], [1170, 1320]]
    .map(([start, end]) => ({ start, end, restricted: true, publicBookable: true }));
  assert(section.reservationOnly && group.weeklyBookingSlots);
  for (const date of ["2026-12-14", "2026-12-11", "2026-12-20"]) {
    assert.deepEqual(hoursFor(section, group, date), slots);
  }
});

test("Batch D: Vana Spa Eskilstuna reads the comma-separated line and holiday exceptions", async () => {
  const venue = await batchDVenue("vana-spa-eskilstuna");
  const html = vanaPage(venue, "Vana Spa i Eskilstuna",
    `<p>Njut av vår uppvärmda pool</p>` +
    `<h2>Öppettider</h2><p>Måndag-tisdag 16.30-21.30, onsdag 09.00-21.30, torsdag 16.30-21.30, ` +
    `fredag-lördag 09.00-21.30, söndag 09.00-19.00</p>` +
    `<p>Avvikande öppettider: 23/12: 09.00-19.00, 24/12: 09.00-14.00, 25/12: 11.30-21.30, 1/1: Stängt</p>`);
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  const [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 990, end: 1290 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-16"), [{ start: 540, end: 1290 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-20"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-23"), [{ start: 540, end: 1140 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-24"), [{ start: 540, end: 840 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-25"), [{ start: 690, end: 1290 }]);
  assert.deepEqual(hoursFor(section, group, "2027-01-01"), []);
  assert.equal(hoursFor(section, group, "2026-12-31"), null);
  assert.equal(hoursFor(section, group, "2027-01-31"), null);
  const end = "<br>31/1: 09.00-21.30";
  const updated = html.replace("1/1: Stängt</p>", "1/1: Stängt" + end + "</p>");
  const prior = parseRegistered(venue, updated, undefined, batchDToday, batchDCheckedAt).sections[0];
  assert.equal(hoursFor(prior, prior.hours[0], "2026-12-31"), null);
  assert.deepEqual(hoursFor(prior, prior.hours[0], "2027-01-31"), [{ start: 540, end: 1290 }]);
  assert.throws(() => parseRegistered(venue, updated.replace(end, ""), undefined, batchDToday, batchDCheckedAt,
    undefined, prior), /Missing previously confirmed Vana Spa exception/u);
});

test("Batch D: Vana Spa Kiruna keeps advertised sessions and family policy separate", async () => {
  const venue = await batchDVenue("vana-spa-kiruna");
  const html = vanaPage(venue, "Vana Spa i Kiruna",
    `<p>Ladda batterierna i vår uppvärmda pool</p><button>Boka spaentré</button>` +
    `<div id="spaSectionFour"><div class="editorial-card"><div class="inner">` +
    `<h3>Öppettider</h3><p>Måndag-fredag: 14.30-22.00<br>Lördag-söndag: 09.00-22.00</p>` +
    `<h4>Slottider 2-2,5 h</h4><p>Måndag–fredag<br>14.30–16.30 | 17.00–19.30 | 19.30–22.00</p>` +
    `<p>Lördag–söndag<br>09.00–11.30 | 12.00–14.30 | 14.30–16.30 | 17.00–19.30 | 19.30–22.00</p>` +
    `<p>Åldersgräns från 16 år i sällskap av vuxen.</p><h4>Barnspa</h4><p>Lördag–söndag: 09.00–11.30</p></div></div></div>`);
  const read = page => parseRegistered(venue, page, undefined, batchDToday, batchDCheckedAt).sections[0];
  const section = read(html);
  const [group] = section.hours;
  assert.equal(section.reservationOnly, true);
  assert.equal(group.weeklyBookingSlots, true);
  assert.deepEqual(group.week[0].map(({ start, end }) => [start, end]), [[870, 990], [1020, 1170], [1170, 1320]]);
  assert.equal(group.week[5].length, 5);
  assert.ok(group.week.flat().every(slot => slot.restricted && slot.publicBookable));
  assert.deepEqual(group.notes, ["Barnspa bokas separat lördag och söndag 09:00–11:30."]);
  assert.throws(() => read(html.replace("Boka spaentré", "Boka middag")), /booking timetable/u);
  assert.throws(() => read(html.replace("17.00–19.30", "16.00–18.30")), /published spa day/u);
});

test("Batch D: Vana Spa Snäckviken splits overnight Friday and Saturday hours", async () => {
  const venue = await batchDVenue("vana-spa-snackviken");
  const html = vanaPage(venue, "Vana Spa i Snäckviken",
    `<p>tre uppvärmda pooler, varav två utomhus</p>` +
    `<h2>Öppettider</h2><p>Måndag-torsdag: 13.00-22.00<br>Fredag: 13.00-01.00<br>Lördag: 10.00-01.00<br>Söndag: 10.00-19.00</p>`);
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  const [group] = section.hours;
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), [{ start: 780, end: 1320 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-11"), [{ start: 780, end: 1440 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-12"), [{ start: 0, end: 60 }, { start: 600, end: 1440 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-13"), [{ start: 0, end: 60 }, { start: 600, end: 1140 }]);
});

test("Batch D: Vana Spa parser fails closed without an hours block", async () => {
  const venue = await batchDVenue("vana-spa-vasastan");
  const html = vanaPage(venue, "Vana Spa i Vasastan", `<p>pool, hydromassagebad</p>`);
  assert.throws(() => parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt),
    /Missing Vana Spa opening hours/u);
});

test("Batch D: Elements Spa Göteborg reads spa hours with the drop-in FAQ", async () => {
  const venue = await batchDVenue("elements-spa-karlatornet");
  const html = `<meta property="article:modified_time" content="2026-12-04T09:43:42+00:00">` +
    `<main><link rel="canonical" href="https://elementsspa.co/goteborg/besok/">` +
    `<p>När du inte bor på hotellet eller i Karlatornet kan du boka spaentré.</p>` +
    `<h2>Öppettider</h2><p>Måndag: Endast på förfrågan</p><p>Tisdag-torsdag: 13.30-20.30</p>` +
    `<p>Fredag-lördag: 10.30-21.30</p><p>Söndag: 11.00-18.00</p>` +
    `<p>Stängt 24-25 december</p><p>Fredag 1/1: Öppet 11.30-18.30</p></main>`;
  const faq = `<main><p>Har ni dropin-tider?</p><p>Vi tar emot dropin i mån av plats.</p></main>`;
  const parse = faqHtml => parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt,
    undefined, undefined, faqHtml).sections[0];
  assert.throws(() => parse(undefined), /Missing Elements Göteborg drop-in terms/u);
  const section = parse(faq);
  const [group] = section.hours;
  assert.equal(section.reservationOnly, true); // held: flag kept pending Joakim's decision, see parsers
  assert.deepEqual(hoursFor(section, group, "2026-12-14"), []);
  assert.deepEqual(hoursFor(section, group, "2026-12-15"), [{ start: 810, end: 1230 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-11"), [{ start: 630, end: 1290 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-13"), [{ start: 660, end: 1080 }]);
  assert.deepEqual(hoursFor(section, group, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, group, "2026-12-25"), []);
  assert.deepEqual(hoursFor(section, group, "2027-01-01"), [{ start: 690, end: 1110 }]);
  const later = parseRegistered(venue, html, undefined, "2027-12-13", "2027-12-13T04:30:00Z",
    undefined, section, faq).sections[0];
  assert.deepEqual(later.exceptions, []);
  assert.deepEqual(later.hours[0].week, group.week);
  assert.throws(() => parseRegistered(venue, html.replace("article:modified_time", "wrong-date"), undefined, batchDToday,
    batchDCheckedAt, undefined, section, faq), /Missing Elements Göteborg holiday edition/u);
});

test("Batch D: Rooftop Spa Landskrona does not publish an unqualified Strawberry facility envelope", async () => {
  const venue = await batchDVenue("quality-hotel-oresund-rooftop-spa");
  const html = `<main><p>Oavsett om du bokar dagsspa eller bor på hotellet.</p>` +
    `<div><h2>Öppettider</h2></div><ul class="facility-list">` +
    `<li><p>Måndag-torsdag 08.00-20.00</p></li><li><p>Fredag 08.00-22.00</p></li>` +
    `<li><p>Lördag 09.00-22.00</p></li><li><p>Söndag 09.00-18.00</p></li></ul></main>`;
  const section = parseRegistered(venue, html, undefined, batchDToday, batchDCheckedAt).sections[0];
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours, []);
});
