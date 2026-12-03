import assert from "node:assert/strict";
import test from "node:test";
import { goteborgContact, goteborgPoolDetails } from "../scripts/goteborg-pools.mjs";

test("Göteborg reads pool measurements under their own heading and distinguishes lanes from capacity", () => {
  const section = { name: "Angered Arena", pools: [] };
  const html = '<title>Bassänger - Angered Arena - Göteborgs Stad</title><main>' +
    "<h2>25-metersbassäng</h2><p>Temperatur: cirka 26 grader<br>Längd: 25 meter<br>Antal banor: 9<br>Max antal personer per simbana: 12</p>" +
    "<h2>Undervisningsbassäng</h2><p>Temperatur: cirka 31–32 grader<br>Längd: 12,5 meter<br>Max antal personer per simbana: 6</p>" +
    "<h2>Havsbadet</h2><p>Temperatur: cirka 18 grader</p></main>";
  assert.deepEqual(goteborgPoolDetails(section, html).pools, [
    { name: "25-metersbassäng", kind: "lap", length: 25, lanes: 9, temperature: [26, 26] },
    { name: "Undervisningsbassäng", kind: "teaching", length: 12.5, temperature: [31, 32] },
  ]);
  assert.throws(() => goteborgPoolDetails({ name: "Kärra simhall" }, html), /Unexpected Göteborg/);
  const contactHtml = '<title>Kontakt - Angered Arena - Göteborgs Stad</title><main><a href="tel:+46313682290">031-368 22 90</a></main>';
  assert.equal(goteborgContact(contactHtml, section.name, "https://goteborg.se/").phone, "031-368 22 90");
});

test("Lundbybadet reports who operates the mobile lift at the warm pool", () => {
  const section = { name: "Lundbybadet", pools: [] };
  const guidance = "Vi tillhandahåller en mobil lift invid varmbassängen. Du som ledsagare ansvarar för att hantera liften, personal finns tillgänglig vid frågor.";
  const page = heading => '<title>Inomhusbassänger - Lundbybadet - Göteborgs Stad</title><main>' +
    `<h2>${heading}</h2><p>${guidance}</p><p>Temperatur: cirka 34 grader</p></main>`;
  assert.deepEqual(goteborgPoolDetails(section, page("Varmbassängen")).notes, [
    "Varmbassängen – mobil lift finns. Ledsagaren ansvarar för att använda liften.",
  ]);
  assert.deepEqual(goteborgPoolDetails(section, page("Undervisningsbassängen")).notes, []);
});

test("Göteborg reports each basin's own dimensions and qualifies maximum and adjustable depths", () => {
  const section = { name: "Angered Arena", pools: [] };
  const html = `<title>Bassänger - Angered Arena - Göteborgs Stad</title><main>
    <h2>25-metersbassäng</h2><p>Temperatur: cirka 26 grader<br>Längd: 25 meter<br>Bredd: 20 meter<br>Djup: 1.2 - 2 meter</p>
    <h2>Barnbassäng</h2><p>Temperatur: cirka 30 grader<br>Djup: 75 centimeter (djupaste delen)</p>
    <h2>Undervisnings- och rehabbassäng</h2><p>Temperatur: cirka 34 grader<br>Längd: 13 meter<br>Bredd: 8 meter<br>Djup: 0-1.8 meter (höj— och sänkbar botten)</p>
    <h2>Havsbadet</h2><p>Temperatur: cirka 18 grader<br>Djup: 2 meter</p></main>`;
  assert.deepEqual(goteborgPoolDetails(section, html).notes, [
    "25-metersbassäng – 25 × 20 m, djup 1,2–2 m.",
    "Barnbassäng – maxdjup 75 cm.",
    "Undervisnings- och rehabbassäng – 13 × 8 m, justerbart djup 0–1,8 m.",
  ]);
});

test("Lilla Amundön keeps the shallow and deep ends distinct", () => {
  const section = { name: "Lilla Amundöns bad", pools: [] };
  const html = `<title>Bassänger och havsbad - Lilla Amundöns bad - Göteborgs Stad</title><main>
    <h2>Varmvattenbassäng</h2><p>Temperatur: cirka 32 grader varm.<br>Längd: 25 meter<br>
    Bredd: 13 meter bred på det grunda och 10 meter på det djupa.<br>
    Djup: Cirka 90 centimeter djup på det grunda och 120 centimeter på det djupa.</p></main>`;
  assert.deepEqual(goteborgPoolDetails(section, html).notes, [
    "Varmvattenbassäng – 13 m bred och cirka 90 cm djup vid grunda änden, 10 m bred och 120 cm djup vid djupa änden.",
  ]);
});
