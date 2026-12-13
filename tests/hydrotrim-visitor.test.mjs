import assert from "node:assert/strict";
import test from "node:test";
import { collectHydrotrimDropInPrice, hydrotrimDropInUrl, parseHydrotrimDropInPrice } from "../scripts/hydrotrim-visitor.mjs";

const rows = [
  { questionTitle: "<p>Vuxen per gång – 110 :-</p>" },
  { questionTitle: "<p>Barn under 15 år – 80 :-</p>" },
  { questionTitle: "<p>Bastu – 70 :-</p>" },
];
const widget = (faqList = rows, uniqueID = "drop-in-bad") => Buffer.from(JSON.stringify({ uniqueID, faqList })).toString("base64");
const page = (encoded = widget(), url = hydrotrimDropInUrl) =>
  '<title>Hydrotrim - Drop-in bad</title><link rel="canonical" href="' + url + '">' +
  '<div id="1348429657" data-widget-id="809fb63aa91c4048bb0d7fa8314f0817" data-widget-config="' + encoded + '"></div>';

test("Hydrotrim's official widget only proves the adult single drop-in price", () => {
  assert.equal(parseHydrotrimDropInPrice(page()), 110);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget(rows, "private-hire"))), /Wrong Hydrotrim admission/u);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget(rows.slice(1)))), /Ambiguous/u);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget([...rows, { questionTitle: "Vuxen per gång – 140 :-" }]))), /Ambiguous/u);
  assert.throws(() => parseHydrotrimDropInPrice(page("encoded_invalid_message")), /Missing exact/u);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget(), "https://www.hydrotrim.nu/relaxen")), /Wrong Hydrotrim/u);
});

test("Hydrotrim price notes do not extend the expired water timetable", async () => {
  const section = { id: "hydrotrim-eskilstuna", hours: [{ validTo: "2026-12-13" }], photos: [{ url: "https://example.test/keep.jpg" }] };
  const quiet = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };
  await collectHydrotrimDropInPrice(section, undefined, async url => {
    assert.equal(url, hydrotrimDropInUrl);
    return page();
  }, quiet);
  assert.match(section.visit.notes[0], /110 kr/u);
  assert.equal(section.hours[0].validTo, "2026-12-13");
  assert.equal(section.photos[0].url, "https://example.test/keep.jpg");
  const next = structuredClone(section);
  await collectHydrotrimDropInPrice(next, section, async () => { throw Error("503"); }, quiet);
  assert.deepEqual(next, section);
});
