import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { renovationClosurePools, renovationClosureText } from "../scripts/fi-renovation-closures.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";

const catalogue = JSON.parse(await readFile(
  new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const pool = id => renovationClosurePools.find(entry => entry.id === id);
const source = (id, checkedAt = "2026-12-12T20:45:00.000Z") =>
  ({ url: pool(id).url, checkedAt });

// Minimal municipal fixtures: exact operative sentences verified raw on
// keuruu.fi / viitasaari.fi 2026-12-12 (worker-h round 2).
const keuruuHtml = `<main><h1>Uimahalli</h1>
<p>Saunaillat päättyvät to 17.12.2026 ja jatkuvat to 7.1.2027.</p>
<p>Korttien lataamiset jäävät myöskin tauolle to 17.12.2026 ja jatkuvat to 7.1.2027.</p>
<p>Syys-kevätkausi 2026-2027 uimahallin allastilat ovat remontissa ja avautuvat elokuussa 2027.</p>
<p>Kuntosalit ja saunavuorot ovat käytettävissä avainkorteilla.</p></main>`;
const simmariHtml = `<main><h1>Uimahalli Simmari</h1><h1>Uimahallin peruskorjaus</h1>
<p>Uimahalli Simmarissa on käynnistynyt kesällä 2026 peruskorjaus.
Uimahalli tullaan avaamaan vuoden 2027 syyskaudella.</p>
<p>Uimahalli on kiinni peruskorjauksen takia, Simmarin kuntosali on käytössä.</p>
<p>To 24.12.26 KIINNI (jouluaatto) Ma 28.12.26 klo 15-18
To 31.12.26 KIINNI (uudenvuodenaatto)</p></main>`;

test("Keuruu/Simmari parsers anchor the renovation closures and fail closed", () => {
  const keuruu = pool("fi-keuruun-uimahalli").parse(keuruuHtml, source("fi-keuruun-uimahalli"), "fi-keuruun-uimahalli");
  assert.equal(keuruu.closure.from, "2026-06-18");
  assert.equal(keuruu.closure.to, "2027-07-31");
  assert.ok(keuruu.hours[0].week.every(day => day.length === 0));
  assert.throws(() => pool("fi-keuruun-uimahalli").parse(
    keuruuHtml.replace("elokuussa 2027", "tammikuussa 2027"),
    source("fi-keuruun-uimahalli"), "fi-keuruun-uimahalli"));
  assert.throws(() => pool("fi-keuruun-uimahalli").parse(
    keuruuHtml.replace("</main>", "<p>Yleisöuinti jatkuu keväällä.</p></main>"),
    source("fi-keuruun-uimahalli"), "fi-keuruun-uimahalli"));

  const simmari = pool("fi-uimahalli-simmari").parse(simmariHtml, source("fi-uimahalli-simmari"), "fi-uimahalli-simmari");
  assert.equal(simmari.closure.to, "2027-09-30");
  assert.ok(simmari.hours[0].week.every(day => day.length === 0));
  assert.throws(() => pool("fi-uimahalli-simmari").parse(
    simmariHtml.replace("syyskaudella", "kevätkaudella"),
    source("fi-uimahalli-simmari"), "fi-uimahalli-simmari"));
  // Wrong venue/source identity never parses.
  assert.throws(() => pool("fi-uimahalli-simmari").parse(
    simmariHtml, source("fi-keuruun-uimahalli"), "fi-uimahalli-simmari"));
});

test("closure editions expire synthetically after their through date", () => {
  assert.throws(() => pool("fi-keuruun-uimahalli").parse(
    keuruuHtml, source("fi-keuruun-uimahalli", "2027-08-01T12:00:00.000Z"), "fi-keuruun-uimahalli"),
    /expired/u);
  assert.throws(() => pool("fi-uimahalli-simmari").parse(
    simmariHtml, source("fi-uimahalli-simmari", "2027-10-01T12:00:00.000Z"), "fi-uimahalli-simmari"),
    /expired/u);
  // The last valid day still parses.
  assert.ok(pool("fi-keuruun-uimahalli").parse(
    keuruuHtml, source("fi-keuruun-uimahalli", "2027-07-31T12:00:00.000Z"), "fi-keuruun-uimahalli"));
});

test("seed carries the closed programmes; registry wires both pools once", () => {
  for (const id of ["fi-keuruun-uimahalli", "fi-uimahalli-simmari"]) {
    const facility = catalogue.facilities.find(entry => entry.id === id);
    const section = facility.sections[0];
    assert.equal(section.closure.text, renovationClosureText(id));
    assert.equal(section.hours.length, 1);
    assert.ok(section.hours[0].week.every(day => day.length === 0));
    assert.equal(finnishPools.filter(entry => entry.id === id).length, 1);
    // Visitor hook is idempotent: applying it twice changes nothing.
    const once = pool(id).visitor(section, source(id));
    const twice = pool(id).visitor({ ...section, ...once.fields }, source(id));
    assert.deepEqual(twice.fields.visit.notes, once.fields.visit.notes);
  }
});
