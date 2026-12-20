import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const lookup = id => venues.find(venue => venue.id === id);
const clock = "2026-12-16";
const stamp = clock + "T12:00:00Z";
const page = (venue, title, body) => `<head><link rel="canonical" href="${venue.hoursUrl ?? venue.url}"></head>
  <main><article id="article"><h1 id="page-title">${title}</h1></article>${body}</main>`;
const accord = (title, body) => `<div class="c-accordion__section">
  <span class="c-accordion__button-column">${title}</span><div class="c-accordion__content">${body}</div></div>`;

test("Kustparksbadet restores bounded ordinary hours, with separate swim activities and no inferred holiday hours", () => {
  const venue = lookup("kustparksbadet");
  const html = `<title>Simhallen | Gotlands IdrottsCenter</title><div id="block_84075934_text_content"><p>
   Välkommen till Kustparksbadet.<br>ÖPPET I JUL- OCH NYÅRSHELGEN:<br>
   OBS! 23 dec - Motionssim 9-10, Bad och lek 10-12<br>24-26 dec - Stängt<br>
   27-30 dec - Öppet som vanligt (se nedan)<br>Nyårsafton och nyårsdagen - Stängt<br>
   3-5 jan - Öppet som vanligt (se nedan)<br>6 jan - Stängt<br>Badets ordinarie öppettider:<br>
   Tisdag: Motionssim kl. 07.00-09.00, 15.00-17.00 Bad &amp; lek kl. 17.00-19.00<br>
   Onsdag: Motionssim kl. 15.00-16.00 Bad &amp; lek kl. 16.00-18.00<br>
   Fredag: Motionssim kl. 07.00-09.00, 15.00-17.00 Bad &amp; lek kl. 17.00-19.00<br>
   Söndag: Bad &amp; lek kl. 11.00-15.00 Motionssim kl. 15.00-16.00</p></div>`;
  const prior = { sources: {}, hours: [{ label: "Simhall", kind: "swim", validFrom: "2026-08-17", validTo: "2027-05-30",
    source: { url: venue.url, checkedAt: "2026-12-03T19:24:21Z" } }] };
  const parse = (input, date = clock, old = prior) =>
    parseRegistered(venue, input, input, date, stamp, undefined, old).sections[0];
  const section = parse(html);
  assert.equal(section.hours[0].validTo, "2027-05-30");
  assert.deepEqual(section.hours[0].week[1].map(({ note }) => note), ["Motionssim", "Motionssim", "Bad & lek"]);
  assert.deepEqual(section.exceptions.find(x => x.from === "2026-12-23").intervals,
    [{ start: 540, end: 600, note: "Motionssim" }, { start: 600, end: 720, note: "Bad & lek" }]);
  assert.equal(section.exceptions.find(x => x.from === "2027-01-02").unconfirmed, true);
  assert.equal(section.exceptions.filter(x => x.intervals?.length === 0).length, 6);
  assert.equal(parse(html, "2027-01-07").exceptions.length, 0);
  assert.throws(() => parse(html, "2027-06-01"), /Missing verified Kustparksbadet/u);
  assert.throws(() => parse(html.replace("6 jan - Stängt", "6 jan - öppet"), clock), /Changed Kustparksbadet/u);
  assert.throws(() => parse(html.replace("Kustparksbadet.", "Ett annat bad.")), /Missing verified Kustparksbadet/u);
});

