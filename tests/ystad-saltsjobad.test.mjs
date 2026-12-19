
import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import admissions from "../data/admission-sources.json" with { type: "json" };
import english from "../data/catalogue-english.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { importRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "ystad-saltsjobad");
const index = "https://booking.ysb.se/sv/extras";
const offerIndex = "https://booking.ysb.se/se/standalone-extras";
const offer = prefix => venue.visitPages.find(page => page.url.startsWith("https://booking.ysb.se/se/extras/" + prefix)).url;
const club = offer("029ccb1f"), creek = offer("b049c3a4"), newYear = offer("65b167c3");

const offerHtml = (name, lines) => '<main><div><h1>' + name + '</h1><br>' + lines.join("<br>") + '</div></main>';
const listing = (...urls) => '<main>' + urls.map(url => '<a href="' + new URL(url).pathname + '">Offer</a>').join("") + '</main>';
const clubHtml = offerHtml("Pool Club Entré", [
  "Uppvärmda pooler, jacuzzi, bastu, kallbad, isvak och öppna brasor.",
  "POOL CLUB DAY", "• Lido Club & Spa kl. 12:00-15:00",
  "• Gym & anslutande gruppträningspass i mån av plats", "• Lån av morgonrock, tofflor och handduk",
  "POOL CLUB EVENING", "• Lido Club & Spa kl. 20:00-23:15",
  "Utomhuspoolen på innergården inkluderas inte under sommarperioden 16 Juni till 17 augusti.",
]);
const creekHtml = offerHtml("The Creek Experience Day 10:00 - 16:00", [
  "Ordinarie pris från 995 SEK/person.", "Inkluderar:", "• Lido Club & Spa kl. 10:00 - 16:00. (Utomhuspoolen på innergården inkluderas inte under sommarperioden 16 Juni till 17 augusti.)",
  "• Bowl (välj ditt protein på plats) till lunch från klockan 13:00.",
  "• Sparitualen - The Creek Experience 120 minuter. Tid tilldelas vid ankomst",
  "• Bokningsbart måndag-söndag.",
]);
const newYearHtml = offerHtml("New Year's - Pool Club Edition", [
  "Cheers to 2027!", "Inkluderar:", "- Lido Club & Spa klockan 20:30-00:30",
  "Det är ej möjligt att ta emot drop in-gäster.",
]);
const pages = new Map([
  [venue.url, "<main><h1>Lido Club &amp; Spa</h1><p>Bastu, jacuzzi, gym och Seaview Relax.</p></main>"],
  [venue.hoursUrl, "<main><h1>Dagspa på Ystad Saltsjöbad</h1></main>"],
  [index, listing(club, creek, newYear)], [offerIndex, listing(club, creek, newYear)], [club, clubHtml], [creek, creekHtml], [newYear, newYearHtml],
]);
const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };
const run = async (fixtures, today = "2026-12-19", prior) => {
  const read = async url => {
    if (!fixtures.has(url)) throw Error("No fixture");
    return fixtures.get(url);
  };
  const stamp = today + "T12:00:00Z";
  const updated = (await importRegistered(read, trySource, prior && { facilities: [prior] }, stamp, today)).find(f => f.id === venue.id);
  await refreshAdmission([updated], admissions, new Map(), read, trySource, stamp, today);
  return updated;
};

test("Ystad shows publicly listed pass windows, scoped terms and the correct booking link without inventing weekly hours", async () => {
  const [section] = (await run(pages)).sections;
  assert.equal(section.booking[0].url, index);
  assert.equal(section.admission[0].url, index);
  assert.deepEqual(section.admission[0].prices, []);
  assert.deepEqual(section.hours, []);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.notEqual(section.reservationOnly, true);
  assert.equal(section.amenities.relaxArea.source.url, venue.url);
  assert.equal(section.photos.length, 3);
  assert.equal(section.photos[0].cover, true);
  assert.ok(section.photos.every(photo => !/rooftop/i.test(photo.url)));
  assert.equal(section.photos[0].url, "https://media.essgroup.se/ystad/media/Spa-Ystad-Saltsjobad-Ystad.webp");
  for (const match of [/12–15/u, /20–23.15/u, /10.00–16.00/u, /995 kr/u, /ingår inte i The Creek Experience Day 16 juni–17 augusti/u, /kallbad och isvak/u, /gym och gruppträning i mån/u, /16 juni–17 augusti/u, /inte emot drop-in/u]) {
    const found = section.visit.notes.find(note => match.test(note));
    assert.ok(found, String(match));
    assert.ok(english[found], found);
  }
  assert.ok(section.visit.links.some(link => link.url === creek));
});

test("Ystad retires unlisted passes and expired New Year terms; failed fetch retains last verified notes", async () => {
  const prior = await run(pages);
  const unreadable = new Map(pages);
  unreadable.delete(creek);
  assert.ok((await run(unreadable, "2026-12-20", prior)).sections[0].visit.notes.some(note => note.includes("995 kr")));
  const retired = new Map(pages);
  retired.set(offerIndex, listing(club, newYear));
  const [section] = (await run(retired, "2027-01-01", prior)).sections;
  assert.ok(!section.visit.notes.some(note => /995 kr|nyårsafton|ingår inte i The Creek Experience Day/iu.test(note)));
  assert.ok(!section.visit.links.some(link => link.url === creek || link.url === newYear));
  assert.deepEqual(section.hours, []);
});
