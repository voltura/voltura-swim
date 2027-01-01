import test from "node:test";
import assert from "node:assert/strict";
import { parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { refreshSpaAmenities } from "../scripts/visitor-amenities.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };
import rules from "../data/admission-sources.json" with { type: "json" };

const ansia = venues.find(item => item.id === "ansia-badpark");
const ansiaPage = `<head><title>Öppettider</title></head><main><h2>Öppettider 2027</h2><div class="paragraph">Ansia Badpark är öppen alla dagar i veckan från 21 juni. Stängt midsommarafton 25/6.<br><br>Högsäsong 21 juni - 8 augusti<br><br>10.00 - 17.30 (kassan stänger 17.00)<br><br>Lågsäsong 9 augusti - 15 augusti<br>\u200b<br>12.00 - 16.30 (kassan stänger 16.00)</div><div class="paragraph">Ansia Badpark<br>Sorselevägen 1<br>921 41 Lycksele</div></main>`;
const parseAnsia = (day, html = ansiaPage) => parseRegistered(ansia, html, undefined, day, day + "T12:00:00Z").sections[0];

test("Ansia reads published 2027 seasons around formatting-only lines and explicit midsummer exception", () => {
  assert.equal(parseAnsia("2026-12-31").closure.to, "2027-06-20");
  const summer = parseAnsia("2027-06-25");
  assert.deepEqual(summer.exceptions.filter(x => x.from === "2027-06-25").map(x => x.intervals), [[], []]);
  assert.deepEqual(summer.exceptions.filter(x => x.from === "2027-06-26").map(x => x.intervals), [
    [{ start: 600, end: 1050 }], [{ start: 600, end: 1020 }],
  ]);
  assert.deepEqual(summer.exceptions.filter(x => x.from === "2027-08-09").map(x => x.intervals), [
    [{ start: 720, end: 990 }], [{ start: 720, end: 960 }],
  ]);
  assert.equal(parseAnsia("2027-08-16").closure.from, "2027-08-16");
  assert.throws(() => parseAnsia("2027-06-25", ansiaPage.replace("25/6", "26/6")), /Unclear Ansia daily programme or midsummer closure/);
  assert.throws(() => parseAnsia("2027-06-25", ansiaPage.replace("12.00 - 16.30", "Tider saknas")), /Invalid Ansia season/);
});

const id = "nybrostrandsbadet";
const rows = [
  ["Barn 0-3 år", 0], ["Barn 4-11 år", 35], ["Barn 12-17 år", 55], ["Vuxen", 70], ["Pensionär", 60],
  ["Säsongskort Familj 4 pers varav minst 1-2 vuxna", 2250], ["Säsongskort barn 4-11 år", 475],
  ["Säsongskort barn 12-18 år", 590], ["Säsongskort vuxen", 830], ["Säsongskort pensionär", 720],
];
const table = (heading, pairs, year = "2027") => '<table><tr><th>' + heading + '</th><th>' + year + '</th></tr>' +
  pairs.map(([label, amount]) => '<tr><td>' + label + '</td><td>' + amount + '</td></tr>').join("") + '</table>';
const admissionPage = "<main><h1>Våra taxor för hyra av lokaler 2027</h1>" +
  table("Familjebad - entré", [["Vuxen", 100]]) + table("Nybrostrandsbadet - entré", rows) +
  table("Nybrostrandsbadet - pris per bana och timme", [["Träning övriga", 302]]) + "</main>";
async function admission(day, html = admissionPage) {
  const section = { id }; const failures = [];
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => {
    assert.match(url, /lokaler-2027$/u); return html;
  }, async (key, run) => { try { return await run(); } catch { failures.push(key); } }, day + "T12:00:00Z", day);
  return { prices: section.admission?.flatMap(a => a.prices) ?? [], failures };
}
test("Nybrostrandsbadet uses its exact 2027 entrance table, never sibling or pre-effective prices", async () => {
  assert.deepEqual((await admission("2026-12-31")).prices, []);
  const result = await admission("2027-01-01");
  assert.deepEqual(result.prices, rows.map(([label, amount]) => label + " (2027) – " + amount + " kr"));
  assert.deepEqual(result.failures, []);
  assert.deepEqual((await admission("2027-01-01", admissionPage.replace("Nybrostrandsbadet - entré", "Annan anläggning"))).prices, []);
  assert.deepEqual((await admission("2027-01-01", admissionPage.replace(">70</td>", ">Ej publicerat</td>"))).prices, []);
  assert.deepEqual((await admission("2028-01-01")).prices, []);
});

test("Yasuragi's current restaurant directory proves only the venue-adjacent Nagi service", async () => {
  const v = venues.find(item => item.id === "yasuragi");
  const source = v.spaAmenityPages.find(page => page.keys.includes("cafe"));
  const section = { amenities: { cafe: { available: null } } };
  const page = '<main><h1>Mat &amp; Dryck</h1><ul><li>Restaurang Nagi: Belägen i anslutning till det japanska badet, slå dig ner i din yukata och njut av enkla, genuina japanska rätter.</li></ul></main>';
  const stamp = "2026-12-31T12:00:00Z";
  const get = html => refreshSpaAmenities(section, undefined, { ...v, spaAmenityPages: [source] },
    async url => { assert.equal(url, "https://yasuragi.se/mat-dryck/"); return html; }, async (_key, run) => { try { return await run(); } catch { return undefined; } }, stamp);
  assert.deepEqual((await get(page)).cafe, { available: true, source: { url: source.url, checkedAt: stamp } });
  assert.deepEqual((await get(page.replace("Restaurang Nagi:", "Annan restaurang:"))).cafe, { available: null });
});
