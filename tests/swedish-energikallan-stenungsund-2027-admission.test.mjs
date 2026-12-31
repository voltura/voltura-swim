import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const row = (cells, tag = "td") => "<tr>" + cells.map(c => "<" + tag + ">" + c + "</" + tag + ">").join("") + "</tr>";
const table = (heading, data, caption = "") => "<table>" + (caption ? "<caption>" + caption + "</caption>" : "") + row(heading, "th") + data.map(r => row(r)).join("") + "</table>";
const energy = '<main><h2>Här hittar du våra aktuella priser för 2027:</h2>' +
  table(["ENKEL ENTRÉ", "Pris"], [["Barn födda 2024 eller senare", "0 kr"], ["Barn födda 2009-2023", "75 kr"], ["Pensionär eller studerande", "85 kr"], ["Vuxna födda 2008 eller tidigare", "110 kr"], ["Relaxentré, drop-in, åldersgräns 16 år", "Entré + 110 kr"]]) +
  table(["MÅNADSKORT", "Pris"], [["Barn", "375 kr"], ["Vuxen", "550 kr"], ["Engångskostnad för chiparmband tillkommer vid nya köp", "100 kr"]]) +
  table(["ÅRSKORT", "Pris"], [["Barn bad", "1600 kr"], ["Vuxen bad", "2400 kr"], ["Engångskostnad för chiparmband tillkommer vid nya köp", "100 kr"]]) +
  table(["10-KORT", "Pris"], [["Barn", "660 kr"], ["Vuxen", "950 kr"], ["Pensionär/studerande", "750 kr"], ["Engångskostnad för chiparmband tillkommer vid nya köp", "100 kr"]]) +
  table(["VATTENGYMNASTIK", "Pris"], [["Vuxen 12 gånger", "1250 kr"], ["Pensionär eller studerande 12 gånger", "1040 kr"], ["Engångspass", "130 kr"], ["Engångskostnad för chiparmband tillkommer vid nya köp", "100 kr"]]) +
  table(["SIMSKOLOR", "Pris"], [...["Babysim", "Miniplask", "Minisim", "Plask & lek", "Simlek", "Simskola", "Vuxensimskola", "Crawlkurs"].map(a => [a, "1400 kr"]), ["Engångskostnad för serviceavgift tillkommer", "40 kr"]]) + '</main>';
const relax = '<main><h3>Pris bokningar t.o.m 31 dec 2026</h3><p>279 kr/person (minst 5 personer måndag-lördag, söndagar minst 10 personer).<br>223kr/person vid bokning med 15-30 personer.<br>167kr/person vid bokning med 31-50 personer.</p>' +
  '<h3>Pris bokningar från 1 jan 2027</h3><p>285 kr/person (minst 5 personer måndag-lördag, söndagar minst 10 personer).<br>228kr/person vid bokning med 15-30 personer.<br>171kr/person vid bokning med 31-50 personer.</p><h3>Tillval</h3><p>300 kr/person</p></main>';
const caption = year => 'Tabellen visar priser för engångsentré, 10-kort, 30-kort samt årskort för olika åldersgrupper för ' + year + '.';
const sten = '<main><h1>Priser och villkor</h1>' +
  table(["Åldersgrupp", "Entré", "10-kort*", "30-kort*", "Årskort**"], [["Vuxen", "71 kr", "658 kr", "1646 kr", "1701 kr"], ["Ungdom (7 - 17 år)", "44 kr", "394 kr", "932 kr", "549 kr"], ["Student (med studentkort)", "44 kr", "394 kr", "932 kr", "823 kr"], ["Pensionär", "61 kr", "", "", "1042 kr"]], caption(2026)) +
  table(["Åldersgrupp", "Entré", "10-kort*", "30-kort*", "Årskort**"], [["Vuxen", "71", "660", "1651", "1706"], ["Ungdom (7 - 17 år)", "44", "395", "935", "551"], ["Student (med studentkort)", "44", "395", "935", "826"], ["Pensionär", "61", "", "", "1045"]], caption(2027)) +
  table(["Engångsentré", "Pris 2026"], [["1 vuxen med upp till 3 barn (7-17 år)", "142 kr"], ["2 vuxna med upp till 3 barn (7-17 år)", "186 kr"]]) +
  table(["Engångsentré", "Pris 2027", ""], [["1 vuxen med upp till 3 barn (7-17 år)", "142", ""], ["2 vuxna med upp till 3 barn (7-17 år)", "187", ""]]) +
  '<p>Barn under 7 år går in gratis i sällskap med vuxen som betalar sin entréavgift.</p><p>* Klippkortet är giltigt i 2 år från och med det datum du köpte kortet.</p><p>** Årskort är giltigt i 13 månader från och med det datum du köpte kortet.</p></main>';
async function get(id, day, html) {
  const section = { id }; const failures = [];
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => url.includes("relaxbokning") ? relax : html,
    async (key, run) => { try { return await run(); } catch { failures.push(key); } }, day + "T12:00:00Z", day);
  return { entries: section.admission ?? [], failures };
}
test("Energikällan activates named 2027 admissions and courses on January 1 while retaining exact dated group relax pricing", async () => {
  const before = await get("energikallan", "2026-12-31", energy);
  assert.deepEqual(before.failures, []);
  assert.equal(before.entries.flatMap(a => a.prices).length, 3);
  assert.match(before.entries.at(-2).prices[0], /^279 kr/);
  const after = await get("energikallan", "2027-01-01", energy);
  assert.deepEqual(after.failures, []);
  assert.equal(after.entries.flatMap(a => a.prices).length, 31);
  assert.ok(after.entries[0].prices.includes("Vuxna födda 2008 eller tidigare – 110 kr"));
  assert.match(after.entries.at(-1).prices[0], /^285 kr/);
  const old = await get("energikallan", "2027-01-01", energy.replace("för 2027:", "för 2026:"));
  assert.equal(old.entries.flatMap(a => a.prices).length, 3);
});
test("Stenungsund reads only the selected dated admission family and pass table", async () => {
  for (const [day, expected] of [["2026-12-31", "658"], ["2027-01-01", "660"]]) {
    const { entries, failures } = await get("stenungsund-arena", day, sten);
    assert.deepEqual(failures, []);
    assert.equal(entries.flatMap(a => a.prices).length, 17);
    assert.match(entries.flatMap(a => a.prices).find(t => /^Vuxen [(]10-kort/.test(t)), new RegExp(expected + " kr$"));
  }
  const stale = await get("stenungsund-arena", "2028-01-01", sten);
  assert.equal(stale.entries.flatMap(a => a.prices).length, 1);
});
