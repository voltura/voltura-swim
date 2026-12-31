import test from "node:test";
import assert from "node:assert/strict";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { reviewSlot } from "../scripts/nordic-review-slots.mjs";

const reviewed = swimOrganiserReviews.find(row => row.facilityId === "fi-oriveden-uimahalli");
const fixture = `<html><head><title>Vauvauinti Orivesi, kevät 2027</title><link rel="canonical" href="${reviewed.url}"></head><body><main><h1>Vauvauinti Orivesi, kevät 2027</h1><p>10.1.2027 – 23.5.2027</p><p>${reviewed.proof}</p></main></body></html>`;
// Synthetic article keeps the test focused on the reviewed field ownership and
// expiry. Production digest is separately verified against the live course.
const collector = swimOrganiserCollector([{...reviewed, digest: swimOrganiserArticle(fixture, reviewed.url).digest}]);
const [name, operator, municipalityCode, pool, address, environment, reservationOnly] = reviewed.destination;
test("Orivesi baby swimming is available only at the exact indoor hall for the published spring term", async () => {
  const section = { id: reviewed.sectionId, name: pool, website: reviewed.website, address, environment, reservationOnly,
    amenities: { classes: { available: true } } };
  const f = { id: reviewed.facilityId, name, operator, municipalityCode, sections: [section] };
  const candidate = { market: "fi", facilities: [f] };
  const reviewedSeed = structuredClone(candidate);
  assert.equal(collector.swimOrganiserPages(f, section, "2026-12-31").length, 1);
  assert.equal(collector.swimOrganiserPages(f, { ...section, address: "Other venue" }, "2026-12-31").length, 0);
  const args = {candidate, reviewedSeed, checkedAt: reviewed.checkedAt, canStartSource: () => true,
    sharedDownload: async () => fixture, report: assert.fail };
  assert.equal(await collector.refreshNordicSwimOrganisers(args), true);
  assert.equal(section.amenities.babysim.available, true);
  assert.equal(section.amenities.babysim.validTo, "2027-05-23");
  assert.deepEqual(section.amenities.classes, { available: true });
  let time = Math.floor(Date.parse(args.checkedAt) / 1_800_000) * 1_800_000 + 1_800_000;
  while (reviewSlot(new Date(time).toISOString()) !== 0) time += 1_800_000;
  const due = new Date(time).toISOString();
  const before = structuredClone(section.amenities.babysim);
  assert.equal(await collector.refreshNordicSwimOrganisers({...args, checkedAt: due, sharedDownload: async () => fixture.replace("23.5.2027", "1.5.2027"), report: () => {}}), false);
  assert.deepEqual(section.amenities.babysim, before);
  assert.equal(await collector.refreshNordicSwimOrganisers({...args, checkedAt: "2027-05-24T12:00:00Z"}), true);
  assert.deepEqual(section.amenities.babysim, { available: null });
});
