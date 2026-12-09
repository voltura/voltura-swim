import assert from "node:assert/strict";
import test from "node:test";
import { parseHafnarfjordurPool, hafnarfjordurVenuesForRefresh } from "../scripts/hafnarfjordur-pool-hours.mjs";

const source = { url: "https://hafnarfjordur.is/sundlaug/asvallalaug/", checkedAt: "2026-12-08T10:00:00Z" };

// Captured page HTML shape, 2026-12-09 (live raw HTML: per-day <li>
// lines under "Almennur opnunartími" + the standing holiday table).
const poolPage = (regular, rows) => `<main>
<h2>Sundlaug</h2>
<ul>${regular.map(line => `<li>${line}</li>`).join("")}</ul>
<h3>Opnunartímar á almennum frídögum</h3>
<table>
<tr><th>Frídagar</th><th>Opnunartímar</th></tr>
${rows.map(([name, value]) => `<tr><td>${name}</td><td>${value}</td></tr>`).join("")}
</table>
<table>
<tr><th>Verðskrá</th><th>kr.</th></tr>
<tr><td>Eitt skipti fullorðinna (18–66 ára)</td><td>1.250 kr.</td></tr>
</table>
</main>`;

const christmasRows = (gamlardagur) => [
  ["Þorláksmessa", "06:30-17:00"],
  ["Aðfangadagur jóla", "06:30-13:00"],
  ["Jóladagur", "Lokað"],
  ["Annar í jólum", "08:00-17:00"],
  ["Gamlársdagur", gamlardagur],
  ["Nýársdagur", "Lokað"],
];

// Full 17-row standing holiday tables, verbatim from the live pages
// 2026-12-09. Ásvallalaug's page misspells "Annar í páskum" as
// "Anna í páskum"; Suðurbæjarlaug writes Gamlársdagur "06:30-13.00".
const asvallalaugRows = [
  ["Skírdagur", "08:00-17:00"],
  ["Föstudagurinn langi", "Lokað"],
  ["Páskadagur", "08:00-17:00"],
  ["Anna í páskum", "08:00-17:00"],
  ["Sumardagurinn fyrsti", "08:00-17:00"],
  ["Verkalýðsdagurinn", "Lokað"],
  ["Uppstigningardagur", "08:00-17:00"],
  ["Hvítasunnudagur", "Lokað"],
  ["Annar í hvítasunnu", "08:00-17:00"],
  ["Þjóðhátíðardagurinn", "Lokað"],
  ["Frídagur verslunarmanna", "08:00-17:00"],
  ...christmasRows("06:30-11:00"),
];

const sudurbaejarlaugRows = [
  ["Skírdagur", "08:00-17:00"],
  ["Föstudagurinn langi", "08:00-17:00"],
  ["Páskadagur", "Lokað"],
  ["Annar í páskum", "08:00-17:00"],
  ["Sumardagurinn fyrsti", "08:00-17:00"],
  ["Verkalýðsdagurinn", "Lokað"],
  ["Uppstigningardagur", "08:00-17:00"],
  ["Hvítasunnudagur", "08:00-17:00"],
  ["Annar í hvítasunnu", "08:00-17:00"],
  ["Þjóðhátíðardagurinn", "Lokað"],
  ["Frídagur verslunarmanna", "08:00-21:00"],
  ...christmasRows("06:30-13.00"),
];

const sundhollRows = [
  ["Skírdagur", "Lokað"],
  ["Föstudagurinn langi", "Lokað"],
  ["Páskadagur", "Lokað"],
  ["Annar í páskum", "Lokað"],
  ["Sumardagurinn fyrsti", "Lokað"],
  ["Verkalýðsdagurinn", "Lokað"],
  ["Uppstigningardagur", "Lokað"],
  ["Hvítasunnudagur", "Lokað"],
  ["Annar í hvítasunnu", "Lokað"],
  ["Þjóðhátíðardagurinn", "09:00-16:00"],
  ["Frídagur verslunarmanna", "Lokað"],
  ["Þorláksmessa", "06:30-17:00"],
  ["Aðfangadagur jóla", "06:30-11:00"],
  ["Jóladagur", "Lokað"],
  ["Annar í jólum", "Lokað"],
  ["Gamlársdagur", "06:30-11:00"],
  ["Nýársdagur", "Lokað"],
];

