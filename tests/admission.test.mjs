import assert from "node:assert/strict";
import test from "node:test";
import { refreshAdmission } from "../scripts/admission.mjs";
import { admissionTableRows } from "../scripts/admission-pdf.mjs";

const url = "https://bad.example.se/entre";
const sources = { hall: [{ url, title: "Priser och badentré", heading: "Badentré", match: "Badentré",
  prices: true, terms: "förbokas" }] };

function page(adult) {
  return `<main><h2>Badentré</h2><table><tbody><tr><td>Vuxen</td><td>${adult} kr (barn 50 kr)</td></tr>
    <tr><td>Familj</td><td>150 kr</td><td>175 kr</td></tr></tbody></table><p>Gruppbad ska förbokas.</p>
    <h2>Gym och andra anläggningar</h2><p>Gymkort 2600 kr</p><p>Privat bad förbokas.</p></main>`;
}

async function run(fetchOfficial, stamp, rules = sources, previous) {
  const section = { id: "hall" };
  const failures = [];
  await refreshAdmission([{ name: "Simhallen", sections: [section] }], rules, new Map(previous ? [["hall", previous]] : []),
    fetchOfficial, async (source, fetch) => {
      try { return await fetch(); } catch { failures.push(source); }
    }, stamp, stamp.slice(0, 10));
  return { section, failures };
}

test("the scheduled admission refresh updates a scoped changing price and leaves unrelated tariffs out", async () => {
  const first = await run(async source => { assert.equal(source, url); return page(90); }, "2026-12-05T08:08:00Z");
  const second = await run(async () => page(95), "2026-12-05T08:38:00Z", sources, first.section);
  assert.deepEqual(first.section.admission[0].prices, ["Vuxen – 90 kr (barn 50 kr)"]);
  assert.deepEqual(second.section.admission, [{ title: "Priser och badentré", url, checkedAt: "2026-12-05T08:38:00Z", scope: "Badentré",
    prices: ["Vuxen – 95 kr (barn 50 kr)"], terms: ["Gruppbad ska förbokas."] }]);
  assert.deepEqual(second.failures, []);
});

test("an unavailable admission source keeps its last verified link and date without repeating old rates", async () => {
  const first = await run(async () => page(90), "2026-12-05T08:08:00Z");
  const outage = await run(async () => { throw new Error("Unavailable"); }, "2026-12-05T08:38:00Z", sources, first.section);
  const replacement = await run(async () => "<main><p>Page moved</p></main>", "2026-12-05T09:08:00Z", sources, first.section);
  const orphaned = await run(async () => page(90), "2026-12-05T09:38:00Z", {}, first.section);
  assert.deepEqual(outage.section.admission, [{ title: "Priser och badentré", url, checkedAt: "2026-12-05T08:08:00Z", scope: "Badentré", prices: [], terms: [] }]);
  assert.deepEqual(replacement, outage);
  assert.equal(orphaned.section.admission, undefined);
});

test("a dated price list can remain available as a link after the published validity", async () => {
  const rules = { hall: [{ ...sources.hall[0], validTo: "2026-08-31" }] };
  const { section } = await run(async () => page(90), "2026-12-05T08:08:00Z", rules);
  assert.deepEqual(section.admission, [{ title: "Priser och badentré", url, checkedAt: "2026-12-05T08:08:00Z", prices: [], terms: [] }]);
});

test("annual admission headings expire old prices and follow the operator's next edition", async () => {
  const rules = { hall: [{ ...sources.hall[0], selector: "main", editionHeading: "^Priser (20\\d{2})$" }] };
  const html = year => `<main><h1>Priser ${year}</h1>${page(90).replace(/<\/?main>/gu, "")}</main>`;
  const current = await run(async () => html(2026), "2026-12-31T12:00:00Z", rules);
  const stale = await run(async () => html(2026), "2027-01-01T12:00:00Z", rules, current.section);
  const replacement = await run(async () => html(2027).replace("90 kr", "95 kr"), "2027-01-02T12:00:00Z", rules, stale.section);
  assert.deepEqual(current.section.admission[0].prices, ["Vuxen – 90 kr (barn 50 kr)"]);
  assert.deepEqual(stale.section.admission[0].prices, []);
  assert.deepEqual(stale.section.admission[0].terms, []);
  assert.deepEqual(stale.failures, []);
  assert.deepEqual(replacement.section.admission[0].prices, ["Vuxen – 95 kr (barn 50 kr)"]);
});

