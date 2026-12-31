import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const collect = async (id, pages) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => pages[url] ?? "",
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, "2026-12-31T11:03:00Z", "2026-12-31");
  return section.admission ?? [];
};
const row = (label, left, right) => "<tr><td>" + label + "</td><td>" + left + "</td><td>" + right + "</td></tr>";
const child = [
  ["DagSpa & frukostbuffé", "295 kr", "375 kr"],
  ["DagSpa fm & lunchbuffé", "325 kr", "375 kr"],
  ["DagSpa & frukost- och lunchbuffé", "400 kr", "450 kr"],
  ["DagSpa em & lunchbuffé", "350 kr", "375 kr"],
  ["DagSpa em kl. 13-18 & 3-rätters middag", "375 kr", "425 kr"],
];
const adult = [
  ["DagSpa & frukostbuffé", "550 kr", "695 kr"],
  ["DagSpa fm & lunchbuffé", "595 kr", "750 kr"],
  ["DagSpa & frukost- och lunchbuffé", "795 kr", "950 kr"],
  ["DagSpa em & lunchbuffé<br>Obs! ej lördagar", "695 kr", "850 kr"],
  ["DagSpa em kl. 13-18 & 3-rätters middag<br>Obs! ej lördagar", "990 kr", "1090 kr"],
  ["Endast Spa kl. 18-22", "395 kr", "495 kr"],
  ["KvällsSpa kl. 18-22 & 3-rätters middag", "890 kr", "990 kr"],
];
const table = (label, rows) => "<table>" + row(label, "Mån–tors", "Fre–sön") + rows.map(values => row(...values)).join("") + "</table>";

test("Lögnäs day packages retain weekday, weekend, age and exclusion columns", async () => {
  const id = "lognas-gard-spa", url = rules[id][0].url;
  const html = "<h1>DagSpa &amp; KvällsSpa i Halland</h1>" + table("Spaentré", adult) + table("Spaentré barn 2-12 år", child) +
    table("Hotellpaket", [["Endast Spa kl. 18-22", "100 kr", "100 kr"]]);
  const entries = await collect(id, { [url]: html });
  assert.deepEqual(entries.map(row => row.prices.length), [7, 7, 10]);
  assert(entries[0].prices.includes("Endast Spa kl. 18-22 (Mån–tors) – 395 kr"));
  assert(entries[1].prices.includes("DagSpa em & lunchbuffé Obs! ej lördagar (Fre–sön) – 850 kr"));
  assert(entries[2].prices.includes("DagSpa & frukostbuffé (Spaentré barn 2-12 år) (Fre–sön) – 375 kr"));
  assert.equal((await collect(id, { [url]: html.replace("2-12 år", "2-6 år") })).length, 2);
});

test("The Lamp and Hooks named day packages do not read other hotel or treatment pricing", async () => {
  let id = "the-lamp-spa";
  const [day, mid] = rules[id].map(rule => rule.url);
  const pages = {
    [day]: "<section><h3>DAY LIGHT<br>08:00 — 16:00</h3><p>Söndag till fredag 2 095 SEK/person</p><p>Lunch i Spa Lounge</p></section><section><p>Söndag till fredag 100 SEK/person</p></section>",
    [mid]: "<section><h3>MID LIGHT<br>12:00 — 16:00</h3><p>Måndag — Torsdag 1 195 SEK/person Fredag — Söndag 1 395 SEK/person</p><p>Lunch serveras i vår spa lounge</p></section>",
  };
  assert.deepEqual((await collect(id, pages)).map(row => row.prices), [["Söndag till fredag 2 095 SEK/person"], ["Måndag — Torsdag 1 195 SEK/person Fredag — Söndag 1 395 SEK/person"]]);
  assert.equal((await collect(id, { ...pages, [day]: pages[day].replace("DAY LIGHT", "Hotelrum") })).length, 1);
  id = "hooks-herrgard-spa";
  const url = rules[id][0].url;
  const html = "<h1>Dagspa Deluxe</h1><div><h2>Dagspa Deluxe vardag</h2><p>Pris från: 1295 kr, måndag-fredag</p><ul><li>Spaentré 9.00-16.00</li><li>Pokebowl med kyckling eller lax i spabaren</li></ul></div>";
  assert.deepEqual((await collect(id, { [url]: html })).map(row => row.prices), [["Pris från: 1295 kr, måndag-fredag"]]);
  assert.deepEqual(await collect(id, { [url]: html.replace("Spaentré 9.00-16.00", "Hotellrum").replace("Pokebowl med kyckling eller lax i spabaren", "Restaurang") }), []);
});
