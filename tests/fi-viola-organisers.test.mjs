import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { reviewSlot } from "../scripts/nordic-review-slots.mjs";

const rows = swimOrganiserReviews.filter(row => row.facilityId === "fi-viola-kodin-uima-allas");
const [first] = rows;
const fixture = read(new URL("./fixtures/fi-viola-organisers-2026-12-31/organisers.projected.html", import.meta.url), "utf8");
const at = "2026-12-31T09:42:00.000Z";
function destination() {
  const [name, operator, municipalityCode, pool, address, environment, reservationOnly] = first.destination;
  const section = { id: first.sectionId, name: pool, website: first.website, address, environment, reservationOnly, amenities: { classes: { available: null } } };
  const f = { id: first.facilityId, name, operator, municipalityCode, sections: [section] };
  return { section, candidate: { market: "fi", facilities: [f] }, reviewedSeed: { market: "fi", facilities: [structuredClone(f)] } };
}
test("Viola-Koti offers organised swimming and baby swimming at the exact reserved pool", async () => {
  assert.equal(rows.length, 2);
  const collector = swimOrganiserCollector(rows);
  const { section, candidate, reviewedSeed } = destination();
  const f = candidate.facilities[0];
  assert.equal(swimOrganiserArticle(fixture, first.url).digest, first.digest);
  assert.deepEqual(collector.swimOrganiserPages(f, section, "2026-12-31").flatMap(p => p.keys).sort(), ["babysim", "classes"]);
  assert.equal(collector.swimOrganiserPages(f, { ...section, address: "Different pool" }, "2026-12-31").length, 0);
  assert.equal(collector.swimOrganiserPages(f, { ...section, reservationOnly: false }, "2026-12-31").length, 0);
  const args = { candidate, reviewedSeed, checkedAt: at, canStartSource: () => true,
    sharedDownload: async () => fixture, report: assert.fail };
  assert.equal(await collector.refreshNordicSwimOrganisers(args), true);
  for (const row of rows) {
    assert.equal(section.amenities[row.key].available, true);
    assert.equal(section.amenities[row.key].source.url, row.url);
    assert.equal(section.amenities[row.key].validTo, "2027-04-24");
  }
  let time = Math.floor(Date.parse(at) / 1_800_000) * 1_800_000 + 1_800_000;
  while (reviewSlot(new Date(time).toISOString()) !== 0) time += 1_800_000;
  const due = new Date(time).toISOString();
  const reports = [];
  const before = structuredClone(section.amenities);
  assert.equal(await collector.refreshNordicSwimOrganisers({ ...args, checkedAt: due,
    report: value => reports.push(value), sharedDownload: async () => fixture.replace("vauva- ja perheuinti, EasySwim Survival", "Cancelled") }), false);
  assert.equal(reports.length, 1);
  assert.deepEqual(section.amenities, before);
  let requests = 0;
  assert.equal(await collector.refreshNordicSwimOrganisers({ ...args, checkedAt: due,
    sharedDownload: async () => { requests++; return fixture; } }), true);
  assert.equal(requests, 1);
  assert.equal(section.amenities.classes.source.checkedAt, due);
  assert.equal(section.amenities.babysim.source.checkedAt, due);
  assert.equal(await collector.refreshNordicSwimOrganisers({ ...args, checkedAt: "2027-04-25T12:00:00Z" }), true);
  assert.deepEqual(section.amenities.classes, { available: null });
  assert.deepEqual(section.amenities.babysim, { available: null });
});