test("reviewed PDF admission tables use the charged amount and reject missing or ambiguous rows", () => {
  const cell = (text, x, y) => ({ text, x, y });
  const table = { start: "Dagsentré", end: "10 kort", labelX: [50, 80], amountX: [240, 260], count: 2,
    labels: "^(?:Vuxen|Barn)$", context: "^Simhall$" };
  const items = [
    cell("Dagsentré", 50, 100),
    cell("Vuxen", 50, 80), cell("64,75", 200, 80), cell("65,00", 245, 79), cell("Simhall", 300, 79),
    cell("Barn", 50, 60), cell("Gratis", 245, 60), cell("Simhall", 300, 60),
    cell("Vuxen", 50, 50), cell("100", 245, 50), cell("Idrottshall", 300, 50),
    cell("10 kort", 50, 40), cell("Vuxen", 50, 30), cell("550", 245, 30), cell("Simhall", 300, 30),
    cell("10 kort", 50, 20),
  ];
  assert.deepEqual(admissionTableRows(items, table), ["Vuxen – 65 kr", "Barn – Gratis"]);
  assert.throws(() => admissionTableRows(items.filter(item => item.text !== "Gratis"), table), /ambiguous/iu);
  assert.throws(() => admissionTableRows(items.filter(item => item.y !== 60), table), /incomplete/iu);
  assert.throws(() => admissionTableRows([...items, cell("80", 249, 80)], table), /ambiguous/iu);
});

test("an approved table column keeps the single-visit audience and price with empty pass columns", async () => {
  const rules = { hall: [{ ...sources.hall[0], priceColumn: "Vid ett tillfälle", labelColumn: "Kundgrupp" }] };
  const html = `<main><h2>Badentré</h2><table><tr><th>Aktivitet</th><th>Kundgrupp</th><th>Vid ett tillfälle</th><th>Årskort</th></tr>
    <tr><td>Simning</td><td>Vuxen</td><td>80 kronor</td><td>1 100 kr</td></tr>
    <tr><td></td><td>Barn</td><td>40</td><td></td></tr></table></main>`;
  const { section } = await run(async () => html, "2026-12-05T08:08:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Vuxen (Vid ett tillfälle) – 80 kronor", "Barn (Vid ett tillfälle) – 40 kr"]);
});

test("reviewed audience columns retain each single-visit price", async () => {
  const rules = { hall: [{ url, title: "Badentré", heading: "Badentré", prices: true,
    priceColumns: ["Vuxen", "Barn"], priceRows: "^Bad " }] };
  const html = '<main><h2>Badentré</h2><table><tr><th>Entré</th><th>Vuxen</th><th>Barn</th><th>Årskort</th></tr>' +
    "<tr><td>Bad ordinarie</td><td>90 kr</td><td>Fri entré</td><td>850 kr</td></tr>" +
    "<tr><td>Bad vardagar</td><td>70 kr</td><td>-</td><td>-</td></tr></table></main>";
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, [
    "Bad ordinarie (Vuxen) – 90 kr", "Bad ordinarie (Barn) – Fri entré", "Bad vardagar (Vuxen) – 70 kr",
  ]);
});

test("grouped paragraphs retain the audience for a single visit", async () => {
  const rules = { hall: [{ url, title: "Badentré", heading: "Badentré", rows: "p", prices: true,
    lineBreakRows: true, audienceLine: "^Entréavgift (?:vuxen|barn)$", priceRows: " – Engångsbad",
    terms: "^Betala med kort\\.$" }] };
  const html = '<main><h2>Badentré</h2><p>Betala med kort.<br>Entréavgift vuxen<br>Engångsbad 90 kr<br>Årskort 850 kr</p>' +
    "<p>Entréavgift barn<br>Engångsbad fri entré</p><p>Engångsbad 50 kr</p></main>";
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, [
    "Entréavgift vuxen – Engångsbad 90 kr", "Entréavgift barn – Engångsbad fri entré",
  ]);
  assert.deepEqual(section.admission[0].terms, ["Betala med kort."]);
});

test("adjacent paragraphs share an audience only within the reviewed price group", async () => {
  const rules = { hall: [{ url, title: "Badentré", selector: "main", rows: ".tariff", prices: true,
    lineBreakRows: true, audienceLine: "^Badkort", priceRows: " – 1 bad:", terms: "^Betala med kort\\.$" }] };
  const html = '<main><div class="tariff"><p>Badkort vuxen</p><p>1 bad: 70:-<br>10 bad: 630:-</p></div>' +
    '<div class="tariff"><p>Badkort ungdom</p><p>1 bad: 40:-</p><p>Betala med kort.</p></div>' +
    '<div class="tariff"><p>1 bad: 30:-</p></div></main>';
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Badkort vuxen – 1 bad: 70:-", "Badkort ungdom – 1 bad: 40:-"]);
  assert.deepEqual(section.admission[0].terms, ["Betala med kort."]);
});