test("Skönvikshallen applies only its verified 2026–27 holiday edition", () => {
  const venue = lookup("skonvikshallen");
  const html = page(venue, "Simhall och bastu", `<span class="c-signature__updated"><time class="c-date" datetime="2026-12-15T10:05:15"></time></span>
    ${accord("Avvikande öppettider", `<h2>Öppettider under jul och nyår</h2><h3>Skönvikshallen</h3><p>
    23 december kl. 15.00-18.00<br>24-26 december STÄNGT<br>27 december kl. 09.00-15.00<br>28 december STÄNGT<br>
    29 december kl. 12.00-20.00 och morgonsim kl. 06.15-07.30<br>30 december kl. 12.00-18.00<br>
    31 december – 1 januari STÄNGT<br>2-3 januari kl. 09.00-15.00<br>4 januari STÄNGT<br>
    5 januari kl. 12.00-18.00 och morgonsim kl. 06.15-07.30<br>6 januari STÄNGT<br>Från 7 januari gäller ordinarie öppettider</p>
    <h3>Skönviks varmbad</h3><p>Se passbokningen.</p>`)}
    <h2>Öppettider bad</h2><ul><li>Tisdag kl. 15.00-20.00</li></ul>`);
  const parse = (input, date = clock, old) => parseRegistered(venue, input, input, date, stamp, undefined, old).sections[0];
  const section = parse(html);
  const updated = html.replace("2026-12-15T10:05:15", "2026-12-18T10:51:20");
  assert.deepEqual(parse(updated, "2026-12-20", section).exceptions, section.exceptions);
  assert.throws(() => parse(updated.replace("Öppettider under jul och nyår", "Jultider"), "2026-12-20", section),
    /holiday edition/u);
  assert.deepEqual(section.pools.map(pool => pool.width), [12, 6]);
  assert.equal(section.exceptions.length, 11);
  assert.deepEqual(section.exceptions.find(x => x.from === "2026-12-31").intervals, []);
  assert.deepEqual(section.exceptions.find(x => x.from === "2027-01-05").intervals,
    [{ start: 375, end: 450, note: "Morgonsim" }, { start: 720, end: 1080 }]);
  assert.equal(parse(html, "2027-01-07").exceptions.length, 0);
  assert.throws(() => parse(html.replace("2026-12-15T", "2025-12-15T")), /holiday edition/u);
  assert.throws(() => parse(html.replace("24-26 december STÄNGT", "24 december STÄNGT")), /holiday edition/u);
});

test("Höör reads public swim and single-visit admissions, not reception, lessons or memberships", async () => {
  const id = "hoors-bad-och-sportcentrum";
  const venue = lookup(id);
  const rest = "Tisdag: 06.30-10.00 och 14.00-20.00<br>Torsdag: 06.30-10.00 och 14.00-20.00<br>Fredag: 14.00-18.00<br>Lördag: 09.00-15.00<br>Söndag: 09.00-15.00";
  const html = page(venue, "Öppettider", `<time>15 december, 2026</time>
    ${accord("Simhallen", `<p>Måndag: 06.30-08.30<br>Onsdag: 06.30-08.30 och 14.00-20.00<br>${rest}</p>`)}
    ${accord("Upplevelsedelen", `<p>Måndag: Stängd<br>Onsdag: 14.00-20.00<br>${rest}</p>`)}
    ${accord("Receptionen", "<p>Onsdag: 14.00-19.00</p>")}
    ${accord("Avvikande öppettider", "<p>Onsdagen 16/12: Öppnar 15:00 på grund av jullunch för personalen, vi har öppet som vanligt på morgonen mellan 06.30 – 08.30.</p><p>Tisdag 22/12 06.30 – 20.00<br>Julafton 24/12 Stängt</p>")}
    ${accord("Bokade tider i simhallen", "<p>Tisdag: 10.00-11.00 Skolsim</p>")}`);
  const f = parseRegistered(venue, html, html, clock, stamp);
  assert.deepEqual(f.sections[0].hours.map(g => g.label), ["Simhallen", "Upplevelsedelen"]);
  assert.deepEqual(f.sections[0].exceptions.filter(x => x.from === clock).map(x => x.intervals), [
    [{ start: 390, end: 510 }, { start: 900, end: 1200 }], [{ start: 900, end: 1200 }],
  ]);
  assert.deepEqual(f.sections[0].exceptions.find(x => x.from === "2026-12-22").intervals, [{ start: 390, end: 1200 }]);
  const valid = ["Barn 3-17 år: 50 kronor", "Vuxen från 18 år: 70 kronor", "Senior och student: 60 kronor",
    "Grupp 1: 120 kronor", "Grupp 2: 190 kronor"];
  const prices = `<main>${accord("Enstaka besök", "<ul>" + valid.map(line => "<li>" + line + "</li>").join("") + "</ul>")}
    ${accord("Medlemskap", "<ul><li>Vuxen från 18 år: 1800 kronor</li></ul>")}</main>`;
  const candidate = [structuredClone(f)];
  const safe = async (_label, apply) => {
    try { return await apply(); }
    catch (error) {
      if (error.message !== "Missing verified admission content") throw error;
    }
  };
  await refreshAdmission(candidate, admission, new Map(), async () => prices, safe, stamp, clock);
  assert.deepEqual(candidate[0].sections[0].admission[0].prices, valid);
  const next = [structuredClone(f)];
  await refreshAdmission(next, admission, new Map([[id, candidate[0].sections[0]]]),
    async () => "<main><p>Page changed</p></main>", safe, "2026-12-17T12:00:00Z", "2026-12-17");
  assert.deepEqual(next[0].sections[0].admission, candidate[0].sections[0].admission);
});
