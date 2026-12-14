import assert from "node:assert/strict";
import test from "node:test";
import { collectTinnerbacksbadetChristmas } from "../scripts/tinnerbacksbadet-christmas.mjs";
import { timetableHoursFor } from "../src/availability.ts";

const openingUrl = "https://www.medley.se/tinnerbacksbadet/oppettider/";
const articleUrl = "https://www.medley.se/aktuellt/jullov-pa-tinnerbacksbadet/";
const opening = `<head><link rel="canonical" href="${openingUrl}"></head><main>
  <div class="fact-box"><div><h4>Simhall</h4><h3>Avikande öppettider jul och nyår</h3>
  <p>24/12 julafton och 31/12 nyårsafton:</p><p>Simhall, gym och relax öppet 08.00 - 14.00</p>
  <p>25/12 juldagen och 1/1 nyårsdagen:</p><p>Simhall och gym - 08.00 - 16.00</p>
  <p>relax - 09.00 - 16.00</p></div></div></main>`;
const article = `<head><link rel="canonical" href="${articleUrl}"></head><main><article>
  <h1>Jullov på Tinnerbäcksbadet!🎄</h1><time datetime="2026-12-09T09:24:07.405Z">9 dec. 2026</time>
  <h2>21 december – 6 januari</h2></article></main>`;
const sitemap = `<urlset><url><loc>${openingUrl}</loc><lastmod>2026-12-10T08:53:48.627Z</lastmod></url></urlset>`;
const section = (id = "medley-tinnerbacksbadet") => ({ id, exceptions: [], notices: [], holidays: [], hours: [
  { kind: "swim", label: "Simhall", week: Array(7).fill([{ start: 390, end: 1260 }]) },
  { kind: "swim", label: "25-meters bassäng", week: Array(7).fill([{ start: 540, end: 1260 }]) },
  { kind: "entry", label: "Reception", week: Array(7).fill([{ start: 390, end: 1260 }]) },
  { kind: "gym", label: "Gym", week: Array(7).fill([{ start: 390, end: 1260 }]) },
] });
const options = overrides => ({ opening, sitemap, fetchOfficial: async url => {
  assert.equal(url, articleUrl);
  return article;
}, trySource: async (_, action) => { try { return await action(); } catch { return undefined; } }, ...overrides });

test("Tinnerbäcksbadet uses the dated operator edition and separates swimming from other programmes", async () => {
  const updated = section();
  await collectTinnerbacksbadetChristmas(updated, undefined, "2026-12-13", options());
  assert.deepEqual(updated.exceptions.filter(row => row.label).map(({ from, intervals }) => [from, intervals]), [
    ["2026-12-24", [{ start: 480, end: 840 }]],
    ["2026-12-25", [{ start: 480, end: 960 }]],
    ["2026-12-31", [{ start: 480, end: 840 }]],
    ["2027-01-01", [{ start: 480, end: 960 }]],
  ]);
  const read = (index, date = "2026-12-24") => timetableHoursFor(updated, updated.hours[index], date);
  assert.deepEqual(read(0), [{ start: 480, end: 840 }]);
  assert.deepEqual(read(1), [{ start: 540, end: 840 }], "do not extend a named basin");
  assert.deepEqual(read(2), [{ start: 390, end: 1260 }], "do not infer reception times");
  assert.deepEqual(read(3), [{ start: 390, end: 1260 }]);
  assert.deepEqual(read(0, "2026-12-26"), [{ start: 390, end: 1260 }]);
});

test("Tinnerbäcksbadet rejects mismatched editions, preserves same-date last good evidence and never rolls forward", async () => {
  for (const change of [
    { opening: opening.replace("Simhall och gym", "Relax och gym") },
    { opening: opening.replace("<div><h4>Simhall", "<div hidden><h4>Simhall") },
    { sitemap: sitemap.replace("2026-12-10", "2025-12-10") },
    { fetchOfficial: async () => article.replace("2026-12-09", "2025-12-09") },
  ]) {
    const updated = section();
    await collectTinnerbacksbadetChristmas(updated, undefined, "2026-12-13", options(change));
    assert.deepEqual(updated.exceptions, []);
  }
  const later = section();
  await collectTinnerbacksbadetChristmas(later, undefined, "2027-12-13", options());
  assert.deepEqual(later.exceptions, []);
  const another = section("medley-another");
  await collectTinnerbacksbadetChristmas(another, undefined, "2026-12-13", options());
  assert.deepEqual(another.exceptions, []);
  const good = section();
  await collectTinnerbacksbadetChristmas(good, undefined, "2026-12-13", options());
  const fallback = section();
  const independent = { from: "2026-12-31", to: "2026-12-31", kind: "swim", label: "25-meters bassäng", intervals: [] };
  fallback.exceptions.push(independent);
  await collectTinnerbacksbadetChristmas(fallback, good, "2026-12-30", options({ fetchOfficial: async () => { throw new Error("offline"); } }));
  assert.deepEqual(fallback.exceptions, [independent, ...good.exceptions.filter(row => row.from >= "2026-12-30")]);
  assert.deepEqual(timetableHoursFor(fallback, fallback.hours[1], "2026-12-31"), []);
});
