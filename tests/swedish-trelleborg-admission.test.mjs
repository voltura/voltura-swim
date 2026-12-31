import test from "node:test";
import assert from "node:assert/strict";
import sources from "../data/admission-sources.json" with { type: "json" };
import { admissionTableRows } from "../scripts/admission-pdf.mjs";

const cell = (text, x, y) => ({ text, x, y });

test("Anderslöv's dated municipal tariff keeps the 2027 column and the complete split age labels", () => {
  const [old, next] = sources["anderslovs-friluftsbad"];
  assert.equal(old.validTo, "2026-12-31");
  assert.equal(next.validFrom, "2027-01-01");
  assert.equal(next.validTo, "2027-12-31");
  assert.equal(next.advertisedAt, old.advertisedAt);
  const items = [
    cell("Avgift 2026", 322, 730), cell("Avgift 2027", 429, 730),
    cell("Utomhusbad Anderslöv", 119, 321),
    cell("Enkel, barn (3", 119, 300), cell("–", 175, 300), cell("6 år)", 180, 300), cell("20 kronor", 332, 300), cell("25 kronor", 439, 300),
    cell("Enkel, ungdom (7", 119, 278), cell("–", 189, 278), cell("18 år)", 194, 278), cell("30 kronor", 332, 278), cell("40 kronor", 439, 278),
    cell("Enkel, vuxen (från 18 år)", 119, 256), cell("50 kronor", 332, 256), cell("65 kronor", 439, 256),
    cell("Säsongskort, barn", 119, 235), cell("150 kronor", 327, 235), cell("150 kronor", 434, 235),
  ];
  assert.deepEqual(admissionTableRows(items, next.pdfTable), [
    "Enkel, barn (3 – 6 år) – 25 kr", "Enkel, ungdom (7 – 18 år) – 40 kr", "Enkel, vuxen (från 18 år) – 65 kr",
  ]);
  assert.throws(() => admissionTableRows(items.map(i => i.text === "Avgift 2027" ? { ...i, text: "Avgift 2026" } : i), next.pdfTable), /tariff column/);
  assert.throws(() => admissionTableRows(items.filter(i => i.text !== "6 år)"), next.pdfTable), /Incomplete/);
  assert.throws(() => admissionTableRows([...items, cell("99 kronor", 459, 300)], next.pdfTable), /Ambiguous/);
});

test("The 2026 municipal tariff scopes indoor and outdoor admission separately and does not carry into 2027", () => {
  const [outdoor] = sources["anderslovs-friluftsbad"];
  const [indoor, next] = sources["trelleborgs-badhus"];
  assert.equal(indoor.validTo, "2026-12-31");
  assert.equal(next.validFrom, "2027-01-01");
  const table = (heading, end, rows) => [
    cell(heading, 90, 750), ...rows.flatMap(([label, amount], i) => [cell(label, 90, 700 - i * 20), cell(amount + " kronor", 417, 700 - i * 20)]), cell(end, 90, 560),
  ];
  const entries = ["barn", "ungdom", "vuxen", "familj"].map((label, i) => ["Enkel, " + label, [20,30,70,140][i]]);
  assert.deepEqual(admissionTableRows(table(indoor.pdfTable.start, indoor.pdfTable.end, entries), indoor.pdfTable), [
    "Enkel, barn – 20 kr", "Enkel, ungdom – 30 kr", "Enkel, vuxen – 70 kr", "Enkel, familj – 140 kr",
  ]);
  assert.deepEqual(admissionTableRows(table(outdoor.pdfTable.start, outdoor.pdfTable.end, [...entries.slice(0, 2), ["Enkel, vuxen", 50]]), outdoor.pdfTable), [
    "Enkel, barn – 20 kr", "Enkel, ungdom – 30 kr", "Enkel, vuxen – 50 kr",
  ]);
  assert.throws(() => admissionTableRows(table(indoor.pdfTable.start, indoor.pdfTable.end, entries), outdoor.pdfTable), /Missing unique admission PDF heading/);
});
