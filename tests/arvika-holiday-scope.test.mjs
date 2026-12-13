import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "arvika-simhall");
const date = "2026-12-13";
const names = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const ordinary = names.map(name => name + ": klockan 06.15–19.00").join("<br>");
const holiday = [
  "Onsdag 23 december: klockan 8.00-19.00", "Julafton: Stängt", "Juldagen: Stängt",
  "Annandag jul: klockan 11.00-15.00", "Söndag 27 december: klockan 12.00-16.00",
  "Måndag 28 december: klockan 8.00–19.00", "Tisdag 29 december: klockan 6.15–19.++",
  "Onsdag 30 december: klockan 8.00 –19.00", "Nyårsafton: Stängt",
  "Nyårsdagen: Stängt", "Lördag 2 januari: klockan 11.00–15.00", "Söndag 3 januari: klockan 12.00–16.00",
  "Måndag 4 januari: klockan 8.00–19.00", "Trettondagsafton: klockan 6.15–19.00", "Trettondagen: klockan 11.00–15.00",
].join("<br>");
const fixture = `<main><div id="svid12_14c7656a19545ea075f38960"><div class="sv-text-portlet-content">
<h2 id="h-Avvikandeoppettider">Avvikande öppettider</h2><p class="normal">17 december öppnar simhallen klockan 16.00</p>
<p class="normal">${holiday}</p><h2 id="h-Ordinarieoppettider">Ordinarie öppettider</h2><p>${ordinary}</p>
<p>Morgonsim med månads-, halvårs-, eller helårskort. Receptionen är bemannad från kl. 8.00.</p>
<p>Simhallen har stängt julafton, juldagen, nyårsafton, nyårsdagen och sommar vecka 26–32.</p>
<p>Simhallen har öppet kl 11.00–15.00 på annandag jul och trettondag jul.</p>
<time datetime="2026-12-10T09:03:39+01:00">10 december 2026</time></div></div></main>`;
const run = html => parseRegistered(venue, html, html, date, date + "T10:00:00Z").sections[0];

test("Arvika respects the Dec 17 late opening without guessing Dec 29's malformed close", () => {
  const x = run(fixture);
  const rows = new Map(x.exceptions.map(o => [o.from, o]));
  assert.deepEqual(rows.get("2026-12-17").intervals, [{ start: 960, end: 1140 }]);
  assert.deepEqual(rows.get("2026-12-24").intervals, []);
  assert.equal(rows.get("2026-12-29").unconfirmed, true);
  assert.match(x.notices.find(o => o.from === "2026-12-29").text, /06:15/);
  assert.equal(rows.get("2027-01-05").intervals[0].restricted, true);
  const corrected = run(fixture.replace("19.++", "18.00"));
  assert.equal(corrected.exceptions.filter(o => o.from === "2026-12-29")[0].intervals.at(-1).end, 1080);
  assert.throws(() => run(fixture.replace("Onsdag 23 december", "Fredag 23 december")), /weekday/);
});

test("Arvika preserves an already-started Christmas edition if its holiday section disappears", () => {
  const before = run(fixture.replace("19.++", "18.00"));
  const ordinaryOnly = fixture.replace(/<h2 id="h-Avvikandeoppettider">[\s\S]*?(?=<h2 id="h-Ordinarieoppettider">)/u, "");
  const replay = day => parseRegistered(venue, ordinaryOnly, ordinaryOnly, day, day + "T10:00:00Z", undefined, before);
  assert.throws(() => replay("2026-12-24"), /Missing Arvika Christmas timetable/u);
  assert.throws(() => replay("2026-12-30"), /Missing Arvika Christmas timetable/u);
  assert.doesNotThrow(() => replay("2027-01-07"));
});
