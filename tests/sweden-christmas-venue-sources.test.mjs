
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { addDays, availability, hoursFor, publicHoursFor, weekday } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const find = id => registry.find(venue => venue.id === id);
const stamp = date => date + "T09:00:00+01:00";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const canonical = url => '<link rel="canonical" href="' + url + '">';
const parse = (venue, opening, date, { prior, calendar } = {}) =>
  parseRegistered(venue, opening, opening, date, stamp(date), undefined, prior, calendar);
const row = cells => "<tr>" + cells.map(cell => "<td>" + cell + "</td>").join("") + "</tr>";
const dayCells = (section, label, date) => hoursFor(section, section.hours.find(group => group.label === label), date);

test("Kosta day bookings require the real full-day product in the operator-linked BookVisit listing", () => {
  const venue = find("kosta-boda-art-hotel-spa");
  const url = venue.hoursUrl ?? venue.url, channel = venue.hoursCalendarUrl;
  const offer = "/extras/c922ad67-daef-48fc-852e-c12e8ffe7015?channelid=22893edf-14af-413c-93e4-debe5fa01b80";
  const opening = canonical(url) + '<main><h1>Dagspa i Småland på Kosta Boda Art Hotel</h1><p>utan att boka en övernattning</p>' +
    '<p>Måndag till torsdag</p><p>Heldag kl 8.00 – 21.00 – från 695 kr</p>' +
    '<p>Fredag till söndag</p><p>Heldag kl 8.00 – 21.00 – från 995 kr</p>' +
    '<p><a href="' + channel + '">Boka dagsspa online</a></p></main>';
  const list = '<title>Boka servicetjänster – Kosta Boda Art Hotel</title>' +
    '<script type="application/ld+json">{"@type":"LodgingBusiness","name":"Kosta Boda Art Hotel","url":"https://online.bookvisit.com/extras"}</script>' +
    '<template id="B:3"></template><div id="S:3" hidden><main id="outer_div"><div role="listitem"><a href="' + offer + '">' +
    '<h3>Dagspa heldag</h3></a></div></main></div><script>$RC("B:3","S:3")</script>';
  const date = "2026-12-12";
  const result = parse(venue, opening, date, { calendar: list });
  assert.equal(availability(result, new Date(stamp(date)), true).kind, "booking");
  assert.deepEqual(result.sections[0].hours[0].week, days.map(() =>
    [{ start: 480, end: 1260, restricted: true, publicBookable: true }]));
  const changed = parse(venue, opening.replace("8.00 – 21.00", "9.00 – 20.30"), date, { calendar: list });
  assert.equal(changed.sections[0].hours[0].week[0][0].start, 540);
  for (const failed of [undefined, list.replaceAll(offer, offer.replace("c922ad67", "00000000")),
    list.replace('id="B:3"', 'id="B:2"'), list.replace('id="S:3" hidden', 'id="S:3" aria-hidden="true" hidden'),
    canonical("https://online.bookvisit.com/other") + list,
    list.replace("</main>", '<div role="listitem"><a href="' + offer + '"><h3>Dagspa heldag</h3></a></div></main>')]) {
    assert.throws(() => parse(venue, opening, date, { calendar: failed }), /Missing Kosta Boda/);
  }
  assert.throws(() => parse(venue, opening.replace(channel, "https://online.bookvisit.com/extras"), date, { calendar: list }), /Missing Kosta Boda/);
});

function leksandPage(venue, daysFor = [7,20]) {
  const title = '<main><h1>Simhall</h1><time datetime="2026-12-08T13:36:45+01:00">';
  const header = row(["Dag", "Öppettider", "Receptionens öppettider"]);
  const tables = ["Stora", "Lilla"].map(pool =>
    '<table><caption>' + pool + ' bassängens öppettider ' + daysFor.join(" - ") + ' december.</caption>' + header +
    days.map(day => row([day, "10.00–17.00", "10.00–16.00"])).join("") + '</table>').join("");
  const names = { "12-24": "Julafton", "12-25": "Juldagen", "12-26": "Annandagen",
    "12-31": "Nyårsafton", "01-01": "Nyårsdagen", "01-06": "Trettondagen" };
  const rows = Array.from({ length: 21 }, (_, index) => {
    const date = addDays("2026-12-21", index), month = date.slice(5, 7) === "12" ? "december" : "januari";
    const label = (names[date.slice(5)] ?? days[weekday(date)]) + " " + Number(date.slice(8)) + " " + month;
    const closed = ["12-25", "12-31", "01-01"].includes(date.slice(5));
    const crawl = date.slice(5) === "01-06", early = date.slice(5) === "12-30";
    return row([label, closed ? "Stängt" : crawl ? "9.00–10.00 Crawlträning<br>10.00–15.30" :
      early ? "6.00–8.00 Morgonsimning<br>8.00–17.30" : "10.00–17.30",
    closed ? "Stängt" : crawl ? "10.00–15.00" : "8.00–17.00"]);
  }).join("");
  return canonical(venue.hoursUrl) + title.replace('">', '"></time>') + tables +
    '<div class="sv-text-portlet"><h2 id="h-Oppettiderjulnyar">Öppettider jul &amp; nyår</h2>' +
    '<p>Dessa tider gäller i stora och lilla bassängen under jul- och nyårshelgerna.</p></div>' +
    '<div></div><div class="sv-text-portlet"><table><caption>Stora bassängens öppettider 21 december - 10 januari.</caption>' +
    header + rows + '</table></div></main>';
}