test("audience headings qualify prices only within their own groups", async () => {
  const rules = { hall: [{ url, title: "Badentré", heading: "Motionssim", rows: "li", prices: true,
    audienceHeading: "h4", priceRows: " – Engångsbiljett:" }] };
  const html = `<main><h2>Motionssim</h2><h3>Entrépriser</h3>
    <h4>Vuxen</h4><ul><li>Engångsbiljett: 95 konor.</li><li>Årskort: 850 kr</li></ul>
    <h4>Barn</h4><ul><li>Engångsbiljett: Fri entré</li></ul>
    <h3>Grupppriser</h3><ul><li>Engångsbiljett: 300 kr</li></ul>
    <h2>Relax</h2><h4>Vuxen</h4><ul><li>Engångsbiljett: 200 kr</li></ul></main>`;
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Vuxen – Engångsbiljett: 95 kronor.", "Barn – Engångsbiljett: Fri entré"]);
});

test("reviewed audience markers can share a page with prices in the paragraphs that follow", async () => {
  const rules = { hall: [{ url, title: "Badentré", heading: "Badentré", rows: "p", prices: true, lineBreakRows: true,
    audienceHeading: "h3,.audience", audienceLine: "^Ungdom$", priceRows: " – Engångspris:" }] };
  const html = `<main><h2>Badentré</h2><h3>Barn</h3><p>Engångspris: 35 kr<br>Klippkort: 350 kr</p>
    <p class="audience">Vuxen</p><p>Engångspris: 65 kr<br>Ungdom<br>Engångspris: 45 kr</p>
    <h3>Abonnemang</h3><p>Årskort: 600 kr</p>
    <h2>Relax</h2><p>Engångspris: 120 kr</p></main>`;
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Barn – Engångspris: 35 kr", "Vuxen – Engångspris: 65 kr",
    "Ungdom – Engångspris: 45 kr"]);
});

test("a caption selects the city single-entry table within its reviewed section", async () => {
  const tariff = (caption, charge) => `<table><caption><h3>${caption}</h3></caption>
    <tr><th></th><th>Pris</th></tr><tr><td>Vuxna</td><td>${charge} kr</td></tr></table>`;
  const other = tariff("Övriga simhallar", 95);
  const hall = tariff("Eriksdalsbadet", 105);
  const passes = tariff("Eriksdalsbadet", 940);
  const html = `<main><div id="engangsentre">${other}${hall}</div><div>${passes}</div></main>`;
  const rules = { hall: [{ url, title: "Badentré", selector: "#engangsentre", caption: "Eriksdalsbadet", prices: true }] };
  const { section, failures } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(failures, []);
  assert.equal(section.admission[0].scope, "Eriksdalsbadet");
  assert.deepEqual(section.admission[0].prices, ["Vuxna – 105 kr"]);
  const changed = await run(async () => html.replace(hall, hall + hall), "2026-12-06T09:30:00Z", rules, section);
  assert.equal(changed.failures.length, 1);
  assert.deepEqual(changed.section.admission[0].prices, []);
  assert.equal(changed.section.admission[0].checkedAt, "2026-12-06T09:00:00Z");
});

test("a reviewed line-break tariff retains each audience, including free admission", async () => {
  const rules = { hall: [{ url, title: "Badentré", heading: "Engångsentré bad", prices: true, lineBreakRows: true,
    terms: "köpa på plats" }] };
  const html = `<main><h3>Engångsentré bad</h3><div>
    <p>Vuxen: 106 kronor<br>Pensionär: 85 kronor<br>Barn 0–3 år avgiftsfritt</p>
    <p>Engångsbiljett går bara att köpa på plats i badhuset.</p>
    </div><h3>Klippkort bad</h3><p>Vuxen: 960 kronor</p></main>`;
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Vuxen: 106 kronor", "Pensionär: 85 kronor", "Barn 0–3 år avgiftsfritt"]);
  assert.deepEqual(section.admission[0].terms, ["Engångsbiljett går bara att köpa på plats i badhuset."]);
});

