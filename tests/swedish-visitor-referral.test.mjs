import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { city, parseSection } from "../scripts/stockholm.mjs";
import { hoursFor } from "../src/availability.ts";

const warm = venues.find(venue => venue.id === "valhallabadet-varmbadet");
const family = '<main><h1>Familjebad i varmbadet</h1><div class="rich-text">' +
  "<p>Minst en vuxen med max tre barn under sju år.</p><p>Ordinarie öppettider</p>" +
  "<p>Söndag 13 december kl. 12.00–15.00</p><p>Bassängtid en halvtimme därefter.</p></div></main>";
const referral = '<main><h1>Bassängträning i varmbadet</h1><p class="article-page__preamble">' +
  "Du som har fysisk aktivitet på recept (FaR) eller ett badintyg från legitimerad vårdpersonal är välkommen.</p>" +
  '<div class="rich-text"><p>Ändrade öppettider för remissbad V51–3 (14 december–22 januari)</p>' +
  "<p>Måndag kl. 09.00–13.00</p><p>Onsdag kl. 09.00–13.00</p><p>Fredag kl. 09.00–13.00</p>" +
  "<p>Bassängtid en halvtimme därefter.</p><p>Dagar med ändrade öppettider</p>" +
  "<p>Fredag 25/12 Juldagen Stängt</p><p>Fredag 1/1 Nyårsdagen Stängt</p>" +
  "<p>Onsdag 6/1 Trettondagen kl. 12.00–15.00</p><h3>Priser</h3></div></main>";

async function replay(date, referralPage, lastGood) {
  const sources = new Map([[warm.url, "<main></main>"], [warm.hoursUrl, family], [warm.referralHoursUrl, referralPage]]);
  const rows = await importRegistered(async url => {
    if (!sources.get(url)) throw new Error("Missing");
    return sources.get(url);
  }, async (_name, read) => {
    try { return await read(); } catch { return undefined; }
  }, lastGood && { facilities: [lastGood] }, date + "T03:00:00Z", date);
  return rows.find(facility => facility.id === warm.facilityId);
}

test("Varmbadet accepts a bounded referral-only timetable without inventing public or post-edition hours", async () => {
  const day = "2026-12-12";
  const facility = await replay(day, referral);
  const section = facility.sections.find(item => item.id === warm.id);
  const [schedule] = section.schedules;
  assert.equal(schedule.from, "2026-12-14");
  assert.equal(schedule.to, "2027-01-22");
  assert.equal(schedule.windows.length, 32);
  assert.ok(schedule.windows.every(window =>
    window.publicLanes === null && window.activities[0].includes("med FaR eller badintyg")));
  assert.ok(!schedule.windows.some(({ date }) => ["2026-12-25", "2027-01-01"].includes(date)));
  assert.deepEqual(schedule.windows.filter(({ date }) => date === "2027-01-06").map(({ start, end }) => [start, end]),
    [[720, 900], [720, 930]]);
  assert.equal(hoursFor(section, section.hours[0], "2026-12-14"), null);
  const schedules = f => f.sections.find(item => item.id === warm.id).schedules;
  assert.deepEqual(schedules(await replay(day, referral)), [schedule]);
  assert.deepEqual(schedules(await replay("2026-12-13", undefined, facility)), [schedule]);
  assert.deepEqual(schedules(await replay("2027-01-21", referral))[0].windows.map(({ date }) => date),
    ["2027-01-22", "2027-01-22"]);
  assert.deepEqual(schedules(await replay("2027-01-23", referral, facility)), []);
  for (const bad of [referral.replace("6/1", "27/1"), referral.replace("Onsdag 6/1", "Torsdag 6/1"),
    referral.replace("fysisk aktivitet på recept", "vanlig entré"), referral.replace("V51–3", "V50–3"),
    referral.replace("Måndag kl.", "Måndag 14/12 kl."),
    referral.replace("Fredag 1/1", "Fredag 25/12")]) {
    assert.deepEqual(schedules(await replay(day, bad)), []);
  }
});

