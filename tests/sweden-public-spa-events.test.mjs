import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import { alvstrandenPage, alvstrandenNewYearClosure, collectOstersundTickets, ostersundTickets, ostersundTicketLinks, parseOstersundTicket } from "../scripts/swedish-spa-public-events.mjs";
import { cocoDayPage, cocoPass, parseElleryBeachHouse } from "../scripts/ellery-beach-house.mjs";

const stamp = "2026-12-12T17:01:49.582Z";
const today = stamp.slice(0, 10);
const canon = url => '<link rel="canonical" href="' + url.replaceAll("&", "&amp;") + '">';
const eventId = "dktg6cpwk2bccwm";
const ticketPath = "/se/sv/events/" + eventId + "/2026-12-13/breakfast-and-relax";
const ticket = { id: eventId, date: "2026-12-13", url: "https://www.tickster.com" + ticketPath };
const index = canon(ostersundTickets) + '<h1>Vi hittade 3 evenemang <span itemprop="location">på Clarion Hotel Grand Östersund</span></h1>' +
  '<a href="' + ticketPath + '">Breakfast &amp; Relax</a>' +
  '<a href="/se/sv/events/eyanjnfpzczzmjj/2026-02-13/breakfast-and-relax">Breakfast &amp; Relax</a>' +
  '<a href="/se/sv/events/ba45h0k7mf17dxm/2027-01-22/morning-flow-yoga-and-breakfast">Morning Flow Yoga &amp; Breakfast</a>';
const html = canon(ticket.url) + '<h1>Breakfast &amp; Relax</h1><a href="https://secure.tickster.com/sv/' + eventId + '">Köp biljett</a>' +
  '<meta itemprop="startDate" content="2026-12-13T06:30:00"><meta itemprop="endDate" content="2026-12-13T09:30:00">' +
  '<div id="event-description"><p><strong>Breakfast &amp; Relax på Clarion Hotel® Grand Östersund</strong></p>' +
  '<p>Börja eller avsluta din morgon i vår relaxavdelning med pool, bastu och gym.</p>' +
  `<p>**Tillgång till relax gäller: **
06:00 - 12:00
<strong>Frukosttider:</strong>
Söndag: 07:30 – 10:30</p></div>`;

test("Östersund only assigns guarded pool time to exact ticket dates", async () => {
  assert.deepEqual(ostersundTicketLinks(index, today), [ticket]);
  assert.throws(() => ostersundTicketLinks(index + '<a href="' + ticketPath.replace(eventId, "000000000000001") +
    '">Breakfast &amp; Relax</a>', today), /Conflicting/u);
  const proof = parseOstersundTicket(html, ticket, stamp);
  assert.deepEqual(proof.week, [null, null, null, null, null, null, [{ start: 390, end: 720, restricted: true, publicBookable: true }]]);
  assert.equal(proof.validFrom, ticket.date);
  assert.equal(proof.validTo, ticket.date);
  assert.throws(() => parseOstersundTicket(html.replace("Grand Östersund", "Grand Gävle"), ticket, stamp), /Unverified/u);
  assert.throws(() => parseOstersundTicket(html.replace("2026-12-13T06:30", "2026-12-12T06:30"), ticket, stamp), /Unverified/u);
  assert.throws(() => parseOstersundTicket(html.replace("<p>**Tillgång", '<p hidden>**Tillgång'), ticket, stamp), /Unverified/u);
  assert.throws(() => parseOstersundTicket(html.replace("Köp biljett", "Inställt"), ticket, stamp), /Unverified/u);
  const previous = { hours: [proof], sources: { hours: { url: ostersundTickets, checkedAt: stamp } } };
  const blank = { hours: [], sources: { hours: { url: ostersundTickets, checkedAt: "" } } };
  const safe = async (_url, work) => { try { return await work(); } catch { return undefined; } };
  const gone = async () => { throw new Error("offline"); };
  const later = "2026-12-12T18:01:49.582Z";
  assert.deepEqual(await collectOstersundTickets(blank, previous, today, later, gone, safe), previous);
  assert.deepEqual(await collectOstersundTickets(blank, previous, "2026-12-14", later, gone, safe), blank);
  const cancelled = html.replace("Köp biljett", "Inställt") + '<link itemprop="eventStatus" href="https://schema.org/EventCancelled">';
  assert.equal(parseOstersundTicket(cancelled, ticket, stamp), null);
  assert.deepEqual(await collectOstersundTickets(previous, previous, today, later,
    async url => url === ostersundTickets ? index : cancelled, safe), blank);
  const damagedIndex = index + '<a href="/event/unknown">Breakfast &amp; Relax</a>';
  assert.throws(() => ostersundTicketLinks(damagedIndex, today), /date link/u);
  assert.deepEqual(await collectOstersundTickets(blank, previous, today, later, async () => damagedIndex, safe), previous);
});

