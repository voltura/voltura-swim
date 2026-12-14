import assert from "node:assert/strict";
import test from "node:test";
import { collectHydrotrimDropInPrice, hydrotrimDropInUrl, parseHydrotrimDropInPrice, parseHydrotrimDropInRates } from "../scripts/hydrotrim-visitor.mjs";

const rows = [
  { questionTitle: "<p>Vuxen per gång – 110 :-</p>" },
  { questionTitle: "<p>Barn under 15 år – 80 :-</p>" },
  { questionTitle: "<p>Bastu – 70 :-</p>" },
];
const widget = (faqList = rows, uniqueID = "drop-in-bad") => Buffer.from(JSON.stringify({ uniqueID, faqList })).toString("base64");
const page = (encoded = widget(), url = hydrotrimDropInUrl) =>
  '<title>Hydrotrim - Drop-in bad</title><link rel="canonical" href="' + url + '">' +
  '<div id="1348429657" data-widget-id="809fb63aa91c4048bb0d7fa8314f0817" data-widget-config="' + encoded + '"></div>';

test("Hydrotrim rejects the wrong widget and does not infer a single visit from a generic label", () => {
  assert.equal(parseHydrotrimDropInPrice(page()), 110);
  assert.equal(parseHydrotrimDropInRates(page()).child, undefined);
  assert.equal(parseHydrotrimDropInRates(page()).sauna, undefined);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget(rows, "private-hire"))), /Wrong Hydrotrim admission/u);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget(rows.slice(1)))), /Ambiguous/u);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget([...rows, { questionTitle: "Vuxen per gång – 140 :-" }]))), /Ambiguous/u);
  assert.throws(() => parseHydrotrimDropInPrice(page("encoded_invalid_message")), /Missing exact/u);
  assert.throws(() => parseHydrotrimDropInPrice(page(widget(), "https://www.hydrotrim.nu/relaxen")), /Wrong Hydrotrim/u);
});

test("Hydrotrim keeps child and sauna-only rates separate, and preserves them on a source outage", async () => {
  const full = [...rows, ...[
    "Barn under 15 år per gång – 80 :-",
    "Barn under 2 år per gång – Gratis",
    "Endast bastu per gång – 70 :-",
    "Bastu 10 tillfällen – 600 :-",
  ].map(questionTitle => ({ questionTitle }))];
  assert.deepEqual(parseHydrotrimDropInRates(page(widget(full))), { adult: 110, child: 80, infant: 0, sauna: 70, "Bastukort, 10 besök:": 600 });
  const duplicate = [...full, { questionTitle: "Barn under 15 år per gång – 90 :-" }];
  assert.equal(parseHydrotrimDropInRates(page(widget(duplicate))).child, undefined);
  const bundle = parseHydrotrimDropInRates(page(widget([...full, { questionTitle: "Drop-in klippkort vuxen 10 badtillfällen – 1000 :-" },
    { questionTitle: "Halvårskort (Gå så mycket du vill) – 1800 :-" }, { questionTitle: "Helårskort (Gå så mycket du vill) – 2800 :\u00ad-" }])));
  assert.deepEqual([bundle["Badkort för vuxen, 10 besök:"], bundle["Halvårskort för bad:"], bundle["Helårskort för bad:"], bundle["Bastukort, 10 besök:"]], [1000,1800,2800,600]);
  const quiet = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };
  const section = { id: "hydrotrim-eskilstuna", hours: [{ validTo: "2026-12-13" }] };
  await collectHydrotrimDropInPrice(section, undefined, async () => page(widget(full)), quiet);
  assert.deepEqual(section.visit.notes, [
    "Publicerat pris för drop-in-bad, vuxen: 110 kr per besök.",
    "Drop-in-bad för barn under 15 år: 80 kr per besök.",
    "Drop-in-bad för barn under 2 år: gratis.",
    "Enbart bastu: 70 kr per besök.",
    "Bastukort, 10 besök: 600 kr.",
  ]);
  const next = structuredClone(section);
  await collectHydrotrimDropInPrice(next, section, async () => { throw Error("offline"); }, quiet);
  assert.deepEqual(next, section);
  await collectHydrotrimDropInPrice(next, section, async () => page(), quiet);
  assert.deepEqual(next.visit.notes, [section.visit.notes[0]]);
  assert.equal(next.hours[0].validTo, "2026-12-13");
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
