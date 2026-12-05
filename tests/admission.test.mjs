import assert from "node:assert/strict";
import test from "node:test";
import { refreshAdmission } from "../scripts/admission.mjs";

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

test("an approved table column keeps the single-visit audience and price with empty pass columns", async () => {
  const rules = { hall: [{ ...sources.hall[0], priceColumn: "Vid ett tillfälle", labelColumn: "Kundgrupp" }] };
  const html = `<main><h2>Badentré</h2><table><tr><th>Aktivitet</th><th>Kundgrupp</th><th>Vid ett tillfälle</th><th>Årskort</th></tr>
    <tr><td>Simning</td><td>Vuxen</td><td>80 kronor</td><td>1 100 kr</td></tr>
    <tr><td></td><td>Barn</td><td>40</td><td></td></tr></table></main>`;
  const { section } = await run(async () => html, "2026-12-05T08:08:00Z", rules);
  assert.deepEqual(section.admission[0].prices, ["Vuxen (Vid ett tillfälle) – 80 kronor", "Barn (Vid ett tillfälle) – 40 kr"]);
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
