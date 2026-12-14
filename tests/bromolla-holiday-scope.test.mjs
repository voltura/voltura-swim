import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(item => item.id === "bromolla-simhall");
const date = "2026-12-13";
const fixture = `<link rel="canonical" href="https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/">
<main id="content"><article><div class="content-text fl100"><h2>Julens öppettider</h2>
<p>23/12 Stängt<br>24/12 Stängt<br>25/12 Stängt<br>26/12 Stängt<br>27/12 15-18.30<br>
29/12 7-8.30, <strong>9-12</strong> och 15-19<br>
30/12 <strong>9-12 </strong>och 15-20.30 (eftermiddagstid från 16 år)<br>31/12 Stängt</p>
<p>1/1 Stängt<br>2/1 9-12.30<br>3/1 15-18.30<br>5/1 7-8.30, <strong>9-12</strong> och 15-17.30<br>
6/1 Stängt<br>7/1 7-8.30, <strong>9-12</strong> och 15-19<br>8/1 <strong>9-12</strong> och 15-19.30</p>
<p>Fetmarkerad text = Hinderbana i vattnet. Då finns det inga motionsbanor.</p>
<p>Öppettider simhallen</p><p>Måndag: Stängt<br>Tisdag: 7–8.30, 15–19<br>Onsdag: 15–20.30 Vuxensim från 16 år<br>
Torsdag: 7–8.30, 15–19<br>Fredag: 15–19.30 inga motionsbanor<br>Lördag: 9–12.30<br>Söndag: 15–18.30</p>
<h2>Öppettider styrketräningen</h2><p>Måndag: Stängt<br>Tisdag: 7–19<br>Onsdag: 10–20<br>
Torsdag: 7–19<br>Fredag: 10–19<br>Lördag: 9–13<br>Söndag: 15–19</p></div></article></main>
<footer>Sidan senast uppdaterad: den 11 December 2026</footer>`;
const run = (html, day = date, previous) => parseRegistered(venue, html, html, day, day + "T10:00:00Z", undefined, previous).sections[0];

test("Bromölla keeps holiday leisure, lap swimming and age eligibility separate", () => {
  const section = run(fixture);
  const rows = day => section.exceptions.filter(x => x.from === day);
  assert.equal(section.exceptions.length, 30);
  assert.equal(section.exceptions.some(row => row.kind === "gym"), false);
  assert.ok(section.hours.some(row => row.kind === "gym"));
  assert.deepEqual(rows("2026-12-23").map(x => x.intervals), [[], []]);
  assert.deepEqual(rows("2026-12-30").map(x => x.intervals), [
    [{ start: 540, end: 720, note: "Hinderbana" }, { start: 900, end: 1230, restricted: true, note: "16-årsgräns" }],
    [{ start: 900, end: 1230, restricted: true, note: "16-årsgräns" }],
  ]);
  assert.deepEqual(rows("2027-01-08").find(x => x.label === "Motionssim").intervals, [{ start: 900, end: 1170 }]);
  assert.equal(run(fixture, "2027-01-09").exceptions.length, 0);
  assert.throws(() => run(fixture.replace("11 December 2026", "11 December 2025")), /Christmas edition/);
  assert.throws(() => run(fixture.replace("1/1 Stängt<br>", "")), /Incomplete Bromölla/);
  assert.throws(() => run(fixture.replace("Julens öppettider", "Julens"), date, section), /Missing Bromölla Christmas timetable/);
});
