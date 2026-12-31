import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const collect = async (id, pages) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => pages[url] ?? "",
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, "2026-12-31T11:11:51Z", "2026-12-31");
  return section.admission ?? [];
};

test("Nordpoolen scoped multi-visit and morning rates keep their conditions", async () => {
  const id = "nordpoolen", url = rules[id][0].url;
  const html = `<main class="pagecontent"><h2>Säsongskort</h2>
  <h3>12-kort (giltighetstid 2 år)</h3><p>Vuxen: 995 kr<br>Ungdom: 685 kr</p>
  <h3>3-månaderskort</h3><p>Vuxen: 995 kr<br>Ungdom: 685 kr</p>
  <h3>6-månaderskort</h3><p>Vuxen: 1570 kr<br>Ungdom: 1050 kr</p>
  <h3>9-månaderskort</h3><p>Vuxen: 2035 kr<br>Ungdom: 1375 kr</p>
  <h3>12-månaderskort</h3><p>Vuxen: 2545 kr<br>Ungdom: 1699 kr</p>
  <h3>Pensionärskort</h3><p>3-månaderskort<br>785 kr</p><p>6-månaderskort<br>1245 kr</p><p>9-månaderskort<br>1640 kr</p><p>12-månaderskort<br>2035 kr</p>
  <h3>Morgonbad</h3><p>Morgonbad 2 timmar<br>Vuxen: 75 kr<br>Ungdom: 55 kr</p><p>Morgonbad 12-kort<br>Vuxen: 750 kr<br>Ungdom: 550 kr</p><p>Gäller tisdag och torsdag 07.00–09.00.</p>
  <h2>Viktigt att veta!</h2><p>Samtliga kort avser 3-timmarsbad. Vill du bada hela dagen betalar du ett tillägg per badtillfälle (20 kr för vuxen och 15 kr för ungdom).</p><p>Ungdom avser personer mellan 3 och 17 år.</p></main>`;
  const rows = await collect(id, { [url]: html });
  assert.deepEqual(rows.map(row => row.prices.length), [1,1,1,1,1,4,2,0]);
  assert.deepEqual(rows[6].terms, ["Gäller tisdag och torsdag 07.00–09.00."]);
  assert(rows[7].terms.includes("Ungdom avser personer mellan 3 och 17 år."));
  assert.equal((await collect(id, { [url]: html.replace("Gäller tisdag och torsdag", "Gäller fredag") })).some(row => row.title.startsWith("Morgonbad")), false);
});

test("Kokpunkten retains a published starting price, not the fixed ticket price or extras", async () => {
  const id = "kokpunkten", [prices, conditions] = rules[id].map(rule => rule.url);
  const html = `<div class="fusion-text"><p>Entrébiljetter till Actionbadet!<br>Pris online från 149 kr, styrs av ankomsttid.</p></div><div class="fusion-text"><p>Relax &amp; Combo-entréer<br>Pris online från 135 kr</p></div><div class="fusion-text"><p>Årets roligast kalas<br>Pris online från 250 kr</p></div>`;
  const terms = `<div class="fusion-text"><p>På Kokpunkten Actionbad har vi dynamiska priser. För att se aktuellt pris för den dag du vill besöka oss, se sidan för biljettköp. Observera att drop in-biljetter som köps på plats kostar 50:- mer än webb-biljetter.</p></div>`;
  const rows = await collect(id, { [prices]: html, [conditions]: terms });
  assert.deepEqual(rows[0].prices, ["Entrébiljetter till Actionbadet! Pris online från 149 kr, styrs av ankomsttid.", "Relax & Combo-entréer Pris online från 135 kr"]);
  assert.equal(rows[1].terms.length, 1);
  assert.equal((await collect(id, { [prices]: html.replace("Relax &amp; Combo-entréer", "Presentkort"), [conditions]: terms })).some(row => row.prices.length), false);
});