const asvallalaug = poolPage([
  "Mánudaga–fimmtudaga 06:30–22:00",
  "Föstudaga 06:30–20:00",
  "Laugardaga 08:00–18:00",
  "Sunnudaga 08:00–17:00",
], asvallalaugRows);

const sudurbaejarlaug = poolPage([
  "Mánudaga–fimmtudaga 06:30–22:00",
  "Föstudaga 06:30–20:00",
  "Laugardaga 08:00–18:00",
  "Sunnudaga 08:00–21:00",
], sudurbaejarlaugRows);

const sundholl = poolPage([
  "Mánudaga - föstudaga 06:30 - 21:00",
  "Laugardag - sunnudag Lokað",
], sundhollRows);

const I = (start, end) => [{ start, end }];
const exception = (day, intervals) => ({ from: day, to: day, kind: "swim", intervals });

test("Hafnarfjörður: Ásvallalaug week and Christmas table (31 Dec to 11:00)", () => {
  const parsed = parseHafnarfjordurPool(asvallalaug, source, "asvallalaug");
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1320), I(390, 1200), I(480, 1080), I(480, 1020)]);
  assert.deepEqual(parsed.exceptions, [
    exception("2026-12-23", I(390, 1020)),
    exception("2026-12-24", I(390, 780)),
    exception("2026-12-25", []),
    exception("2026-12-26", I(480, 1020)),
    exception("2026-12-31", I(390, 660)),
    exception("2027-01-01", []),
  ]);
});

test("Hafnarfjörður: Suðurbæjarlaug Sunday 21:00, 31 Dec to 13:00", () => {
  const parsed = parseHafnarfjordurPool(sudurbaejarlaug, source, "sudurbaejarlaug");
  assert.deepEqual(parsed.hours[0].week[6], I(480, 1260));
  assert.deepEqual(parsed.exceptions[4], exception("2026-12-31", I(390, 780)));
});

test("Hafnarfjörður: Sundhöll weekdays only, full holiday table, 1 Jan closed", () => {
  const parsed = parseHafnarfjordurPool(sundholl, source, "sundholl");
  assert.deepEqual(parsed.hours[0].week,
    [I(390, 1260), I(390, 1260), I(390, 1260), I(390, 1260), I(390, 1260), [], []]);
  assert.deepEqual(parsed.exceptions, [
    exception("2026-12-23", I(390, 1020)),
    exception("2026-12-24", I(390, 660)),
    exception("2026-12-25", []),
    exception("2026-12-26", []),
    exception("2026-12-31", I(390, 660)),
    exception("2027-01-01", []),
  ]);
});

test("Hafnarfjörður: throws on the 2025-notice values and an unknown pool", () => {
  const notice2025 = poolPage([
    "Mánudaga–fimmtudaga 06:30–22:00",
    "Föstudaga 06:30–20:00",
    "Laugardaga 08:00–18:00",
    "Sunnudaga 08:00–17:00",
  ], [
    ["Þorláksmessa", "06:30-18:00"],
    ["Aðfangadagur", "08:00-13:00"],
    ["Jóladagur", "Lokað"],
    ["Annar í jólum", "08:00-17:00"],
    ["Gamlársdagur", "06:30-13:00"],
    ["Nýársdagur", "Lokað"],
  ]);
  assert.throws(() => parseHafnarfjordurPool(notice2025, source, "asvallalaug"), /Unexpected Hafnarfjörður Christmas hours/);
  assert.throws(() => parseHafnarfjordurPool(asvallalaug, source, "kopavogslaug"), /Unknown/);
});

test("Hafnarfjörður: refresh descriptors cover 3 pools", () => {
  assert.equal(hafnarfjordurVenuesForRefresh().length, 3);
});
