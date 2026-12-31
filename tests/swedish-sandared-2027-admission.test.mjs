import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const id = "sandaredsbadet";
const oldRule = rules[id].find(r => r.title === "Priser och badentré 2026");
const newRule = rules[id].find(r => r.title === "Priser och badentré 2027");
const row = (cells, tag = "td") => "<tr>" + cells.map(c => "<" + tag + ">" + c + "</" + tag + ">").join("") + "</tr>";
const oldPage = '<main><p>Priser, taxor och avgifter för Sandaredsbadet år 2026 samlar vi här.</p><table><caption>Priser för entré, årskort och månadskort.</caption>' +
  row(["", ...oldRule.priceColumns], "th") + row(["Entré", ...["72", "52", "41", "185", "62", "62", "62"].map(c => c + " kr")]) + '</table></main>';
const rows = [
  ["Vuxen", "73", "730", "1752", "219", "", ""],
  ["Ungdom 12-17 år", "53", "504", "954", "119", "", ""],
  ["Barn 3-11 år", "42", "399", "630", "79", "", ""],
  ["Student***", "63", "630", "1512", "", "840", ""],
  ["Senior 65+***", "63", "630", "1512", "189", "840", "882"],
  ["FaR (Fysisk aktivitet på recept)***", "63", "630", "", "", "840", ""],
  ["Familjebiljett (2 vuxna+3 barn/1vuxen+4 barn", "188", "", "", "", "", ""],
];
const newPage = '<main><h1>Priser Sandaredsbadet</h1><p>Priser för bad i Sandaredsbadet, gäller till och med den 31 december 2027.</p><div id="svid12_59090305160a529974c95c7a"><table>' +
  row(["Entré", "Engångsbiljett", "Rabattkort 12 bad", "Årskort", "1- månadskort", "4- månadskort", "6- månadskort"], "th") +
  rows.map(([label, ...prices]) => row([label, ...prices.map(a => a && a + " kronor")])).join("") +
  '</table></div><p>* Rabattkortet gäller 12 månader från inköpsdatum.</p><p>*** Mot uppvisande av foto- id. och studentlegitimation.</p>' +
  '<p>Vid köp av 1, 4 och 6-månaderskort och årskort och rabattkort 12 bad tillkommer en deposition på 75 kronor.</p></main>';
async function get(today, html = newPage) {
  const section = { id }; const failures = [];
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => {
    assert.ok([oldRule.url, newRule.url].includes(url)); return url === oldRule.url ? oldPage : html;
  }, async (key, run) => { try { return await run(); } catch { failures.push(key); } }, today + "T12:00:00Z", today);
  return { entries: section.admission ?? [], failures };
}
test("Sandared keeps official 2026 prices on New Year's Eve and activates scoped 2027 entrance and pass rates on January 1", async () => {
  const before = await get("2026-12-31");
  assert.equal(before.entries.flatMap(a => a.prices).length, 7);
  assert.ok(before.entries[0].prices.includes("Entré (Vuxna) – 72 kr"));
  assert.deepEqual(before.failures, []);
  const after = await get("2027-01-01");
  assert.equal(after.entries.flatMap(a => a.prices).length, 26);
  assert.equal(after.entries[1].prices[0], "Vuxen (Engångsbiljett) – 73 kronor");
  assert.ok(after.entries[1].prices.includes("Familjebiljett (2 vuxna+3 barn/1 vuxen+4 barn) (Engångsbiljett) – 188 kronor"));
  assert.equal(after.entries.at(-1).terms.length, 3);
  assert.deepEqual(after.failures, []);
  assert.equal((await get("2028-01-01")).entries.flatMap(a => a.prices).length, 0);
  assert.equal((await get("2027-01-01", newPage.replace("31 december 2027", "31 december 2026"))).entries.flatMap(a => a.prices).length, 0);
  const missing = await get("2027-01-01", newPage.replace(">73 kronor</td>", "></td>"));
  assert.equal(missing.entries.find(a => a.title === newRule.title), undefined);
});