test("Åkeshov reads named basin depths only from its own facility facts", () => {
  const item = { id: "akeshovs-simhall", name: "Åkeshovs simhall", environment: "indoor",
    url: city + "/trana-gymma-simma/akeshovs-simhall/" };
  const page = '<main><h1>Åkeshovs simhall</h1><p>Anläggningen är stängd för renovering.</p>' +
    "<h2>Fakta om anläggningen</h2><ul><li>25-metersbassäng 1: Djup 1,2–3,5 meter, temperatur 27 grader.</li>" +
    "<li>Undervisningsbassäng 2: Höj- och sänkbar från 0 till 1,8 meter, temperatur 29 grader.</li></ul>" +
    "<h2>En annan anläggning</h2><ul><li>Undervisningsbassäng 1: Djup 0,7–0,9 meter, temperatur 29 grader.</li></ul></main>";
  const stamp = "2026-12-12T03:00:00Z";
  const notes = (html, venue = item) => parseSection(html, venue, stamp).visit.notes.filter(note => /25-metersbassäng|Undervisningsbassäng/u.test(note));
  assert.deepEqual(notes(page), ["25-metersbassäng 1: Djup 1,2–3,5 meter.",
    "Undervisningsbassäng 2: Höj- och sänkbar från 0 till 1,8 meter."]);
  assert.deepEqual(notes(page.replace("</ul>", "<li>25-metersbassäng 1: Djup 1,2–1,8 meter, temperatur 27 grader.</li></ul>")),
    ["Undervisningsbassäng 2: Höj- och sänkbar från 0 till 1,8 meter."]);
  assert.deepEqual(notes(page, { ...item, url: city + "/trana-gymma-simma/annat/" }), []);
  const withAge = page.replace("</main>", '<div><h2>Öppettider</h2><button class="accordion-item__header">' +
    '<span class="accordion-item__title">Ordinarie öppettider</span></button><div class="accordion-item__body">' +
    "<ul><li>Observera att grund bassäng samt äventyrsbadet (för barn 0–6 år) alltid är öppen.</li></ul></div></div></main>");
  const visitor = parseSection(withAge, item, stamp);
  assert.ok(visitor.visit.notes.includes("Äventyrsbadet är avsett för barn 0–6 år."));
  assert.ok(!visitor.visit.notes.some(note => note.includes("alltid är öppen")));
  assert.ok(!parseSection(withAge.replace("Ordinarie öppettider", "Annan anläggning"), item, stamp)
    .visit.notes.includes("Äventyrsbadet är avsett för barn 0–6 år."));
});

test("Valhallabadet family swimming accepts the exact standalone bounded public edition", () => {
  const url = "https://gotevent.se/arenor/valhallabadet/varmbadet/familjebad/";
  const venue = warm;
  const page = '<link rel="canonical" href="' + url + '"><main><h1>Familjebad i varmbadet</h1><div class="rich-text">'
    + '<p>I varmbadet måste alla barn ha sällskap av minst en vuxen, som får ha med sig max tre barn. Alla medföljande barn ska vara under sju år.</p>'
    + '<h3>Ändrade öppettider för Familjebad V 51 - V 3 (14 december- 22 januari)</h3>'
    + '<p>Tisdag kl. 09.00 - 13.00<br>Torsdag kl. 09.00 - 13.00</p><p>Bassängtid en halvtimme därefter.</p>'
    + '<h3>Dagar med ändrade öppettider</h3><p>Torsdag 24/12 Julafton Stängt</p><h3>Priser</h3><p>100 kronor.</p></div></main>';
  const one = parseRegistered(venue, page, undefined, "2026-12-16", "2026-12-16T12:09:00Z").sections[0];
  const [bath, entry] = one.hours;
  assert.deepEqual(hoursFor(one,bath,"2026-12-22"),[{start:540,end:810}]);
  assert.deepEqual(hoursFor(one,entry,"2026-12-22"),[{start:540,end:780}]);
  assert.deepEqual(hoursFor(one,bath,"2026-12-24"),[]);
  assert.equal(hoursFor(one,bath,"2027-01-23"),null);
});