const alv = { id: "hagabadet-alvstranden" };
const alvSource = { url: alvstrandenPage, checkedAt: stamp };
const title = '<main><h1>Välkommen till Hagabadet Älvstranden</h1>';
const row = (label, time) => '<div class="flex justify-between"><span>' + label + '</span><span>' + time + '</span></div>';
const jan = canon(alvstrandenPage) + title + '<div>' + row("Måndag 21/12:", "09.00 – 22.00") +
  row("Nyårsdagen 1/1 – STÄNGT:", "–") + row("Onsdag 6/1:", "10.00 – 18.00") + '</div></main>';
test("Älvstranden applies only its verified one-day closure, not open club clocks or another edition", () => {
  const close = alvstrandenNewYearClosure(load(jan), alv, alvSource, today);
  assert.deepEqual(close, { closure: { from: "2027-01-01", to: "2027-01-01", text: "Stängt på nyårsdagen", url: alvstrandenPage } });
  assert.throws(() => alvstrandenNewYearClosure(load(jan.replace("Onsdag 6/1", "Torsdag 6/1")), alv, alvSource, today), /Unrecognized/u);
  assert.throws(() => alvstrandenNewYearClosure(load(jan.replace("1/1 – STÄNGT", "1/1")), alv, alvSource, today), /Unrecognized/u);
  assert.throws(() => alvstrandenNewYearClosure(load(jan), { id: "hagabadet-haga" }, alvSource, today), /Unrecognized/u);
  assert.deepEqual(alvstrandenNewYearClosure(load(jan), alv, alvSource, "2027-01-02"), {});
});

const cocoCanonical = "https://booking.ellerybeachhouse.com/sv/extras/9979b0cb-70e4-4a4f-9c43-d6ba1a4712ff";
const product = { "@type": "Product", name: "COCO ENTRÉ fr. 295 kr",
  description: "<B>ENTRÉ MORNING </B>\r\n• Beach Club access kl. 08:30 - 11:30\r\n\r\n<B>ENTRÉ DAY </B>\r\n• Beach Club access kl. 13:00 - 16:00\r\n\r\n<B>ENTRÉ EVENING </B>\r\n• Beach Club access kl. 17:30 - 20:30" };
const productHTML = (entry = product) => canon(cocoCanonical) + '<h1>' + entry.name + '</h1>' +
  '<script type="application/ld+json">' + JSON.stringify(entry) + '</script>' +
  '<script type="application/ld+json">' + JSON.stringify({ "@type": "LodgingBusiness", name: "Ellery Beach House", url: cocoPass.split("?")[0] }) + '</script>';
const landing = canon(cocoDayPage) + '<main><h1>Dagspa i Stockholm på Coco Beach Club</h1>' +
  '<div class="fusion-text"><p>Coco Day Pass kan bokas alla dagar, begränsat antal platser per dag.</p></div>' +
  '<a href="' + cocoPass.replaceAll("&", "&amp;") + '">Boka Dagsentré</a></main>';
const coco = { reservationOnly: true, hoursCalendarUrl: cocoDayPage, groups: [{ kind: "swim", label: "Coco Entré", poolKind: "leisure" }] };
const cocoSource = { url: cocoPass, checkedAt: stamp };
test("Ellery only uses the linked Coco Entré sessions and not hotel clocks", () => {
  const out = parseElleryBeachHouse(load(productHTML()), coco, cocoSource, today, load(landing));
  assert.equal(out.hours.length, 1);
  assert(out.hours[0].week.every(day => day.length === 3 && day.every(x => x.restricted && x.publicBookable)));
  assert.deepEqual(out.hours[0].week[0].map(({ start, end }) => [start, end]), [[510, 690], [780, 960], [1050, 1230]]);
  assert.throws(() => parseElleryBeachHouse(load(productHTML()), coco, cocoSource, today, load(landing.replace("alla dagar", "ibland"))), /Missing linked/u);
  assert.throws(() => parseElleryBeachHouse(load(productHTML({ ...product, description: product.description.replace("13:00", "10:00") })), coco, cocoSource, today, load(landing)), /conflicting/u);
  assert.throws(() => parseElleryBeachHouse(load(productHTML().replace(cocoCanonical, cocoDayPage)), coco, cocoSource, today, load(landing)), /Unrecognized/u);
});
