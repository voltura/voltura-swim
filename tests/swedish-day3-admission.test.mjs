import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const stamp = "2026-12-31T09:50:00Z";
const collect = async (id, html, day) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async () => html,
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, stamp, day);
  return section.admission?.flatMap(source => source.prices) ?? [];
};

test("Sjöbo shared outdoor tariff covers Frenninge and Östra Färs, not course or season prices", async () => {
  const html = '<main><h2>Entréavgifter till friluftsbaden i Sjöbo kommun</h2><table>' +
    '<tr><td>Dagskort, barn, från det år du fyller 3 år</td><td>25 kr</td></tr>' +
    '<tr><td>Dagskort, vuxen, från det år du fyller 18 år</td><td>45 kr</td></tr>' +
    '<tr><td>Säsongskort, barn</td><td>250 kr</td></tr><tr><td>Simskoleavgift</td><td>200 kr</td></tr></table></main>';
  for (const id of ["frenningebadet", "ostra-farsbadet"]) {
    assert.deepEqual(await collect(id, html, "2026-12-31"), [
      "Dagskort, barn, från det år du fyller 3 år – 25 kr", "Dagskort, vuxen, från det år du fyller 18 år – 45 kr",
    ]);
    assert.deepEqual(await collect(id, html.replace("friluftsbaden", "simhallen"), "2026-12-31"), []);
    assert.deepEqual(await collect(id, html.replace("<td>45 kr</td>", "<td>Se bokning</td>"), "2026-12-31"), []);
  }
});

test("Strana price editions do not mix the holiday and ordinary three-hour day-spa fees", async () => {
  const id = "hotel-strana-ocean-spa";
  const html = '<link rel="canonical" href="https://www.hotelstrana.com/dagspa">' +
    '<div id="s27-dagspa"><div class="n-h"><h2>Tider och priser</h2><div data-t="jul"><h3>Till och med 3 januari</h3>' +
    '<ul><li>Alla dagar 9–18, 595 kr</li><li>Nyårsafton 9–16, 595 kr</li><li>1 och 2 januari även 17–20</li></ul>' +
    '<h3>Från 4 januari</h3></div><table class="dt"><thead><tr><th>Dag</th><th>Öppet</th><th>Tre timmar<small>från 11 januari</small></th></tr></thead><tbody>' +
    '<tr><th>Måndag–torsdag</th><td>11–18</td><td>395 kr</td></tr><tr><th>Fredag</th><td>11–21</td><td>395 kr</td></tr>' +
    '<tr><th>Lördag</th><td>9–21</td><td>595 kr</td></tr><tr><th>Söndag</th><td>9–18</td><td>495 kr</td></tr></tbody></table>' +
    '<p class="dt1">Till och med 10 januari kostar alla dagar 595 kr.</p>' +
    '<p>Priset gäller per person. Andra tider och priser kan gälla på lov, helger och i sommar. Bokningen visar vad som gäller.</p></div></div>';
  assert.deepEqual(await collect(id, html, "2026-12-31"), ["Nyårsafton 9–16, 595 kr"]);
  assert.deepEqual(await collect(id, html, "2027-01-10"), ["Till och med 10 januari kostar alla dagar 595 kr."]);
  assert.deepEqual(await collect(id, html, "2027-01-11"), [
    "Måndag–torsdag – 11–18 – 395 kr", "Fredag – 11–21 – 395 kr", "Lördag – 9–21 – 595 kr", "Söndag – 9–18 – 495 kr",
  ]);
  assert.deepEqual(await collect(id, html.replace("hotelstrana.com/dagspa", "hotelstrana.com/hotell"), "2027-01-11"), []);
  assert.deepEqual(await collect(id, html.replace("Priset gäller per person.", "Priset gäller per grupp."), "2027-01-11"), []);
});
