import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import { gallery, facilityThumbnails } from "../src/photos.ts";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const venue = venues.find(item => item.id === "kallis-helsingborg");
const ordinary = ["Måndag: 09.00–20.00", "Tisdag: 09.00–20.00", "Onsdag: 09.00–20.00",
  "Torsdag: 09.00–20.00", "Fredag: 09.00–18.00 (sista insläpp klockan 17.30)", "Lördag: 09.00–18.00", "Söndag: 09.00–18.00"];
const lead = "<p>Entré stänger en timme innan kallbadhuset stänger.</p>";
const holiday = "<h2>Öppettider under jul och nyår</h2>" + lead + "<p>"
  + "Onsdag 23 december: 09.00–18.00<br>Julafton, torsdag 24 december: 09.00–13.00<br>"
  + "Juldagen, fredag 25 december: stängt<br>Annandag jul, lördag 26 december: 09.00–18.00<br>"
  + "Söndag 27 december: 09.00–18.00<br>Måndag 28 december: 09.00–20.00<br>Tisdag 29 december: 09.00–20.00<br>"
  + "Onsdag 30 december: 09.00–20.00<br>Torsdag 31 december: 09.00–15.00<br>"
  + "Nyårsdagen, fredag 1 januari: stängt, men Pålsjöbaden har öppet 09.00–15.00. Välkommen dit!<br>"
  + "Måndag 11 januari: stängt på grund av byte av mjukfog. Pålsjöbaden har öppet, välkommen dit.</p>";
const page = '<link rel="canonical" href="' + venue.url + '"><meta property="article:modified_time" content="2026-12-11T14:22:16Z">'
  + "<main><h1>Kallis</h1>" + holiday + "<h2>Ordinarie öppettider</h2><p>" + ordinary.join("<br>") + "</p>" + lead + "</main>";
const parse = (html, prior) => parseRegistered(venue, html, undefined, "2026-12-13", "2026-12-13T12:43:00Z", undefined, prior);

test("Kallis imports ordinary and holiday entry separately and shows its credited venue cover", () => {
  const facility = parse(page);
  const section = facility.sections[0];
  const [swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-18"), [{ start: 540, end: 1080 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-18"), [{ start: 540, end: 1050 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), [{ start: 540, end: 780 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-24"), [{ start: 540, end: 720 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), []);
  assert.deepEqual(hoursFor(section, entry, "2027-01-11"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-12"), [{ start: 540, end: 1200 }]);
  applyReviewedPhotos([facility]);
  assert.equal(gallery(facility).length, 1);
  const cover = facilityThumbnails([facility]).get(facility.id);
  assert.equal(cover?.credit, "Guillaume Baviere");
  assert.equal(cover.license?.name, "CC BY 2.0");
});

test("Kallis refuses wrong sources and withdrawn dated evidence instead of guessing hours", () => {
  const section = parse(page).sections[0];
  assert.throws(() => parse(page.replace("<h1>Kallis</h1>", "<h1>Pålsjöbaden</h1>")), /Unrecognized Kallis/u);
  assert.throws(() => parse(page.replace(holiday, ""), section), /Unverified Kallis timetable withdrawal/u);
  assert.throws(() => parse(page.replace("torsdag 24", "fredag 24")), /Ambiguous Kallis holiday date/u);
});