test("Leksand applies one dated holiday table to the existing pool and admission programmes", () => {
  const venue = find("leksandshallen"), page = leksandPage(venue);
  const date = "2027-01-06", result = parse(venue, page, date), section = result.sections[0];
  assert.equal(section.hours.length, 4, "no duplicate ordinary/holiday tables");
  assert.equal(section.exceptions.length, 84);
  assert.deepEqual(dayCells(section, "Stora bassängen", "2026-12-20"), [{ start: 600, end: 1020 }]);
  assert.deepEqual(dayCells(section, "Stora bassängen", date),
    [{ start: 540, end: 600, note: "Crawlträning", restricted: true }, { start: 600, end: 930 }]);
  assert.deepEqual(dayCells(section, "Lilla bassängen", date), [{ start: 600, end: 930 }]);
  assert.deepEqual(availability(result, new Date(stamp(date)), true).today, [{ start: 600, end: 930 }]);
  const gate = publicHoursFor(section, section.hours[0], date);
  assert(!gate.some(window => window.start < 600 || window.end > 900));
  assert.deepEqual(dayCells(section, "Insläpp stora bassängen", "2026-12-30"), [{ start: 480, end: 1020 }]);
  for (const closed of ["2026-12-25", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(dayCells(section, "Stora bassängen", closed), []);
  }
  assert.equal(dayCells(section, "Stora bassängen", "2027-01-11"), null);
  const damaged = page.replace("Onsdag 30 december", "Onsdag 29 december");
  assert.deepEqual(parse(venue, damaged, date).sections[0].exceptions, []);
  const prior = parse(venue, page, "2026-12-22").sections[0];
  const saved = parse(venue, damaged, date, { prior }).sections[0];
  assert.equal(saved.sources.hours.checkedAt, prior.sources.hours.checkedAt);
  assert.deepEqual(saved.exceptions, prior.exceptions);
  const incoming = damaged.replaceAll("7 - 20 december.", "11 - 24 januari.").replace("2026-12-08T", "2027-01-05T");
  assert.deepEqual(parse(venue, incoming, date, { prior }).sections[0].exceptions, prior.exceptions);
  assert.deepEqual(parse(venue, damaged, "2027-01-11", { prior }).sections[0].exceptions, []);
});

function vaggaPages(venue) {
  const ordinaryRows = service => days.map(day => "<p>" + day + "<br>" + service + "</p>").join("");
  const body = canonical(venue.hoursUrl) + '<main><article class="main-article"><div class="the_content_div"><h2>Allmänt bad och motionssim hösten 2026</h2>' +
    "<h3>Reception och café</h3>" + ordinaryRows("06.15–19.00") +
    "<h3>Stora bassängen</h3>" + ordinaryRows("06.15–19.30 Motionssim<br>10.00–19.30 Allmänt bad") +
    "<h3>Lilla bassängen</h3>" + ordinaryRows("10.00–13.30") +
    "<h3>Barnpool, varmpool och bubbelpool</h3>" + ordinaryRows("10.00–19.00") +
    '<h3>Avvikande tider</h3><p><a href="' + venue.hoursCalendarUrl + '">Öppettider jul och nyår</a></p></div></article></main>';
  const calendar = canonical(venue.hoursCalendarUrl) +
    '<main><article class="main-article"><div class="text"><h2>Öppettider över jul och nyår</h2></div><div class="the_content_div">' +
    '<p>Öppettider på Väggabadet 18 december 2026 till 10 januari 2027.</p>' +
    '<p>Tiderna för motionssim och allmänt bad är när bassängerna stänger. Kassa och café stänger 30 minuter tidigare.</p>' +
    Array.from({ length: 24 }, (_, index) => {
      const date = addDays("2026-12-18", index);
      const label = days[weekday(date)] + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7));
      const info = date === "2026-12-24" ? "Julafton stängt" : date === "2026-12-31" ? "Nyårsafton stängt" :
        "06.15–20.00 Actic<br>06.15–19.30 Motionssim<br>" +
        (date === "2027-01-05" ? "10.00–16.00 Hinderbana" : "10.00–19.30 Allmänt bad");
      return "<p><strong>" + label + "</strong><br>" + info + "</p>";
    }).join("") + '</div></article></main>';
  return { body, calendar };
}

