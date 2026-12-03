import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

test("Furuvik reports the pool-area adaptation with its limits while both are confirmed", async () => {
  const venue = venues.find(item => item.id === "furuviks-aventyrspool");
  const source = venue.amenitiesPage.url;
  const barrier = "<p>I dagsläget finns ingen lyft ner i poolen och inga vattenrullstolar att låna.</p>";
  const poolToilet = "<p>Tillgänglighetsanpassade toaletter finns vid huvudentrén, poolområdet, Classic Café.</p>";
  const otherToilet = "<p>Tillgänglighetsanpassade toaletter finns vid huvudentrén, Classic Café.</p>";
  const priorStamp = "2026-12-03T11:00:00Z";
  const stamp = "2026-12-03T13:00:00Z";
  const today = "2026-12-03";
  const run = (guide, checkedAt, previous) => importRegistered(async url => {
    if (url === source) return "<main>" + guide + "</main>";
    return "<main><p>Badets sista öppetdag var den 16 augusti.</p></main>";
  }, (label, read) => {
    if ([venue.name, venue.url, source].includes(label)) return read();
  }, previous, checkedAt, today);

  const facilities = await run(barrier + poolToilet, priorStamp);
  const section = facilities[0].sections[0];
  assert.deepEqual(section.amenities.accessible, { available: true, source: { url: source, checkedAt: priorStamp } });
  assert.ok(section.visit.notes.includes("Tillgänglighet – Anpassad toalett finns vid poolområdet. Bassänglift och vattenrullstolar saknas."));

  const refreshed = await run(barrier + otherToilet, stamp, { facilities });
  const updated = refreshed[0].sections[0];
  assert.equal(updated.amenities.accessible, undefined);
  assert.ok(!updated.visit.notes.some(note => note.startsWith("Tillgänglighet – ")));
  assert.ok(!updated.visit.links.some(link => link.url === source));
});
