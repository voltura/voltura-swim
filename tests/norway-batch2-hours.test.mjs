import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const schedule = id => norwayAuditPools.find(p => p.id === "no-" + id).schedule();

test("Grimstad posts ticket hours while Tropicana posts building hours", () => {
  const grimstad = schedule("grimstad-svommehall");
  assert.equal(grimstad.entry[4][1].end, 1290);
  assert.deepEqual(grimstad.week[4].map(t => [t.start, t.end]), [[930, 1050], [1050, 1330]]);
  assert.equal(grimstad.week[4][0].restricted, true);
  assert.deepEqual(grimstad.week[0], []);
  assert.deepEqual(grimstad.exceptions.map(t => [t.from, t.to]),
    [["2026-12-24", "2026-12-26"], ["2026-12-31", "2027-01-01"]]);
  const tropicana = schedule("tropicana-badeland");
  assert.equal(tropicana.entry[5][0].end, 1080);
  assert.equal(tropicana.week[5][0].end, 1110);
  assert.equal(tropicana.week[0], null);
  assert.equal(tropicana.exceptions[0].unconfirmed, true);
});

test("Gol winter holidays remain distinct from year-round or restricted sessions", () => {
  const gol = schedule("svommehallen-gol");
  assert.equal(gol.week[1][0].note, "Familiebading");
  assert.equal(gol.week[1][1].note, "Mosjonistar");
  assert.deepEqual(gol.exceptions, [{ from: "2026-12-21", to: "2027-01-03", intervals: [] }]);
  assert.equal(schedule("ueneshallen").week[0][0].note, "Voksne");
  assert.equal(schedule("ueneshallen").week[3][0].note, "Familiebading");
  assert.deepEqual(schedule("fyresdal-symjehall").week[5], [{ start: 660, end: 900 }]);
  assert.match(schedule("tafjord-friluftsbad").closed, /juni, juli og august/u);
});

test("Gol club meet photograph appears in both the card and the credited venue gallery", () => {
  const venue = structuredClone(catalogue.facilities.find(f => f.id === "no-svommehallen-gol"));
  applyReviewedPhotos([venue]);
  const photo = facilityThumbnails([venue]).get(venue.sections[0].id);
  assert.match(photo.url, /Fra-Hallingsvom-november-2019/u);
  assert.match(photo.source, /gol-il-svomming/u);
  assert.ok(gallery(venue).some(p => p.url === photo.url && p.publisher.includes("Gol IL")));
});
