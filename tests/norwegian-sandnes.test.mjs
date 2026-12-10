import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sandnesPools } from "../scripts/norwegian-sandnes-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const table = rows => "<figure><table>" + rows.map(row => "<tr>" + row.map(cell => "<td>" + cell + "</td>").join("") + "</tr>").join("") + "</table></figure>";
const page = (title, items) => '<main id="maincontent"><div class="aim-ssr-content"><article class="aim-ssr-article"><h1>' +
  title + "</h1>" + items + table([["Voksen", "85"]]) + "</article></div></main>";
const [giske, forsand, riska, austratt] = sandnesPools;
const htmls = new Map([
  [giske.id, page("Giske svømmehall", table([
    ["Dag", "Publikumssvømming - Morgenbad", "Publikumssvømming"],
    ["Mandag", "", "18:00-21:30"], ["Tirsdag", "", ""], ["Onsdag", "", "16:00-20:00"],
    ["Torsdag", "", ""], ["Fredag", "", "16:00-20:00"], ["Lørdag", "07:00-09:00", "09:00-14:00"],
    ["Søndag", "07:00-09:00", "09:00-14:00"],
  ]) + "<h3>Viktig informasjon</h3><ul><li>Etter kl. 19:00 er svømming og bruk av badstue kun for voksne.</li><li>Billettsalg avsluttes 30 minutter før stengetid.</li></ul>")],
  [forsand.id, page("Forsand svømmehall", table([
    ["Dag", "Tidspunkt", "Aktivitet"], ["Tirsdag", "17:00 - 20:00", "Offentlig bading"],
    ["Onsdag", "17:00 - 18:30", "Bading for personer med nedsatt funksjonsevne"],
    ["Onsdag", "18:30 - 20:00", "Voksenbading (over 18 år) + senior (over 50 år)"],
    ["Torsdag", "17:00 - 20:00", "Offentlig bading"], ["Fredag", "17:00 - 20:00", "Offentlig bading"],
    ["Søndag", "12:00 - 16:00", "Offentlig bading"],
  ]))],
  [riska.id, page("Riska svømmehall", table([
    ["Dag", "Morgenbad", "Offentlig bading", "Kun voksne (18+)", "Familiebading"],
    ...["Tirsdag", "Onsdag", "Torsdag"].map(day => [day, "", "17:00 - 19:00", "19:00 - 20:15", ""]),
    ["Fredag", "", "17:00 - 19:00", "", ""], ["Lørdag", "08:30 - 10:00", "", "", "12:00 - 14:30"],
    ["Søndag", "", "", "", "14:00 - 16:30"],
  ]) + "<p>Ved morgenbad må barn må ha følge med en voksen.</p>")],
  [austratt.id, page("Austrått svømmehall", `<p>Svømmehallen brukes til skoleundervisning, helsetjenester (ergoterapi og fysioterapi), trening i regi Sandnes svømme- og livredningsklubb og til publikumsbading. Svømmehallen brukes også til konkurranser og svømmestevner.</p>
 <h3>Mandag til fredag</h3><p>Svømmehallen er åpen kl. 06.00–21.30.</p><p>Svømmehallen er stengt hver mandag kl. 14.00–16.00.</p>
 <p>På hverdager må alle være ute av bassengene 30 minutter før stengetid og ute av dusjene 15 minutter før stengetid.</p>
 <h3>Puljesystem i helgene</h3><p>Pulje 1: kl. 10.00–11.30<br>Pulje 2: kl. 12.00–13.30, med hinderløype<br>Pulje 3: kl. 14.00–15.30, med hinderløype<br>Pulje 4: kl. 16.00–18.30</p>
 <p>Du kan komme inn etter at puljen har startet dersom det fortsatt er ledig kapasitet. Alle må være ute av garderobene når puljen avsluttes.</p>`)],
]);
const now = new Date("2026-12-10T23:10:00Z");
const venueForUrl = url => sandnesPools.find(venue => venue.url(venue.id) === url);
const response = body => new Response(body, { headers: { "content-type": "text/html" } });
const get = (snapshot, venue) => snapshot.facilities.find(f => f.id === venue.id).sections[0];
const edges = slots => slots?.map(({ start, end, restricted }) => [start, end, Boolean(restricted)]) ?? null;
const windows = (section, date) => edges(hoursFor(section, section.hours[0], date));
const seed = async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  catalogue.facilities = catalogue.facilities.filter(f => htmls.has(f.id));
  assert.equal(catalogue.facilities.length, 4);
  return catalogue;
};
const baseOptions = { now, report() {}, fetchImpl: async url => response(htmls.get(venueForUrl(url).id)) };

