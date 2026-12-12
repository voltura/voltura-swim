import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { ostfoldbadetPool } from "../scripts/norwegian-ostfoldbadet-hours.mjs";

const now = new Date("2026-12-12T11:50:00Z");
const { id } = ostfoldbadetPool;
const reviewedAt = "2026-12-12T11:37:22.045Z";
const seed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const reviewedSeed = { ...seed, facilities: seed.facilities.filter(facility => facility.id === id) };
const section = snapshot => snapshot.facilities.find(facility => facility.id === id).sections[0];
const review = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed, now, report() {},
  canStartSource: () => false, fetchImpl: async () => assert.fail("Visitor review must not request swimming hours or media") });

function baseline() {
  const snapshot = structuredClone(reviewedSeed);
  const current = section(snapshot);
  delete current.sources.visit;
  current.visit = { notes: ["Behold tidligere veiledning."], links: current.visit.links.slice(0, 1) };
  // The snapshot used by the collector already contains live hours from the
  // operator adapter, while the seed intentionally has no structured hours.
  const source = {url: ostfoldbadetPool.url(id), checkedAt: "2026-12-11T03:45:54.847Z"};
  current.sources.hours = source;
  current.hours = [{ label: "Badeland – publikumsbading", kind: "swim", facilityOnly: true, source, notes: [],
    validFrom: "2026-12-11", validTo: "2027-01-03",
    week: [[{start:900,end:1260}], [{start:360,end:1260}], [{start:600,end:1260}], [{start:360,end:1260}],
      [{start:600,end:1260}], [{start:600,end:1080}], [{start:600,end:1080}]] }];
  current.exceptions = [{ kind: "swim", from: "2026-12-26", to: "2026-12-26", intervals: [{start:720,end:1080}] }];
  return snapshot;
}

test("Østfoldbadet adds scoped visitor facts and official page links without changing live hours, pools, photos or admissions", async () => {
  const oldSnapshot = baseline();
  const old = section(oldSnapshot);
  const result = await review(oldSnapshot);
  const added = section(result);
  const { visit: _oldVisit, sources: { visit: _oldProof, ...oldSources }, ...oldRest } = old;
  const { visit, sources: { visit: proof, ...newSources }, ...newRest } = added;
  assert.deepEqual(newRest, oldRest);
  assert.deepEqual(newSources, oldSources);
  assert.equal(proof.checkedAt, reviewedAt);
  assert.equal(visit.notes.length, 6);
  assert.ok(visit.notes.includes("Behold tidligere veiledning."));
  assert.match(visit.notes[1], /to bassenger på 25 × 12,5 m.*seks fysiske baner.*forbeholdt kunder som vil trene på egenhånd.*ikke et oppdatert baneskjema/u);
  assert.match(visit.notes[2], /medlemmer.*ikke ordinære publikumstider/u);
  assert.match(visit.notes[3], /34 °C.*stolheis.*stolheis gjelder terapibassenget/u);
  assert.match(visit.notes[4], /ledsager kan bistå.*stellebenk.*avtales i resepsjonen/u);
  assert.match(visit.notes[5], /Opplæringsbassenget har hev- og senkbar bunn/u);
  assert.ok(visit.links.every(link => link.url.startsWith("https://ostfoldbadet.no/") && !/wp-content|\.(jpg|webp|png)$/u.test(link.url)));
  assert.equal(visit.links.length, 5);
  assert.deepEqual(await review(result), result);
});

test("Østfoldbadet does not replace newer visitor evidence", async () => {
  const snapshot = baseline();
  const before = section(snapshot);
  before.sources.visit = { url: "https://ostfoldbadet.no/", checkedAt: "2026-12-12T11:45:00.000Z" };
  assert.deepEqual(section(await review(snapshot)), before);
});