test("Väggabadet distinguishes water hours, unknown admission, closures and the obstacle course", () => {
  const venue = find("vaggabadet"), {body, calendar} = vaggaPages(venue);
  const date = "2026-12-18";
  const result = parse(venue, body, date, { calendar }), section = result.sections[0];
  const lapLabel = "Motionssim – jul och nyår", familyLabel = "Allmänt bad – jul och nyår";
  assert.equal(section.exceptions.length, 70);
  assert.deepEqual(dayCells(section, "Motionssim", "2026-12-17"), [{ start: 375, end: 1170 }]);
  assert.equal(dayCells(section, "Motionssim", date), null);
  assert.deepEqual(dayCells(section, lapLabel, date), [{ start: 375, end: 1170 }]);
  assert.deepEqual(dayCells(section, lapLabel, "2026-12-24"), []);
  assert.deepEqual(dayCells(section, familyLabel, "2026-12-25"), [{ start: 600, end: 1170 }]);
  assert.equal(dayCells(section, familyLabel, "2027-01-05"), null);
  assert.equal(dayCells(section, lapLabel, "2027-01-11"), null);
  assert.equal(publicHoursFor(section, section.hours.find(group => group.label === lapLabel), date), null);
  assert(section.notices.some(note => note.from === date && note.text === "Kassan stänger kl. 19:00."));
  assert(section.notices.some(note => note.from === "2027-01-05" && note.text.startsWith("Hinderbana 10:00–16:00")));
  assert(!section.hours.some(group => group.kind === "gym"));
  const duplicate = calendar.replace("10.00-19.30 Allmänt bad", "10.00-19.30 Allmänt bad<br>11.00-13.00 Hinderbana<br>12.00-13.00 Hinderbana");
  const duplicateFallback = parse(venue, body, date, { prior: section, calendar: duplicate }).sections[0];
  assert.deepEqual(duplicateFallback.exceptions, section.exceptions);
  assert.deepEqual(duplicateFallback.notices, section.notices);
  const broken = calendar.replace("Fredag 18/12", "Fredag 19/12");
  assert.equal(parse(venue, body, date, { calendar: broken }).sections[0].hours.length, 5);
  const retained = parse(venue, body, "2026-12-24", { prior: section, calendar: broken }).sections[0];
  assert.equal(retained.sources.hours.checkedAt, section.sources.hours.checkedAt);
  assert.deepEqual(retained.exceptions, section.exceptions);
  assert.deepEqual(dayCells(retained, lapLabel, "2026-12-24"), []);
  assert.equal(parse(venue, body, "2027-01-11", { prior: section }).sections[0].hours.length, 5);
});

test("Väggabadet scopes the explicitly marked single lap lane to the autumn Tuesday window", () => {
  const venue = find("vaggabadet"), { body, calendar } = vaggaPages(venue);
  const noted = body
    .replace("Motionssim<br>10.00–19.30 Allmänt bad</p><p>Tisdag<br>", "Motionssim<br>10.00–19.30 Allmänt bad</p><p>Tisdag *<br>")
    .replace("<h3>Lilla bassängen</h3>", "<p>* 1 bana öppen 16:30-18:00</p><h3>Lilla bassängen</h3>");
  const testDate = "2026-12-15";
  const section = parse(venue, noted, testDate, { calendar }).sections[0];
  assert.deepEqual(dayCells(section, "Motionssim", testDate), [
    {start:375,end:990},{start:990,end:1080,note:"En bana öppen för motionssim"},{start:1080,end:1170},
  ]);
  assert.deepEqual(dayCells(section, "Motionssim – jul och nyår", "2026-12-22"), [{start:375,end:1170}]);
  assert.deepEqual(dayCells(parse(venue, noted.replace("Tisdag *", "Tisdag"), testDate, { calendar }).sections[0], "Motionssim", testDate), [{start:375,end:1170}]);
});
