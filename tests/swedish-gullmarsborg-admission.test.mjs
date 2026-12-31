import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import sources from "../data/admission-sources.json" with { type: "json" };

const id = "gullmarsborgs-simhall";
const group = (title, ...prices) => '<p><em>' + title + '</em></p><ul>' + prices.map(price=>'<li>' + price + '</li>').join("") + '</ul>';
const html = '<main><h1>Simhall</h1><h2>Prislista</h2><h3>Biljetter till simhall</h3>' +
  '<p>Alla som går in i simhallen betalar inträde.</p>' +
  group("Barn 0-6 år", "1 besök 15 kr", "10 besök 100 kr") +
  '<p>För att få bada utan vuxens sällskap krävs att man är fyllda 10 år och att man kan simma 200 meter.</p>' +
  group("Ungdom 7-20 år", "1 besök 35 kr", "10 besök 250 kr", "3 månader 380 kr", "6 månader 580 kr", "1 år 880 kr") +
  group("Vuxen", "1 besök 55 kr", "10 besök 420 kr", "3 månader 630 kr", "6 månader 1050 kr", "1 år 1550 kr") +
  group("Familjebiljett", "Två vuxna och två barn 130 kr.") +
  '<h3>Biljetter till gym och simhall</h3>' +
  group("Ungdom 15-20 år", "1 besök 55 kr", "10 besök 390 kr", "3 månader 510 kr", "6 månader 710 kr", "1 år 1220 kr") +
  group("Vuxen", "1 besök 70 kr", "10 besök 490 kr", "3 månader 800 kr", "6 månader 1220 kr", "1 år 1840 kr") +
  group("100-kort gym och simhall - pensionär", "1400 kr (giltlighetstid 2 år).") +
  group("100-kort gym och simhall - förening och skolpersonal", "3500 kr (giltlighetstid 2 år).") +
  group("100-kort gym och simhall - företag", "4000 kr (giltlighetstid 2 år).") +
  '<h3>Biljetter till vattenträning och spinning</h3><ul><li>1 gång 70 kr</li><li>10 gånger 490 kr (giltighetstid 1 år)</li></ul>' +
  '<h2>Andra priser</h2>' + group("Vuxen", "1 besök 999 kr") + '</main>';

const get = async (value) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], sources, new Map(), async () => value,
    async (_label, apply) => { try { return await apply(); } catch { return undefined; } }, "2026-12-31T12:00:00Z", "2026-12-31");
  return section.admission ?? [];
};
test("Gullmarsborg's current renamed tariffs separate ordinary admission, passes, gym and water classes", async () => {
  const entries = await get(html);
  assert.deepEqual(entries.map(row => row.prices.length), [4,9,10,3,2]);
  assert.deepEqual(entries[0].prices, ["Barn 0-6 år – 1 besök 15 kr","Ungdom 7-20 år – 1 besök 35 kr","Vuxen – 1 besök 55 kr","Familjebiljett – Två vuxna och två barn 130 kr."]);
  assert.match(entries[0].terms[1], /fyllda 10 år/);
  assert(entries[2].prices.includes("Vuxen – 1 besök 70 kr"));
  assert(!entries.flatMap(row=>row.prices).some(p=>p.includes("999")));
  const wrongHeading = await get(html.replace("Biljetter till simhall", "Biljetter till annat bad"));
  assert(!wrongHeading.some(row => row.title === "Badentré"));
});
