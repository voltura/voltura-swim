import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import sources from "../data/admission-sources.json" with {type:"json"};

const collect = async (id, pages, today = "2026-12-31", rules = sources[id]) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: rules }, new Map(),
    u => Promise.resolve(pages[u] ?? ""), async (_label, run) => { try { return await run(); } catch { return undefined; } },
    today + "T11:10:00Z", today);
  return section.admission ?? [];
};
const row = (...cells) => "<tr>" + cells.map(cell => "<td>" + cell + "</td>").join("") + "</tr>";
const table = (...rows) => "<table>" + rows.map(cells => row(...cells)).join("") + "</table>";

test("Alléhallen retains child, pensioner, family and ordinary single entry, not annual passes", async () => {
  const id = "allehallen", [prices, conditions] = sources[id].map(rule => rule.url);
  const html = "<main><table><caption>Priser, badet</caption>" +
    row("Typ", "Vuxen", "Barn 7 - 17 år", "Pensionär") + row("Bad", "80 kr", "65 kr", "65 kr") +
    row("Bad för 1 vuxen och högst 3 barn", "195 kr", "-", "-") + row("Bad för 2 vuxna och högst 3 barn", "275 kr", "-", "-") +
    row("Årskort", "1600 kr", "800 kr", "800 kr") + "</table>" +
    "<p>Du behöver ett hänglås till skåpet. Du kan köpa eller hyra det hos oss. Barn 0-6 år badar gratis. Du får betala inträde från det datum barnet fyller 7 år. Barn under 12 år ska ha en vuxen med sig.</p></main>";
  const entries = await collect(id, { [prices]: html, [conditions]: html });
  assert.deepEqual(entries[0].prices, ["Bad (Vuxen) – 80 kr", "Bad (Barn 7 - 17 år) – 65 kr", "Bad (Pensionär) – 65 kr",
    "Bad för 1 vuxen och högst 3 barn (Vuxen) – 195 kr", "Bad för 2 vuxna och högst 3 barn (Vuxen) – 275 kr"]);
  assert.match(entries[1].terms[0], /^Barn 0-6 år badar gratis/);
  assert(!((await collect(id, { [prices]: html.replace("Priser, badet","Priser, gymmet"), [conditions]: html })).some(e => e.prices.length)));
});

test("Gävle lap and relax prices preserve morning cutoff and age scope", async () => {
  const id = "fjarran-hojderbadet", url = sources[id][0].url, rules = sources[id].slice(1);
  const html = "<main><h1>Våra priser</h1><h3>Morgonsim</h3>" + table(["Kategori","Entrépris"],["Morgonsim","80 kronor"]) +
    "<p>Morgonsimning gäller helgfria vardagar klockan 06:30–10:00. Senast inträde klockan 08:30, därefter gäller ordinarie entrépris.</p>" +
    "<h3>Relax</h3>" + table(["Åldersgrupp","Entrépris"],["Vuxen (från 18 år)","255 kronor"],["Pensionär/student","191 kronor"]) +
    "<h3>Morgonrelax</h3>" + table(["Kategori","Entrépris"],["Morgonrelax","120 kronor"]) +
    "<p>Vi har morgonrelax på torsdagar klockan 6.30–10.00. Senast inträde klockan 8.30, därefter gäller ordinarie entrépris. Åldersgräns 18 år.</p>" +
    "<h3>Gymmet</h3>" + table(["Åldersgrupp","Entrépris"],["Vuxen (från 21 år)","140 kronor"],["Pensionär/student","105 kronor"]) + "</main>";
  const entries = await collect(id, { [url]: html }, "2026-12-31", rules);
  assert.deepEqual(entries.map(row => row.prices), [["Morgonsim – 80 kronor"],["Vuxen (från 18 år) – 255 kronor","Pensionär/student – 191 kronor"],["Morgonrelax – 120 kronor"]]);
  assert.match(entries[0].terms[0], /08:30/);
  assert.match(entries[2].terms[0], /torsdagar.*Åldersgräns 18 år/);
});

test("Hässleholm's red departure rate changes exactly at 2027 year end, and expires the reviewed edition", async () => {
  const id = "osterasbadet", titles = ["Röd avgång – rabatt till relaxen (t.o.m. 31 dec 2026)","Röd avgång – rabatt till relaxen (från 1 jan 2027)","Villkor för Röd avgång"];
  const rules = sources[id].filter(r => titles.includes(r.title));
  assert.deepEqual(rules.map(r => r.title), titles);
  const url = rules[0].url, conditions = rules[2].url;
  const html = "<main><h1>Österåsbadet får nya årskort till relaxen och ändrade priser</h1><ul>" +
    "<li>Röd avgång på Relaxavdelningen höjs från 140 till 150 kr.</li><li>Vattengympa: Drop-in höjs från 100 till 150 kr per tillfälle.</li></ul>" +
    "<p>De nya priserna och avgifterna gäller från och med den 1 januari 2027.</p></main>";
  const terms = "<main><h2>Priskategorier</h2><p>Röd avgång Få rabatt på ordnarie entrépris på helgfria vardagar från kl. 11:00-14:00. Du behöver vara ombytt och ute i receptionen innan kl. 14:00. (Erbjudandet gäller ej under skollov).</p></main>";
  const pages = { [url]: html, [conditions]: terms };
  const amounts = async (day, payload=pages) => (await collect(id, payload, day,rules)).flatMap(e=>e.prices);
  assert.deepEqual(await amounts("2026-12-31"),["Röd avgång – Relaxavdelningen: 140 kr"]);
  assert.deepEqual(await amounts("2027-01-01"),["Röd avgång – Relaxavdelningen: 150 kr"]);
  assert.deepEqual(await amounts("2028-01-01"),[]);
  assert.deepEqual(await amounts("2027-01-01",{...pages,[url]:html.replace("1 januari 2027","1 februari 2027")}),[]);
  assert.match((await collect(id,pages,"2027-01-01",rules)).at(-1).terms[0], /helgfria vardagar.*ej under skollov/);
});
