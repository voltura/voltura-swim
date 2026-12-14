import assert from "node:assert/strict";
import test from "node:test";
import sources from "../data/admission-sources.json" with { type: "json" };
import {admissionTableRows} from "../scripts/admission-pdf.mjs";

test("Östra Göinge outdoor tariff uses only the official outdoor adult day-ticket column", () => {
  const {pdfTable,caption,validFrom,requiredPriceRows}=sources.trollabadet[0];
  assert.deepEqual(sources.trollabadet, sources.hanaskogsbadet);
  assert.equal(caption, "Dagsbiljett för vuxna (18+)");
  assert.equal(validFrom, "2026-01-01");
  assert.equal(requiredPriceRows, 1);
  const items = [
    ["Entré, friluftsbad", 189.8, 611.3],
    ["Dagsbiljett", 73.8, 560.4],
    ["25 kr", 300.6, 560.4], ["50 kr", 357.3, 560.4], ["110 kr", 428.2, 560.4],
    ["Säsongskort", 73.8, 516.7], ["500 kr", 357.3, 516.7],
    ["Entré, inomhusbad", 189.8, 462.9],
    ["Dagsbiljett", 73.8, 413.1], ["75 kr", 357.3, 413.1],
  ].map(([text,x,y])=>({text,x,y}));
  assert.deepEqual(admissionTableRows(items,pdfTable), ["Dagsbiljett – 50 kr"]);
  assert.throws(()=>admissionTableRows(items.filter(i=>i.text!=="50 kr"),pdfTable), /Ambiguous admission PDF row/);
  assert.throws(()=>admissionTableRows(items.slice(0,7),pdfTable), /Missing end of admission PDF table/);
});