test("Medley rates keep labels, prices and entry-band fees within the reviewed accordion", async () => {
  const row = (label, charge) => `<li class="price-item"><div class="price-label">${label}</div><div class="price-value">${charge}</div></li>`;
  const html = `<main><div class="toggle-wrapper">
    <p>Entréband tillkommer. Kan hyras för 10 kr.</p><h4>BadEntré</h4>
    <ul>${row("Vuxen", "115 kr")}${row("Student", "95")}${row("Barn", "Gratis")}</ul>
    <h4>Träning inkl. bad</h4><ul>${row("Vuxen", "190 kr")}</ul></div>
    <div class="toggle-wrapper"><h4>Klippkort</h4><p>Entréband kostar 150 kr vid köp av klippkort.</p></div></main>`;
  const rules = { hall: [{ url, title: "Badentré", heading: "BadEntré", format: "medley", prices: true, terms: "entréband" }] };
  const { section } = await run(async () => html, "2026-12-06T09:00:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Vuxen – 115 kr", "Student – 95 kr", "Barn – Gratis"]);
  assert.deepEqual(section.admission[0].terms, ["Entréband tillkommer. Kan hyras för 10 kr."]);
});

test("a booking app can be linked after its official operator confirms the exact product", async () => {
  const operator = "https://bad.example.se/dagspa/";
  const booking = "https://booking.example.se/pass?id=spa";
  const rules = { hall: [{ url: booking, title: "Boka dagspa", advertisedAt: operator }] };
  const from = "2026-12-05T08:08:00Z";
  const first = await run(async url => {
    assert.equal(url, operator);
    return `<main><a href="${booking}">Boka</a></main>`;
  }, from, rules);
  const changed = await run(async () => `<main><a href="${booking}2">Boka</a></main>`, "2026-12-05T08:38:00Z", rules, first.section);
  const unavailable = await run(async () => { throw new Error("Unavailable"); }, "2026-12-05T09:08:00Z", rules, first.section);
  const errorPage = await run(async () => "<title>Page not found</title><p>Try again later.</p>",
    "2026-12-05T09:38:00Z", rules, first.section);
  assert.deepEqual(first.section.admission, [{ title: "Boka dagspa", url: booking, checkedAt: from, prices: [], terms: [] }]);
  assert.equal(changed.section.admission, undefined);
  assert.deepEqual(changed.failures, []);
  assert.deepEqual(unavailable.section, first.section);
  assert.deepEqual(unavailable.failures, ["Simhallen admission · " + operator]);
  assert.deepEqual(errorPage, unavailable);
});

test("an adopted inline tariff list keeps exact audience and family qualifiers, excludes kayak rental and refuses loss", () => {
  const table={page:1, requiredText:"Pool tariff",requiredTexts:["Reviewed 2026","Family terms"],
    start:"Daily admission",end:"Equipment hire",labelX:[107,109],inlineAmount:true,labels:"^(Adult|Child|Family)$",
    labelSuffixes:{Family:" (one adult and child)"},count:3};
  const item=(text,y,x=108)=>({text,x,y});
  const rows=[item("Pool tariff",700),item("Reviewed 2026",690),item("Daily admission",660),item("Adult: 60 kr",640),
    item("Child: 0 kr",620),item("Family: 660 kr",600),item("Family terms",580),item("Equipment hire",550),item("Adult: 75 kr",530)];
  assert.deepEqual(admissionTableRows(rows,table),["Adult – 60 kr","Child – 0 kr","Family (one adult and child) – 660 kr"]);
  assert.throws(()=>admissionTableRows(rows.filter(x=>x.text!=="Family terms"),table),/facility scope/);
  assert.throws(()=>admissionTableRows(rows.filter(x=>x.text!=="Child: 0 kr"),table),/Incomplete inline/);
  assert.throws(()=>admissionTableRows([...rows,item("Adult: 65 kr",630)],table),/Ambiguous inline/);
});

test("an adopted compact tariff isolates the year immediately above the right facility table", () => {
  const item=(text,x,y)=>({text,x,y});
  const table={page:4,start:"Entrance",end:"Rental",requiredText:"Outdoor pool",requiredTextX:[233,235],
    columnHeading:"2027",columnHeadingMaxGap:25,labelX:[104,106],amountX:[450,486],labels:"^(Adult|Child)$",count:2};
  const rows=[item("Outdoor pool",105,500),item("2027",462,480),item("Outdoor pool",234,310),
    item("2027",462,274),item("Entrance",105,250),item("Adult",105,236),item("60",485,236),
    item("Child",105,222),item("Gratis",450,222),item("Rental",105,136)];
  assert.deepEqual(admissionTableRows(rows,table),["Adult – 60 kr","Child – Gratis"]);
  assert.throws(()=>admissionTableRows(rows.filter(r=>r.y!==274),table),/tariff column/);
  assert.throws(()=>admissionTableRows(rows.filter(r=>r.x!==234),table),/facility scope/);
});