test("Sandnes grouped refresh distinguishes activity scopes and does not infer a holiday or ticket cutoff", async () => {
  const refreshed = await refreshNordicCatalogue(await seed(), baseOptions);
  for (const venue of sandnesPools) {
    const section = get(refreshed, venue);
    assert.equal(section.sources.hours.checkedAt, now.toISOString());
    assert.deepEqual(section.hours.map(group => group.kind), ["swim"]);
    assert.equal(section.hours[0].poolLength, undefined);
    assert.equal(windows(section, "2026-12-24"), null);
    assert.equal(windows(section, "2027-01-01"), null);
    assert.equal(windows(section, "2027-01-18"), null);
  }
  assert.deepEqual(windows(get(refreshed, giske), "2026-12-19"), [[420, 540, false], [540, 840, false]]);
  assert.deepEqual(windows(get(refreshed, giske), "2026-12-14"), [[1080, 1140, false], [1140, 1290, true]]);
  assert.deepEqual(windows(get(refreshed, giske), "2026-12-16"), [[960, 1140, false], [1140, 1200, true]]);
  assert.deepEqual(windows(get(refreshed, giske), "2026-12-15"), []);
  assert.match(get(refreshed, giske).hours[0].notes[0], /billettsalg, ikke som siste adgang/u);
  assert.deepEqual(windows(get(refreshed, forsand), "2026-12-16"), [[1020, 1110, true], [1110, 1200, true]]);
  assert.deepEqual(windows(get(refreshed, riska), "2026-12-17"), [[1020, 1140, false], [1140, 1215, true]]);
  assert.deepEqual(windows(get(refreshed, riska), "2026-12-19"), [[510, 600, false], [720, 870, false]]);
  assert.deepEqual(windows(get(refreshed, austratt), "2026-12-14"), [[360, 840, false], [960, 1260, false]]);
  assert.deepEqual(windows(get(refreshed, austratt), "2026-12-15"), [[360, 1260, false]]);
  assert.equal(windows(get(refreshed, austratt), "2026-12-19"), null);
});

test("Sandnes failures are per venue and a separately verified edition survives an ordinary refresh", async () => {
  const good = await refreshNordicCatalogue(await seed(), baseOptions);
  const exact = [{ kind: "swim", from: "2026-12-24", to: "2026-12-24", intervals: [] }];
  get(good, forsand).exceptions.push(...exact);
  const later = new Date("2026-12-11T00:00:00Z");
  const updated = await refreshNordicCatalogue(good, { ...baseOptions, now: later, fetchImpl: async url => {
    const venue = venueForUrl(url);
    if (venue === giske) return new Response("Not found", { status: 404 });
    const body = htmls.get(venue.id);
    return response(venue === riska ? body.replace("Kun voksne (18+)", "Åpent for alle") : body);
  } });
  assert.deepEqual(get(updated, giske), get(good, giske));
  assert.deepEqual(get(updated, riska), get(good, riska));
  assert.deepEqual(get(updated, forsand).exceptions[0], exact[0]);
  assert.deepEqual(windows(get(updated, forsand), "2026-12-24"), []);
  assert.equal(windows(get(updated, forsand), "2026-12-27"), null);
  assert.equal(get(updated, forsand).exceptions.length, 11);
  assert.equal(get(updated, forsand).sources.hours.checkedAt, later.toISOString());
  assert.equal(get(updated, austratt).sources.hours.checkedAt, later.toISOString());
});

test("Sandnes rejects exact fixture evidence in an unrelated or hidden layout", async () => {
  const good = await refreshNordicCatalogue(await seed(), baseOptions);
  const later = new Date("2026-12-11T00:00:00Z");
  const result = await refreshNordicCatalogue(good, { ...baseOptions, now: later, fetchImpl: async url => {
    const venue = venueForUrl(url);
    const body = htmls.get(venue.id);
    if (venue === giske) return response(body.replace("<figure>", '<figure style="display: none">'));
    if (venue === riska) return response(body.replace("<figure>", "<aside><figure>").replace("</figure>", "</figure></aside>"));
    if (venue === austratt) return response(body.replace("<p>Svømmehallen er åpen kl. 06.00–21.30.</p>",
      '<p><span aria-hidden="true">Svømmehallen er åpen kl. 06.00–21.30.</span></p>'));
    return response(body);
  } });
  for (const venue of [giske, riska, austratt]) assert.deepEqual(get(result, venue), get(good, venue));
  assert.equal(get(result, forsand).sources.hours.checkedAt, later.toISOString());
});
