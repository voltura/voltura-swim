import { applyDecemberReview } from "../scripts/fi-december-review.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// Finland handover integration (2026-12-14): verified gains from the
// 07:17 report-only run, deduped against merged main (539/546).
// Held items stay held: Turku 2027 prices, Katariina/Karhula 6.1,
// photo pending 7 + 2 interiors, seed-pack venues.
const catalogue = JSON.parse(await readFile(
  new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const phones = JSON.parse(await readFile(
  new URL("../data/reviewed-phones.json", import.meta.url), "utf8"));
const emails = JSON.parse(await readFile(
  new URL("../data/reviewed-emails.json", import.meta.url), "utf8"));
const reviewedPhotos = JSON.parse(await readFile(
  new URL("../data/reviewed-photos.json", import.meta.url), "utf8"));
const facility = id => {
  const found = catalogue.facilities.find(f => f.id === id);
  assert.ok(found, id);
  return found;
};
const section = id => facility(id).sections.find(s => s.id === id) ??
  facility(id).sections[0];
const exc = (id, date, kind) => section(id).exceptions
  .find(e => e.from <= date && e.to >= date && e.kind === kind);

test("handover Christmas rows render proven dated state", () => {
  // Out-of-season / closed venues no longer render unknown-normal.
  for (const [id, kind] of [
    ["fi-tampereen-maauimala", "swim"], ["fi-viikinsaaren-rantasauna-tampere", "entry"],
    ["fi-oriveden-uimahalli", "swim"], ["fi-padasjoen-uimahalli-jokihelmi", "swim"],
    ["fi-hyvinvointikeskus-onnin-uima-allas", "entry"],
  ]) assert.deepEqual(exc(id, "2026-12-25", kind)?.intervals, [], id);
  // Dated open rows, swim and entry kept separate.
  assert.deepEqual(exc("fi-metsakylpyla-lahde-tahko", "2026-12-25", "swim").intervals,
    [{ start: 720, end: 1200 }]);
  assert.deepEqual(exc("fi-metsakylpyla-lahde-tahko", "2026-12-24", "swim").intervals, []);
  assert.deepEqual(exc("fi-porvoon-uimahalli", "2026-12-31", "entry").intervals,
    [{ start: 375, end: 900 }]);
  assert.deepEqual(exc("fi-rantalan-sauna-lempaala", "2027-01-01", "entry").intervals,
    [{ start: 960, end: 1320 }]);
  assert.deepEqual(exc("fi-padasjoen-uimahalli-jokihelmi", "2027-01-06", "swim").intervals,
    [{ start: 840, end: 1050 }]);
  // Protective unconfirmed where proof is missing; never guessed closed.
  assert.equal(exc("fi-oriveden-uimahalli", "2027-01-06", "swim").unconfirmed, true);
  assert.equal(exc("fi-kulttuurisauna-helsinki", "2026-12-24", "entry").unconfirmed, true);
  assert.equal(exc("fi-karhulan-uimahalli", "2027-01-06", "swim").unconfirmed, true);
  assert.equal(exc("fi-kotkan-uimala-katariina", "2027-01-06", "swim").unconfirmed, true);
  // Kemi kassa Saturday opens 9:00, swim still starts 12:00.
  const kemi = section("fi-kemin-uimahalli");
  assert.deepEqual(kemi.hours.find(h => h.kind === "entry").week[5],
    [{ start: 540, end: 960 }]);
  assert.deepEqual(kemi.hours.find(h => h.kind === "swim").week[5],
    [{ start: 720, end: 990 }]);
});

test("handover visitor, price and filter gains are seeded with sources", () => {
  assert.equal(facility("fi-allas-pool").operator, "Helsinki Allas Oy");
  assert.equal(facility("fi-rajamaen-uimahalli").operator, "Rajamäen Uimahalli Oy");
  // Flamingo operator evidence was gift-card wording only: stays blank.
  assert.equal(facility("fi-flamingo-spa").operator, "");
  assert.equal(phones["fi-lylyn-pisara"]["fi-lylyn-pisara"].phone, "044 562 3170");
  assert.equal(section("fi-lylyn-pisara").contact.phone, "044 562 3170");
  assert.equal(emails["fi-kylpyla-sanifani"]["fi-kylpyla-sanifani"].email,
    "sanifani@hiekkasarkat.fi");
  // Placeholder / named-person emails are dropped, not republished.
  for (const id of ["fi-ulvilan-uimahalli", "fi-kuortaneen-uintikeskus-oy",
    "fi-lillonkarin-rantasauna-rauma"])
    assert.equal(section(id).contact.email, undefined, id);
  // Kouvola gym-only row is 50 krt, not a season pass.
  const kouvola = JSON.stringify(section("fi-inkeroisten-uimahalli").admission);
  assert.match(kouvola, /50 krt 201/);
  const kuusankoski = JSON.stringify(section("fi-kuusankosken-uimahalli").admission);
  assert.doesNotMatch(kuusankoski, /Epassi, Edenred\./);
  assert.match(kuusankoski, /Edenred/);
  // New admission seeds; Turku 2027 prices are future-effective, not seeded.
  assert.ok(section("fi-veikkolan-kylasauna-kirkkonummi").admission.length);
  assert.ok(section("fi-vesaniemen-avantosauna-kangasala").admission.length);
  // December prices still render; the 2027 rise is only a future term.
  assert.match(JSON.stringify(section("fi-kupittaan-uimala").admission),
    /"Aikuiset 8,40 €"/);
  assert.doesNotMatch(JSON.stringify(section("fi-kupittaan-uimala").admission),
    /1\.1\.2027 alkaen/);
  // Relax gains plus Kaupunkisilta gym/cafe; unknown stays unknown elsewhere.
  for (const id of ["fi-laitakarin-merihelmi-eurajoki", "fi-saunaravintola-kaarna-kaarina",
    "fi-metsalehdon-sauna-uusikaupunki", "fi-kaupunkisillan-maauimala"])
    assert.equal(section(id).amenities.relaxArea.available, true, id);
  assert.equal(section("fi-kaupunkisillan-maauimala").amenities.gym.available, true);
  assert.equal(section("fi-kaupunkisillan-maauimala").amenities.cafe.available, true);
});

test("handover gallery frames carry exact provenance, pending stays pending", () => {
  for (const [id, file] of [
    ["fi-bodom-bar-sauna", "BodomAnttiRastivo3.jpg"],
    ["fi-allas-pool", "DSC_1444-Enhanced-NR-1-800x606.jpg"],
  ]) {
    const frame = reviewedPhotos[id].find(p => p.url.includes(file));
    assert.ok(frame, id);
    assert.ok(frame.source.startsWith("https://"), id);
    assert.ok(frame.publisher && frame.caption, id);
    assert.ok(section(id).photos.some(p => p.url === frame.url), id);
    // Existing credited cover is unchanged.
    assert.equal(reviewedPhotos[id].filter(p => p.cover).length, 1, id);
  }
  // Photo pending 7 were recovered by #154 gallery work on main; the
  // handover must not drop those frames when seeding its own.
  for (const id of ["fi-eskolan-maauimala", "fi-keinonkankaan-maauimala",
    "fi-uotilantorman-sauna", "fi-vetolan-sauna", "fi-ruostejarven-sauna-tammela",
    "fi-kivirannan-sauna-punkalaidun", "fi-saraisniemen-avantouintipaikka-vaala"])
    assert.ok((section(id).photos ?? []).length > 0, id + " gallery recovered");
});

test("existing Finnish snapshots gain the reviewed fields once, without replacing newer evidence", () => {
  const snapshot = structuredClone(catalogue);
  const allas = snapshot.facilities.find(f => f.id === "fi-allas-pool");
  allas.operator = "";
  const kouvola = snapshot.facilities.find(f => f.id === "fi-inkeroisten-uimahalli").sections[0];
  kouvola.admission[0].checkedAt = "2026-12-12T03:54:00Z";
  kouvola.admission[0].prices = [];
  const sauna = snapshot.facilities.find(f => f.id === "fi-sannan-sauna-helsinki").sections[0];
  sauna.exceptions = [];
  const refresh = () => applyDecemberReview(snapshot, catalogue, "2026-12-14T07:00:00Z");
  assert.equal(refresh(), true);
  assert.equal(allas.operator, facility(allas.id).operator);
  assert.deepEqual(kouvola.admission, section(kouvola.id).admission);
  assert.ok(sauna.exceptions.some(e => e.from === "2026-12-24"));
  assert.equal(refresh(), false);
  allas.operator = "Updated";
  kouvola.admission[0].checkedAt = "2026-12-14T06:00:00Z";
  kouvola.admission[0].prices = ["Updated"];
  sauna.exceptions.find(e => e.from === "2026-12-24").intervals = [{start:600,end:660}];
  const before = structuredClone(snapshot);
  assert.equal(refresh(), false);
  assert.deepEqual(snapshot,before);
  sauna.exceptions = [];
  applyDecemberReview(snapshot, catalogue, "2027-01-07T08:00:00Z");
  assert.deepEqual(sauna.exceptions, []);
});
