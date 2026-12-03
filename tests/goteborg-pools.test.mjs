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
