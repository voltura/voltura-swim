import assert from "node:assert/strict";
import test from "node:test";
import { availability, hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

// Batch F2 (2026-12-10): Sweden opening-hours coverage, long tail second half.
// Each test feeds live-shaped fixture HTML (copied from the official source
// page as fetched 2026-12-10) into the patched seed venue and asserts the
// week the app would publish. Today is fixed to the research date.
const byId = id => venues.find(venue => venue.id === id);
const today = "2026-12-10";
const stamp = "2026-12-10T08:00:00.000Z";
const read = (id, html, facts) => parseRegistered(byId(id), html, facts, today, stamp).sections[0];
const weekOf = section => section.hours[0].week;

test("Yasuragi publishes only the linked public day and evening booking packages", () => {
  const html = '<main><ul><li class="accordion-css__item"><h3>Vad ingår i dag- respektive kvällspaketen?</h3>' +
    '<p>Om du bokat dagpaket kan du besöka oss mellan 08.00-14.00 och för kvällspaket 14.00-22.00</p></li></ul>' +
    '<p>Det japanska badet har öppet 08.00-22.30 alla dagar i veckan.</p></main>';
  const booking = '<link rel="canonical" href="https://yasuragi.se/spapaket-dag-och-kvall/dagpaket">' +
    '<li class="accordion-css__item"><h3>Måste jag göra en bokning?</h3>' +
    '<p>Ja, du behöver boka din vistelse i förväg då alla våra paket är i mån av plats.</p></li>';
  const venue = byId("yasuragi");
  const readYasuragi = (calendar = booking) => parseRegistered(venue, html, html, today, stamp, undefined, undefined, calendar).sections[0];
  const section = readYasuragi();
  assert.deepEqual(weekOf(section)[0], [{ start: 480, end: 840, restricted: true, publicBookable: true },
    { start: 840, end: 1320, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[6], weekOf(section)[0]);
  assert.equal(section.reservationOnly, true);
  assert.throws(() => readYasuragi(booking.replace("i förväg", "på plats")), /Missing independent/u);
});

test("The Lamp Spa publishes spareception 08:00-20:00 every day", () => {
  const section = read("the-lamp-spa", `<p>SPARECEPTION &amp; RELAX 08:00—20:00 Alla dagar</p>`);
  assert.deepEqual(weekOf(section)[3], [{ start: 480, end: 1200 }]);
});

test("Hotell Havsbaden publishes booked day spa 09:00-24:00 every day (midnight close)", () => {
  const section = read("hotell-havsbaden-grisslehamn", `<div><b>Boka Dagspa heldag på Hotell Havsbaden. 09.00 - 00.00</b></div>`);
  const bookedDay = [{ start: 540, end: 1440, restricted: true, publicBookable: true }];
  assert.deepEqual(weekOf(section)[0], bookedDay);
  assert.deepEqual(weekOf(section)[6], bookedDay);
  assert.equal(section.reservationOnly, true);
});

test("Marholmen opens 09-21 every day except Tuesdays from 12", () => {
  const html = `<main><h2>Marholmens Spas öppettider</h2>`
    + `<p>Vi har öppet alla dagar kl. 09-21, utom tisdagar då vi öppnar kl. 12.</p></main>`;
  const section = read("marholmen-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 540, end: 1260 }]);
  assert.deepEqual(weekOf(section)[1], [{ start: 720, end: 1260 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 1260 }]);
  assert.throws(() => read("marholmen-spa", `<main><p>Dagspa i tre timmar.</p></main>`),
    /Missing Marholmen spa hours/u);
});

test("Källan publishes day guests Mon-Sat 13:00-18:00, Sunday closed", () => {
  const html = `<body><h2>VÅR RELAXAVDELNING</h2><p>Daggäster är välkomna med förbokning via vår hemsida. `
    + `Pris från 145 kr/person, barn upp till 6 år halva priset. Öppettider för daggäster: 13:00-18:00</p></body>`;
  const section = read("kallan-hotell-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 780, end: 1080 }]);
  assert.deepEqual(weekOf(section)[5], [{ start: 780, end: 1080 }]);
  assert.deepEqual(weekOf(section)[6], []);
});

test("Blommenhof does not apply hotel guest hours to public day spa", () => {
  const html = "<main><p>Dagspa kan förbokas utom lördagar.</p>" +
    "<p>För våra övernattande gäster: Måndag 10.00–22.00, tisdag–söndag 09.00–22.00.</p></main>";
  const section = read("blommenhof-skogens-ro", html);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours, []);
  assert.equal(section.sources.hours.checkedAt, "");
});

test("Nynäs Havsbad publishes Mon-Thu 13-20, Fri 09-20, Sat 09-22, Sun 09-20", () => {
  const html = `<link rel="canonical" href="https://nynashavsbad.se/sv/oppettider"><main><h4>ÖPPETTIDER</h4>`
    + `<p>Havsbadet</p><p>Mån–tor: 13–20</p><p>Fre: 9–20</p><p>Lördag: 9–22</p><p>Söndag: 9–20</p>`
    + `<div class="cms-text-content"><p>Perioden 17 januari- 11 april stänger Receptionen och Havsbadet 16 på söndagar och restaurangen stänger kl 12 på söndagen.</p></div></main>`;
  const access = `<link rel="canonical" href="https://nynashavsbad.se/sv/spa-bad"><main>`
    + `<a href="https://snh-bookyourstay.bookyourstay.eu/booking/11639/seating">Boka dagspa</a></main>`;
  const venue = byId("nynas-havsbad-spa");
  const parse = (page,time=today) => parseRegistered(venue, page, undefined, time, stamp, undefined, undefined, access).sections[0];
  const section = parse(html);
  const booked = (start,end) => [{start,end,restricted:true,publicBookable:true}];
  assert.deepEqual(weekOf(section)[0], booked(780,1200));
  assert.deepEqual(weekOf(section)[4], booked(540,1200));
  assert.deepEqual(weekOf(section)[5], booked(540,1320));
  assert.deepEqual(weekOf(section)[6], booked(540,1200));
  assert.equal(section.exceptions.length,13);
  assert.deepEqual(section.exceptions[0].intervals,booked(540,960));
  assert.equal(section.exceptions[0].from,"2027-01-17");
  assert.equal(section.exceptions.at(-1).to,"2027-04-11");
  assert.equal(parse(html,"2027-04-12").exceptions.length,0);
  assert.throws(()=>parse(html.replace("11 april","18 april")),/Nynäs Havsbad Sunday edition/u);
});

test("Strana Ocean Spa publishes the footer hours Mon-Thu 11-18, Fri 11-21, Sat 09-21, Sun 09-18", () => {
  const html = "<footer><div id=\"block-c3276c9b1a06a179aff0\"><h4><a href=\"/strana-ocean-spa\">Spa</a></h4></div><div id=\"block-8e7122438ef96a093a8e\"><p>Mån-tor 11-18</p><p>Fre 11-21</p><p>Lör 09-21</p><p>Sön 09-18</p></div></footer>";
  const stranaProof = '<link rel="canonical" href="https://www.hotelstrana.com/dagspa">'
    + '<main><ul><li class="list-item"><h2>Ocean Spa Day Entrance</h2><p>Ett paket utan boende</p>'
    + '<a href="https://online.bookvisit.com/extras/7822d54c-e1f0-4a51-b736-48c519c0cdae?channelid=13b7ce7b">Boka</a></li></ul></main>';
  const section = parseRegistered(byId("hotel-strana-ocean-spa"), html, undefined, today, stamp, undefined, undefined, stranaProof).sections[0];
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(weekOf(section)[0], [{ start: 660, end: 1080, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 660, end: 1260, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[5], [{ start: 540, end: 1260, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 1080, restricted: true, publicBookable: true }]);
});

test("Jörns badhus publishes public swimming Mon, Tue and Fri 15-19 only", () => {
  const html = `<body><p><strong>Jörns bad &amp; sport</strong> – en friskvårdsanläggning med möjlighet till lek, träning och avkoppling.</p>`
    + `<p>Måndag: Allmäntbad, kl. 15-19</p><p>Vattengympa kl. 18:30</p>`
    + `<p>Tisdag: Vattengympa kl. 9:30</p><p>Allmäntbad kl. 15-19</p>`
    + `<p>Fredag: Vattengympa kl. 14.00</p><p>Allmäntbad kl. 15-19</p></body>`;
  const section = read("jorns-badhus", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 900, end: 1140 }]);
  assert.deepEqual(weekOf(section)[1], [{ start: 900, end: 1140 }]);
  assert.deepEqual(weekOf(section)[2], []);
  assert.deepEqual(weekOf(section)[4], [{ start: 900, end: 1140 }]);
  assert.deepEqual(weekOf(section)[6], []);
  assert.equal(section.reservationOnly, undefined);
});

test("Färna keeps confirmed prebooked weekdays and only the Sunday product within visitor hours", () => {
  const id = "farna-herrgard-spa";
  const venue = byId(id);
  const html = '<link rel="canonical" href="' + venue.url + '"><main><h1>Våra Dagspa</h1><div class="col-inner">' +
    "<p>Spaentré behöver alltid förbokas.</p><h4>Öppettider för spaentré</h4>" +
    "<p>Tisdag–lördag förmiddag: 09.00–12.30</p><p>Måndag–lördag eftermiddag: 12.30–16.00</p>" +
    "<p>Söndag: 09.00–14.00</p></div></main>";
  const product = '<link rel="canonical" href="' + venue.hoursCalendarUrl + '"><div><h1>Spaentré helg</h1>' +
    "<p>Förmiddag: 09:00 – 12:30</p><p>Eftermiddag: 12:30 – 16:00 (ej söndag)</p><p>Bokningsbart: fre-sön</p></div>";
  const section = parseRegistered(venue, html, undefined, today, stamp, undefined, undefined, product).sections[0];
  const am = { start: 540, end: 750, restricted: true, publicBookable: true };
  const pm = { start: 750, end: 960, restricted: true, publicBookable: true };
  assert.deepEqual(weekOf(section)[0], [pm]);
  assert.deepEqual(weekOf(section)[1], [am, pm]);
  assert.deepEqual(weekOf(section)[5], [am, pm]);
  assert.deepEqual(weekOf(section)[6], [am]);
});

test("Mossbylund does not promote hotel spa hours to public day-pass hours", () => {
  const hotel = "<p>Daily spa hours: 07:00-24:00</p>";
  assert.throws(() => read("mossbylund-spa", hotel), /Unverified Mossbylund public spa windows/u);
});

test("Billingehus keeps Elevation Spa property hours separate from four-hour COMPLETE bookings", () => {
  const html = `<main><div class="accordion-content-wrapper"><p>Earth Spa har öppet:<br>Måndag kl. 08–20</p>`
    + `<p>När du bokar och väljer COMPLETE får du tillgång till både Earth Spa och Elevation Spa.</p>`
    + `<p>Elevation Spa har öppet:<br>Måndag kl. 09–20<br>Tisdag–fredag kl. 14–20<br>Lördag–söndag kl. 09–20</p></div></main>`;
  const section = read("billingehus-elevation-spa", html);
  assert.equal(section.reservationOnly, true);
  const property = start => [{ start, end: 1200 }];
  assert.deepEqual(weekOf(section)[0], property(540));
  assert.deepEqual(weekOf(section)[1], property(840));
  assert.deepEqual(weekOf(section)[5], property(540));
  assert.throws(() => read("billingehus-elevation-spa", html.replace("När du bokar och väljer COMPLETE får du tillgång till både Earth Spa och Elevation Spa.", "")), /Unrecognized published spa timetable/u);
});

test("Billingehus source outage cannot restore a previous property-wide booking claim", async () => {
  const v = byId("billingehus-elevation-spa"), html = `<main><div class="accordion-content-wrapper">
  <p>När du bokar och väljer COMPLETE får du tillgång till både Earth Spa och Elevation Spa.</p>
  <p>Elevation Spa har öppet:<br>Måndag kl. 09–20<br>Tisdag–fredag kl. 14–20<br>Lördag–söndag kl. 09–20</p></div></main>`;
  const old = parseRegistered({ ...v, spaDayHours: { ...v.spaDayHours, publicBooking: true } }, html, html, today, stamp);
  assert.equal(old.sections[0].hours[0].week[0][0].publicBookable, true);
  const use = async (_, attempt) => { try { return await attempt(); } catch { return undefined; } };
  const result = await importRegistered(() => { throw Error("offline"); }, use, { facilities: [old] }, "2026-12-10T09:00:00Z", today);
  const section = result.find(f => f.id === old.id).sections[0];
  assert.deepEqual(section.hours[0].week[0], [{ start: 540, end: 1200 }]);
  assert.equal(section.sources.hours.checkedAt, stamp);
});

test("Hagastrand publishes the four entry slots as 10:00-22:00 every day", () => {
  const section = read("hagastrand-spa",
    `<html><head><link rel="canonical" href="https://www.hagastrand.se/spa/dagspa"></head><body>`
    + `<h1>Dagspa i Stockholm vid Brunnsviken</h1>`
    + `<p>Du väljer mellan 10.00–13.00, 13.00–16.00, 16.00–19.00 och 19.00–22.00</p></body></html>`);
  assert.deepEqual(weekOf(section)[2], [
    { start: 600, end: 780 }, { start: 780, end: 960 }, { start: 960, end: 1140 }, { start: 1140, end: 1320 },
  ]);
});

test("Stenungsbaden proves booked day-spa hours from its own four-hour admission card only", () => {
  const hotel = '<p>Öppettider Spa:</p><p>mån - tors 07 - 21</p>';
  const card = '<div class="block-column__inner"><div class="block-module--heading"><h3>Spaentré</h3></div>'
    + '<p>4h spa &amp; gym</p><p>Sön – Tors kl. 09:00 – 21:00</p><p>Fre – Lör kl. 09:00 – 23:00</p>'
    + '<a href="https://stenungsbaden.try.be/items/662a5235fbba40f4c604ff99/spa-dag-kvall">Boka</a></div>';
  const html = '<main>' + hotel + card + '</main>';
  const section = read("stenungsbaden-bluewater-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 540, end: 1260, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 540, end: 1380, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[6], weekOf(section)[0]);
  assert.equal(section.reservationOnly, true);
  assert.throws(() => read("stenungsbaden-bluewater-spa", html.replace("4h spa &amp; gym", "Hotellgäster")),
    /Unrecognized published spa timetable/u);
});

test("VIDA Spa publishes Mon-Thu 11-22, Fri-Sat 11-23, Sun 11-17 plus Christmas exceptions", () => {
  const html = `<p>Måndag – Torsdag 11.00 – 22.00</p><p>Fredag – Lördag 11.00 – 23.00</p><p>Söndag 11.00 – 17.00</p>`
    + `<p>Öppettider jul &amp; nyår:</p><p>Julafton 24 december 11.00 – 18.00</p>`
    + `<p>Söndag 27 december 11.00 – 22.00</p><p>Nyårsafton 31 december 11.00 – 01.00</p>`
    + `<p>Söndag 3 januari 11.00 – 22.00</p>`;
  const section = read("sodra-berget-vida-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 660, end: 1320 }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 660, end: 1380 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 660, end: 1020 }]);
  assert.deepEqual(section.exceptions.map(({ from, to, intervals }) => [from, to, intervals]), [
    ["2026-12-24", "2026-12-24", [{ start: 660, end: 1080 }]],
    ["2026-12-27", "2026-12-27", [{ start: 660, end: 1320 }]],
    ["2027-01-03", "2027-01-03", [{ start: 660, end: 1320 }]],
  ]);
});

test("Selma Spa lounge hours do not establish public swimming", () => {
  const lounge = "<p>Öppettider Spalounge: Alla dagar 07:00 – 21:30</p>";
  assert.throws(() => read("selma-spa-sunne", lounge), /Unrecognized public admission page/u);
  const section = read("selma-spa-sunne", "<h1>Dagspa heldag</h1>" + lounge);
  assert.equal(section.reservationOnly, true);
  assert.equal(section.hours.length, 0);
  assert.deepEqual(section.pools.find(pool => pool.name === "Bubbelpool"), { name: "Bubbelpool", kind: "leisure" });
});

test("Söderköpings Brunn publishes Mon-Sat 08:00-21:30, Sun 08:00-14:30", () => {
  const html = `<p>Måndag- lördag: 08:00-21:30</p><p>Söndagar: 08:00-14:30</p>`;
  const section = read("soderkopings-brunn-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 480, end: 1290 }]);
  assert.deepEqual(weekOf(section)[5], [{ start: 480, end: 1290 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 480, end: 870 }]);
});

test("Paloma Pool Club publishes Mon-Thu 15-21, Fri 13-22, Sat 10-22, Sun 10-19", () => {
  const html = `<p>Öppettider: Måndag–torsdag 15:00–21:00, Fredag 13:00–22:00, Lördag 10:00–22:00, Söndag 10:00–19:00</p>`;
  const section = read("paloma-pool-club-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 900, end: 1260 }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 780, end: 1320 }]);
  assert.deepEqual(weekOf(section)[5], [{ start: 600, end: 1320 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 600, end: 1140 }]);
});

test("Badhotellet guest, reception and gym hours are not public day-spa hours", () => {
  const html = `<body><h2>Öppettider Restaurang</h2><p>Frukost vardagar 06.30 – 10.00</p>`
    + `<h2>SPA &amp; Gym</h2><p><strong>SPA-avdelning</strong></p>`
    + `<p><strong>Relaxavdelningen</strong> får fritt disponeras av våra hotellgäster:</p>`
    + `<p>tisdag 14.00 – 22.00</p><p>onsdag – lördag 06.00 – 22.00</p><p>söndag 06.00 – 11.00</p>`
    + `<p><strong>Vår bemannade SPA-avdelning</strong> med shop och reception är öppen:</p>`
    + `<p>tisdag – torsdag, 14.00 – 20.00, fredag – lördag, 10.00 – 20.00</p>`
    + `<p><strong>Gym</strong></p><p>Alla dagar 05.00-22.00</p></body>`;
  const venue = byId("badhotellet-tranas-spa");
  const proof = `<link rel="canonical" href="${venue.hoursCalendarUrl}"><main><h1>Dagspa på Badhotellet</h1></main>`;
  assert.throws(() => parseRegistered(venue, html, undefined, today, stamp, undefined, undefined, proof), /public day-spa package/);
  const wrongContent = `<link rel="canonical" href="${venue.hoursUrl}">` + html;
  assert.throws(() => parseRegistered(venue, wrongContent, undefined, today, stamp, undefined, undefined, proof), /public day-spa package/);
});

test("Willow Noory Spa keeps four public pass windows separate from hotel-only hours", () => {
  const venue = byId("willow-noory-spa");
  const content = "Dagspagäster är välkomna kl. 10.00–22.00. Hotellets gäster kan även använda spat 08.00–10.00."
    + "<br>Följande spatider går att boka: 10.00–13.00, 13.00–16.00, 16.00–19.00 samt 19.00–22.00 "
    + "(söndag–torsdag) eller 19.00–23.00 (fredag–lördag).";
  const page = (url, cls) => '<link rel="canonical" href="' + url + '"><h1>Dagspa i Skåne</h1>'
    + '<details class="faq-item"><summary>Vilka öppettider har spat?</summary><div class="' + cls + '">' + content + '</div></details>';
  const main = page(venue.url, "faq-answer"), access = page(venue.hoursCalendarUrl, "faq-answer-3");
  const read = (opening, proof) => parseRegistered(venue, opening, undefined, today, stamp, undefined, undefined, proof).sections[0];
  const section = read(main, access);
  const slot = (start, end) => ({ start, end, restricted: true, publicBookable: true });
  const daytime = [slot(600, 780), slot(780, 960), slot(960, 1140)];
  assert.deepEqual(weekOf(section)[0], [...daytime, slot(1140, 1320)]);
  assert.deepEqual(weekOf(section)[4], [...daytime, slot(1140, 1380)]);
  assert.deepEqual(weekOf(section)[6], weekOf(section)[0]);
  assert.throws(() => read(main, access.replace(venue.hoursCalendarUrl, venue.url)), /Missing independent public day-spa admission/u);
  assert.throws(() => read(main.replace("går att boka", "för hotellgäster"), access), /Unrecognized published spa timetable/u);
});

test("Carlia Lagoon publishes 15:00-21:00 every day", () => {
  const html = `<p>Öppettider</p><p>Alla dagar</p><p>Kl. 15.00–21.00</p>`;
  const section = read("carlia-spa-club-lagoon", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 900, end: 1260 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 900, end: 1260 }]);
});

test("Starby publishes Sun-Mon 09-19, Tue-Thu 12-19, Fri-Sat 09-21 from the FAQ", () => {
  const html = `<body><p>Q: Vad har ni för öppettider?</p><p>A: Kök 17.30-21.00 Bar 11.00 till sent `
    + `Frukost Vardag: 07.00-09.30 Helg: 07.30-10.00 Utcheckning Privat: 07.30-11.00 Konferens: 07.30-09.00 `
    + `Reception 07.30-20.00 Spa Söndag – måndag: 09.00-19.00 Tisdag – torsdag: 12.00-19.00 `
    + `Fredag – lördag: 09.00-21.00</p></body>`;
  const section = read("starby-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 540, end: 1140 }]);
  assert.deepEqual(weekOf(section)[1], [{ start: 720, end: 1140 }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 540, end: 1260 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 1140 }]);
});

test("Hooks does not publish staffed reception hours as public spa sessions", () => {
  const opening = "<main><h1>Dagspa</h1><p>Spaupplevelse över dagen</p></main>";
  const reception = "<main><p>Hooks Herrgård Spa &amp; Fitness har öppet kl. 7.00-20.00, spareceptionen är bemannad 9.00-20.00.</p></main>";
  const section = read("hooks-herrgard-spa", opening, reception);
  assert.deepEqual(section.hours, []);
  assert(section.reservationOnly);
  assert(section.booking.length > 0);
});

test("Fågelbro publishes separate prebooked sessions for non-hotel guests", () => {
  const venue = byId("fagelbro-sateri");
  const heading = "Unna dig tid i vårt spa på Värmdö - utomhuspool året om";
  const opening = `<link rel="canonical" href="${venue.hoursUrl}"><main><h1>${heading}</h1>
    <div class="highlight-block__content"><h2>Öppettider</h2>
    <p>Entré till spa bokas med slottider om två timmar: <a href="https://sabis.goactivebooking.com/service-categories/17">Boka</a></p>
    <p>Måndag-lördag<br>09.00–11.00<br>11.00–13.00<br>13.00–15.00<br>15.00–17.00<br>17.00–19.00<br>19.00–21.00</p>
    <p>Söndag<br>08.00–10.00<br>10.00–12.00</p></div></main>`;
  const proof = `<link rel="canonical" href="${venue.hoursCalendarUrl}"><main><div class="highlight-block__content">
    <p>Spaentré, ej övernattande gäster</p><p>Spaéntre bokas direkt via vår reception, info@fagelbrosateri.se</p></div></main>`;
  const read = (page, access) => parseRegistered(venue, page, undefined, today, stamp, undefined, undefined, access).sections[0];
  const section = read(opening, proof);
  const hours = weekOf(section);
  assert(hours.every(day => day.every(slot => slot.restricted && slot.publicBookable)));
  assert.deepEqual(hours[0].map(h => h.start), [540, 660, 780, 900, 1020, 1140]);
  assert.deepEqual(hours[5], hours[0]);
  assert.deepEqual(hours[6].map(h => [h.start, h.end]), [[480, 600], [600, 720]]);
  assert.throws(() => read(opening, proof.replace("Spaentré, ej övernattande gäster", "Spaentré för hotellgäster")),
    /Missing independent public day-spa admission/u);
});

test("Warmbadhuset publishes Tue-Thu 13:00-20:30, Fri-Sat 09:00-20:30, Sun 09:00-16:30, Monday closed", () => {
  const html = `<body><h2>Öppettider &amp; parkering</h2><p>Receptionen är bemannad tisdag-söndag 12:00-18:00.</p>
    <table>
      <tr><td>Tisdag till torsdag</td><td>13:00 – 20:30*</td></tr>
      <tr><td>Fredag till Lördag</td><td>09:00 – 20:30*</td></tr>
      <tr><td>Söndag</td><td>09:00 – 16:30*</td></tr>
    </table>
    <p>Observera att ändringar kan förekomma. Se avvikande öppettider.</p></body>`;
  const section = read("warmbadhuset-vastervik", html);
  const venue = byId("warmbadhuset-vastervik");
  for (const date of ["2026-12-31","2027-01-01","2027-01-02","2027-01-03","2027-01-04"]) {
    const active = parseRegistered(venue, html, undefined, date, date + "T08:00:00Z").sections[0].hours[0];
    assert.equal(active.validFrom, date.slice(0,4) + "-01-01");
    assert.equal(active.validTo, date.slice(0,4) + "-12-31");
    assert.deepEqual(active.week, section.hours[0].week, "no additional holiday or booking inference");
    assert(!active.week.flat().some(interval => interval?.publicBookable));
  }
  assert.deepEqual(weekOf(section)[0], []);
  assert.deepEqual(weekOf(section)[1], [{ start: 780, end: 1230 }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 540, end: 1230 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 990 }]);
});

test("Cloud Spa identifies the exact facility page without promoting general access clocks to swim sessions", () => {
  const opening = "<p>Vi har öppet: Måndag 09:00 – 22:00; Tisdag 10:00 – 22:00; Onsdag – torsdag 09:00 – 22:00; " +
    "Fredag – lördag 09:00 – 00:00; Söndag 09:00 – 20:00</p>";
  const source = '<link rel="canonical" href="https://www.hotellostersund.se/spa"><h1>Cloud Spa</h1>' + opening;
  assert.throws(() => read("hotell-ostersund-cloud-spa", opening), /Unrecognized facility page/u);
  const section = read("hotell-ostersund-cloud-spa", source);
  assert.deepEqual(section.hours, []);
  assert.equal(section.reservationOnly, true);
});

test("Frösö Park uses public spa hours and the single verified Christmas edition, not booked start times", () => {
  const ordinary = "<div><strong>ORDINARIE ÖPPETTIDER</strong> (4 timmar)</div><table>" +
    "<tr><td>Mån-tor</td><td>15.00–21.00</td><td>// 365 kr</td></tr>" +
    "<tr><td>Fre-lör</td><td>09.00–22.00</td><td>// 465 kr</td></tr>" +
    "<tr><td>Söndag</td><td>09.00–19.00</td><td>// 365 kr</td></tr></table>";
  const holiday = "<div><details><summary><strong>JUL &amp; NYÅR 21 dec – 10 jan</strong></summary><table>" +
    "<tr><td>Sön–tor</td><td>09.00 – 21.00</td><td>// 465 kr</td></tr>" +
    "<tr><td>Fre – lör</td><td>09.00 – 22.00</td><td>// 465 kr</td></tr>" +
    "<tr><td>Nyårsafton</td><td>09.00 – 19.00</td><td>// 465 kr</td></tr></table></details></div>";
  const start = '<link rel="canonical" href="https://www.frosoparkhotel.se/spa/">' +
    '<meta property="article:modified_time" content="2026-12-10T10:00:00Z">' +
    '<main><p>Vi ber dig alltid förboka dagspa.</p><div class="sidebar__inner__content">';
  const html = start + ordinary + holiday + "</div></main>";
  const section = read("froso-park-spa",html);
  assert.deepEqual(weekOf(section)[0],[{start:900,end:1260}]);
  assert.deepEqual(weekOf(section)[4],[{start:540,end:1320}]);
  assert.deepEqual(weekOf(section)[6],[{start:540,end:1140}]);
  assert(section.reservationOnly && section.hours[0].facilityOnly);
  assert.equal(section.exceptions.length,21);
  const dec31=section.exceptions.find(e=>e.from==="2026-12-31").intervals;
  assert.deepEqual(dec31,[{start:540,end:1140}]);
  const v=byId("froso-park-spa");
  const after = parseRegistered(v,html,undefined,"2027-01-11",stamp).sections[0];
  assert.deepEqual(after.exceptions,[]);
  const broken=html.replace("Nyårsafton</td>","Kontakta oss</td>");
  assert.deepEqual(read("froso-park-spa",broken).exceptions,[]);
  const retained = parseRegistered(v,broken,undefined,today,"2026-12-10T09:00:00.000Z",undefined,section).sections[0];
  assert.deepEqual(retained.exceptions,section.exceptions);
  assert.deepEqual(retained.sources.hours,section.sources.hours);
  assert.deepEqual(retained.hours,section.hours);
  assert(!read("froso-park-spa",html.replace("2026-12-10T10:00","2025-12-10T10:00")).exceptions.length);
  assert(!section.exceptions.some(e=>e.intervals.some(w=>w.publicBookable)));
});

test("Johannesberg reads the Öppettider paragraph, not the booking paragraph", () => {
  const html = `<div class="paragraph">Förbokning för dagsentré 395 kr. Boka via mail eller telefon.</div>`
    + `<div class="paragraph">Öppettider:<br>Måndag–Fredag 08:00–19:00<br>Lördag 09:00–19:00<br>Söndag 09:00–12:00</div>`;
  const section = read("johannesbergs-slott-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 480, end: 1140 }]);
  assert.deepEqual(weekOf(section)[5], [{ start: 540, end: 1140 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 720 }]);
});

test("Corallen reads 11:00-23:00 as booking-only with explicit external guest proof", () => {
  const html = `<p>Pool Club 495 kr <em>Öppettider: 11:00–23:00</em><br>`
    + `Barn badar med målsman fram till 20.00. Därefter gäller 18-årsgräns.</p>`
    + `<div class="article-dynamic-template-content"><p><strong>Bor du inte på hotellet?</strong><br>`
    + `Då kan ni boka in några timmar i vår Pool Club.</p></div>`;
  const section = read("hotel-corallen-pool-club", html);
  assert(section.reservationOnly);
  assert.deepEqual(weekOf(section)[3], [{ start: 660, end: 1380, restricted: true, publicBookable: true }]);
  assert.throws(() => read("hotel-corallen-pool-club", html.replace("Då kan ni boka in några timmar i vår Pool Club.", "")), /Unrecognized published spa timetable/u);
});

test("Högbo reads the single-line FAQ answer Mon-Thu 10-20, Fri-Sat 09-23, Sun 09-20", () => {
  const html = `<div class="questions-text"><p>Spaets öppettider:</p>`
    + `<p>Måndag–Torsdag klockan 10:00–20:00; Fredag–Lördag klockan 09:00–23:00; Söndag 9:00–20:00</p></div>`;
  const section = read("hogbo-brukshotell-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 600, end: 1200 }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 540, end: 1380 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 1200 }]);
});

test("Kivik preserves morning swim separately from the two day-spa passes", () => {
  const html = `<p>Inträde i Spa med tillgång till pool, jacuzzi, torrbastu samt relaxrum.</p>`
    + `<p><strong>Måndag – Torsdag, 395 kr/person</strong></p><p>9.00-12.00 eller 12.00-15.00</p>`
    + `<p><strong>Fredag – Söndag, 495 kr/person</strong></p><p>9.00-12.00 eller 12.00-15.00</p>`
    + `<p><em>(Spa öppnar kl. 09.00)</em></p><p>Morgon-sim alla dagar 7.00-9.00</p>`;
  const section = read("kiviks-hotell-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 540, end: 720 }, { start: 720, end: 900 }]);
  assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 720 }, { start: 720, end: 900 }]);
  assert.equal(section.hours[0].label, "Spa");
  assert.equal(section.hours[1].label, "Morgonsim");
  assert.deepEqual(section.hours[1].week, Array(7).fill([{ start: 420, end: 540 }]));
  assert.equal(section.reservationOnly, true);
  assert.throws(() => read("kiviks-hotell-spa", html.replace("Morgon-sim alla dagar", "Frukost alla dagar")),
    /Missing published spa opening hours/u);
});

test("Brösarp classifies verified weekday entry as bookable without declaring weekends closed", () => {
  const html = `<div id="comp-lcjo8gpc"><p>MÅNDAG-FREDAG</p><p>ENTRÉ TILL SPA</p>`
    + `<p>Entré till spa med lån av badrock, handduk och tofflor</p><p>Måndag - torsdag</p>`
    + `<p>12:00-15:00 - 395 kr</p><p>16:00-19:00 - 450 kr</p></div>`
    + `<div id="comp-lcjopl4u"><p>Fredagar</p><p>12:00-15:00 - 475 kr</p><p>16:00-19:00 - 525 kr</p></div>`;
  const section = read("brosarps-gastgifveri-spa", html);
  assert.deepEqual(weekOf(section)[0], [{ start: 720, end: 900, restricted: true, publicBookable: true }, { start: 960, end: 1140, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[4], [{ start: 720, end: 900, restricted: true, publicBookable: true }, { start: 960, end: 1140, restricted: true, publicBookable: true }]);
  assert.deepEqual(weekOf(section)[5], null);
  assert.deepEqual(weekOf(section)[6], null);
  for (const date of ["2026-12-31","2027-01-01","2027-01-02","2027-01-03","2027-01-04"]) {
    const renewed = parseRegistered(byId("brosarps-gastgifveri-spa"), html, undefined, date, stamp).sections[0];
    assert.deepEqual(weekOf(renewed), weekOf(section));
    assert.equal(renewed.hours[0].validFrom, undefined);
    assert.equal(renewed.hours[0].validTo, undefined);
  }
  const old = JSON.parse(JSON.stringify(byId("brosarps-gastgifveri-spa")));
  old.spaDayHours = { selector: "#comp-lcjo8gpc, #comp-lcjopl4u", week: [
    { from: 0, to: 3, pattern: "^Måndag [–-] torsdag\\s+([0-9:–-]+) [–-] \\d+ kr\\s+([0-9:–-]+) [–-] \\d+ kr" },
    { from: 4, to: 4, pattern: "^Fredagar\\s+([0-9:–-]+) [–-] \\d+ kr\\s+([0-9:–-]+) [–-] \\d+ kr" },
    { from: 5, to: 6, pattern: "^([0-9:–-]+), ([0-9:–-]+) eller ([0-9:–-]+) [–-] \\d+ kr\\s+([0-9:–-]+) [–-] \\d+ kr" },
  ] };
  assert.throws(() => parseRegistered(old, html, undefined, today, stamp),
    /Missing published spa opening hours/u);
});

test("Viitalize reads the contact-page hours even outside <p> elements", () => {
  const inParagraphs = `<p>Spa Måndag-Fredag 06.30-21.00</p><p>Spa och Gym 09.00-21.00 ( Lördag)</p>`
    + `<p>Spa &amp; Gym 09.00-19.00( Söndag)</p>`;
  const inDivs = `<div>Spa Måndag-Fredag 06.30-21.00</div><div>Spa och Gym 09.00-21.00 ( Lördag)</div>`
    + `<div>Spa &amp; Gym 09.00-19.00( Söndag)</div>`;
  for (const html of [inParagraphs, inDivs]) {
    const section = read("viitalize-spa-ulriksdal", html);
    assert.deepEqual(weekOf(section)[0], [{ start: 390, end: 1260 }]);
    assert.deepEqual(weekOf(section)[5], [{ start: 540, end: 1260 }]);
    assert.deepEqual(weekOf(section)[6], [{ start: 540, end: 1140 }]);
  }
});

test("Winery does not use former Daycation text as a current public admission decision", () => {
  const html = `<main><p>Tillgång till takterrass, rooftop pool och gym</p>`
    + `<p>Poolen är enbart till för gäster som bor på hotellet.</p></main>`;
  assert.throws(() => read("the-winery-hotel-rooftop-pool", html), /Unrecognized facility page/u);
});

test("Smögen publishes the ordinary week and the summer exceptions in every page shape", () => {
  const ordinary = `Smögens Hafvsbads spaavdelning har öppet sön-tors mellan kl 07.00 och 22.00, fre &amp; lör 07.00- 23.00`;
  const summer = `Sommaren v 27–v 32 Alla dagar 07:00–23:00`;
  const shapes = [
    `<p>${ordinary}. ${summer}</p>`,
    `<p>${ordinary}.<br>${summer}</p>`,
    `<p>${ordinary}<br>${summer}</p>`,
    `<p>${ordinary}.</p><p>${summer}</p>`,
    `<p>${ordinary}</p><p>${summer}</p>`,
  ];
  for (const html of shapes) {
    const section = read("smogens-hafvsbad", html);
    assert.deepEqual(weekOf(section)[0],
      [{ start: 420, end: 1320, restricted: true, note: "Förbokning krävs" }]);
    assert.deepEqual(weekOf(section)[5],
      [{ start: 420, end: 1380, restricted: true, note: "Förbokning krävs" }]);
    const summerException = section.exceptions.find(item => item.from === "2027-07-05");
    assert.deepEqual([summerException?.to, summerException?.intervals], ["2027-08-15",
      [{ start: 420, end: 1380, restricted: true, note: "Förbokning krävs" }]]);
  }
});

test("Hassela publishes weeks 49, 50 and the new week 51 table", () => {
  const facts = "<main><h1>Prislista Badpalatset Vintern 2026-2027</h1></main>";
  const hours = "<main><table>"
    + "<tr><th>Vecka 49 &amp; 50 – 4–6 och 11–13 december</th><th>Dag</th><th>Klockan</th></tr>"
    + "<tr><td>Bad</td><td>Fredag</td><td>15.00-18.00</td></tr>"
    + "<tr><td>Bad v. 49</td><td>Lördag–söndag</td><td>11.00-15.00</td></tr>"
    + "<tr><td>Bad v. 50</td><td>Lördag</td><td>11.00-18.00</td></tr>"
    + "<tr><td>Bad v. 50</td><td>Söndag</td><td>11.00-15.00</td></tr></table>"
    + "<table><tr><th>Vecka 51 lördag-söndag – 19–20 december</th><th>Dag</th><th>Klockan</th></tr>"
    + "<tr><td>Bad</td><td>Lördag–söndag</td><td>11.00-15.00</td></tr></table></main>";
  const section = read("hassela-badpalatset", hours, facts);
  assert.deepEqual(
    section.exceptions.filter(item => item.label === "Inomhusbad").map(item => [item.from, item.intervals[0].end]),
    [["2026-12-04", 1080], ["2026-12-11", 1080], ["2026-12-05", 900], ["2026-12-06", 900],
      ["2026-12-12", 1080], ["2026-12-13", 900], ["2026-12-19", 900], ["2026-12-20", 900]]);
  const now = new Date("2026-12-14T08:00:00Z");
  const next = parseRegistered(byId("hassela-badpalatset"), hours, facts, "2026-12-14", now.toISOString());
  const state = availability(next, now, true);
  assert.equal(state.kind, "opens");
  assert.equal(state.date, "2026-12-19");
  assert.equal(state.start, 660);
  const water = next.sections[0].hours.find(group => group.kind === "swim" && group.validFrom === "2026-12-19");
  assert.equal(water.validTo, "2026-12-20");
  assert.deepEqual(hoursFor(next.sections[0], water, "2026-12-19"), [{ start: 660, end: 900 }]);
  assert.equal(hoursFor(next.sections[0], water, "2026-12-18"), null);
  assert.equal(hoursFor(next.sections[0], water, "2027-01-02"), null);
  assert.equal(section.closure, undefined);
});
