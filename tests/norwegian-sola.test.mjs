import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { solaPools } from "../scripts/norwegian-sola-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

const [solabadet, tananger, dysjaland] = solaPools;
const ids = solaPools.map(p => p.id);
const evening = "<li>Familiebading klokken 17.00 – 19.00. Kassen stenger 18.00.</li><li>Voksensvømming klokken 19.00 – 21.00. Kassen stenger 20.00.</li>";
const adult = "<li>Svømmedyktige kan delta i timer for voksne fra fylte 16 år eller 10. klasse.</li>";
const timetable = entries => "<div><table><tr><th>Pulje</th><th>Tidsrom</th><th>Hvem</th></tr>" +
  entries.map(([time, scope], i) => `<tr><td>${i + 1}</td><td>${time}</td><td>${scope}</td></tr>`).join("") + "</table></div>";
const sole = `<main><h1>Solabadet</h1><p>Billetter kjøpes i resepsjonen. Du får utdelt et armbånd som brukes både til adgangsporten og til å låse garderobeskapet.</p>
<h3>Mandag, onsdag og fredag</h3><p>Kl. 06:00–14:00</p><p>To baner i konkurransebassenget er åpne for trening.</p>
<p>Skolene bruker svømmehallen på dagtid, og vil bruke resten av svømmehallen i dette tidsrommet.</p>
${timetable([["15:30–17:00", "Familie"], ["17:30–19:00", "Familie"], ["19:30–21:00", "Voksne"]])}
<h3>Tirsdag og torsdag</h3><p>Tirsdag og torsdag er stengt for publikumsbading.</p>
<h3>Lørdag og søndag</h3>${timetable([["10:00–11:30", "Familie"], ["12:00–13:30", "Familie"], ["14:00–15:30", "Familie"], ["16:00–17:30", "Voksne"]])}
<div><table><tr><th>Billettype</th><th>Pris</th></tr><tr><td>Enkeltbillett</td><td>85</td></tr></table></div></main>`;
const htmls = new Map([
  [solabadet, sole],
  [tananger, `<main><h1>Tananger svømmehall</h1><p>Tananger svømmehall har åpent for bading torsdager.</p>
<h3>Torsdag</h3><ul>${evening}</ul><h2>Booking</h2><a href="https://ticketco.example/stale">Bestill</a><ul>${adult}</ul></main>`],
  [dysjaland, `<main><h1>Dysjalandshallen</h1><p>Dysjalandshallen har åpent for bading tirsdager og lørdager.</p>
<h3>Tirsdag</h3><ul>${evening}</ul><h3>Lørdag</h3><ul><li>Familiebading klokken 12.00 – 14.00. Kassen stenger 13.00.</li></ul>
<h2>Booking</h2><ul>${adult}</ul></main>`],
]);
const response = body => new Response(body, { headers: { "content-type": "text/html" } });
const getByUrl = url => solaPools.find(entry => entry.url(entry.id) === url);
const scope = (snapshot, entry) => snapshot.facilities.find(f => f.id === entry.id).sections[0];
const edges = slots => slots?.map(({ start, end, restricted }) => [start, end, Boolean(restricted)]);
const windows = (section, kind, day) => edges(hoursFor(section, section.hours.find(g => g.kind === kind), day));
const readCatalogue = async () => {
  const c = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  c.facilities = c.facilities.filter(v => ids.includes(v.id));
  assert.equal(c.facilities.length, 3);
  return c;
};
const options = { now: new Date("2026-12-10T20:00:00Z"), report() {}, fetchImpl: async url => response(htmls.get(getByUrl(url))) };

test("Sola refresh reflects family, adults and actual ticket gates without changing festive exceptions", async () => {
  const old = await readCatalogue();
  const refreshed = await refreshNordicCatalogue(old, options);
  for (const venue of solaPools) {
    const section = scope(refreshed, venue);
    assert.equal(section.sources.hours.checkedAt, options.now.toISOString());
    assert.deepEqual(section.exceptions, scope(old, venue).exceptions);
    assert.deepEqual(section.visit.links, scope(old, venue).visit.links);
    assert.equal(hoursFor(section, section.hours[0], "2026-12-26"), null);
    assert.equal(hoursFor(section, section.hours[0], "2027-01-01"), null);
  }
  const sola = scope(refreshed, solabadet);
  assert.deepEqual(windows(sola, "swim", "2026-12-14"), [[930, 1020, false], [1050, 1140, false], [1170, 1260, true]]);
  assert.deepEqual(windows(sola, "swim", "2026-12-15"), []);
  assert.deepEqual(windows(sola, "swim", "2026-12-19"), [[600, 690, false], [720, 810, false], [840, 930, false], [960, 1050, true]]);
  assert.equal(sola.hours.some(group => group.kind === "entry"), false);
  assert.match(sola.visit.notes.join(" "), /Adgang uten avtale er ikke bekreftet/u);
  assert.doesNotMatch(sola.visit.notes.join(" "), /to baner åpne for publikum/u);
  for (const [venue, date] of [[tananger, "2026-12-17"], [dysjaland, "2026-12-15"]]) {
    const section = scope(refreshed, venue);
    assert.deepEqual(windows(section, "swim", date), [[1020, 1140, false], [1140, 1260, true]]);
    assert.deepEqual(windows(section, "entry", date), [[1020, 1080, false], [1140, 1200, true]]);
    assert.deepEqual(edges(publicHoursFor(section, section.hours[0], date)), [[1020, 1080, false], [1140, 1200, true]]);
  }
  assert.deepEqual(windows(scope(refreshed, dysjaland), "entry", "2026-12-19"), [[720, 780, false]]);
});

test("Sola refresh keeps the complete last-good record on a fetch failure or changed scope", async () => {
  const good = await refreshNordicCatalogue(await readCatalogue(), options);
  const now = new Date("2026-12-10T21:00:00Z");
  const retry = await refreshNordicCatalogue(good, { ...options, now, fetchImpl: async url => {
    const venue = getByUrl(url);
    if (venue === solabadet) return new Response("Not found", { status: 404 });
    const html = htmls.get(venue);
    return response(venue === tananger ? html.replace("Kassen stenger 20.00.", "Kassen stenger 20.30.") : html);
  } });
  assert.deepEqual(scope(retry, solabadet), scope(good, solabadet));
  assert.deepEqual(scope(retry, tananger), scope(good, tananger));
  assert.equal(scope(retry, dysjaland).sources.hours.checkedAt, now.toISOString());
});
