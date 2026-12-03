import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { norrahammarPoolDetails, rosenlundPoolDetails } from "../scripts/registered-pool-details.mjs";

const source = "https://example.se/badet";
const page = body => load('<link rel="canonical" href="' + source + '"><main>' + body + '</main>');
const panel = (name, rows) => '<div class="sv-script-portlet"><div class="sol-collapsible-header"><h2>' + name
  + '</h2></div></div><div class="sol-decoration-expand"><ul>' + rows.map(row => '<li>' + row + '</li>').join("") + '</ul></div>';

test("Rosenlund keeps each panel's temperature separate and withdraws a removed measurement", () => {
  const lap = panel("Simbassäng", ["Storlek: 50x20 meter", "Banor: 9 stycken för träning och motionssim, 8 stycken vid tävling", "Temperatur: 27 grader"]);
  const adventure = panel("Äventyrsbadet", ["Temperatur: 29 grader.", "Massagepool: 32 grader"]);
  const other = panel("Träning", ["Temperatur: 36 grader"]);
  const parsed = rosenlundPoolDetails(page(lap + adventure + other), source);
  assert.deepEqual(parsed.pools, [
    { name: "Simbassäng", kind: "lap", length: 50, lanes: 9, temperature: [27, 27] },
    { name: "Äventyrsbadet", kind: "leisure", temperature: [29, 29] },
    { name: "Massagepool i äventyrsbadet", kind: "leisure", temperature: [32, 32] },
  ]);
  assert.match(parsed.notes[0], /8 stycken vid tävling/u);
  const revised = rosenlundPoolDetails(page(lap.replace("27 grader", "28,5 grader") + adventure.replace("Temperatur: 29 grader.", "")), source);
  assert.deepEqual(revised.pools[0].temperature, [28.5, 28.5]);
  assert.equal(revised.pools[1].temperature, undefined);
  assert.deepEqual(rosenlundPoolDetails(page(lap), source + "/other").pools, []);
});

test("Norrahammar scopes water temperature to the named basin inventory", () => {
  const rows = '<div class="sv-text-portlet-content"><ul><li>Simbassäng: 25 x 8,5 meter. Vattentemperatur 28 grader.</li>'
    + '<li>Barnpool: Djup 0.2-0.4 meter. Vattentemperatur 32 grader.</li>'
    + '<li>Relaxavdelning: Massagepool (max 4 personer samtidigt). Åldersgräns 16 år.</li></ul></div>';
  const unrelated = '<div class="sv-text-portlet-content"><ul><li>Barnpool: Vattentemperatur 35 grader.</li></ul></div>';
  assert.deepEqual(norrahammarPoolDetails(page(unrelated + rows), source).pools, [
    { name: "Simbassäng", kind: "lap", length: 25, temperature: [28, 28] },
    { name: "Barnpool", kind: "leisure", temperature: [32, 32] },
    { name: "Massagepool i relaxavdelningen", kind: "leisure" },
  ]);
});

test("Rosenlund distinguishes the separately measured splash pool from the teaching pool", () => {
  const teaching = panel("Undervisningsbassäng", [
    "Mått inomhus: längd: 12 x 8 m, djup: 70-90 cm, längd: 4 x 8 m, djup 20-25 cm",
    "Temperatur: 30 grader",
  ]);
  const description = "<p>Här finns allt från äventyrsbad, motionssim, hopp- och plaskbassäng till en relaxavdelning.</p>";
  assert.deepEqual(rosenlundPoolDetails(page(description + teaching), source).pools, [
    { name: "Undervisningsbassäng", kind: "teaching", length: 12, temperature: [30, 30] },
    { name: "Plaskbassäng", kind: "leisure", length: 4 },
  ]);
  assert.equal(rosenlundPoolDetails(page(teaching), source).pools.length, 1);
});

test("Jönköping confirms venue amenities only from scoped positive descriptions", () => {
  const signs = "<p>I hoppbassängen finns trampoliner samt hopptorn med avsatser upp till 10 meter.</p>"
    + "<p>Café Doppet ligger intill entrékassan och har en kiosklucka från badhuset.</p>"
    + "<p>Här finns allt från motionssim till en relaxavdelningen med en varmare bassäng och bubbelpool.</p>";
  assert.deepEqual(rosenlundPoolDetails(page(signs), source).amenities, ["divingTower", "cafe", "hotTub"]);
  assert.deepEqual(rosenlundPoolDetails(page("<h3>Café och kiosk</h3><p>Det finns inget hopptorn.</p>"), source).amenities, []);
  const rows = '<div class="sv-text-portlet-content"><ul><li>Simbassäng: 25 x 8,5 meter.</li><li>Relaxavdelning: Massagepool.</li></ul></div>';
  assert.deepEqual(norrahammarPoolDetails(page(rows), source).amenities, ["relaxArea"]);
  assert.deepEqual(norrahammarPoolDetails(page(rows.replace("Massagepool", "Stängd")), source).amenities, []);
});
