import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const schedule = id => norwayAuditPools.find(p => p.id === "no-" + id).schedule();

test("Remmen and Holmestrand distinguish last admission from leaving the pool", () => {
  const remmen = schedule("remmen-svommehall");
  assert.equal(remmen.week[0][0].end - remmen.entry[0][0].end, 40);
  assert.equal(remmen.exceptions[0].unconfirmed, true);
  assert.deepEqual(remmen.week[6], []);
  const holmestrand = schedule("holmestrand-svommehall");
  assert.equal(holmestrand.entry[5][0].end, 1020);
  assert.equal(holmestrand.week[5][0].end, 1050);
});

test("Sanitetsbadet and Sunnmørsbadet restrict the right sessions", () => {
  const hammerfest = schedule("sanitetsbadet-hammerfest");
  assert.equal(hammerfest.entry[1][1].end, 1110);
  assert.equal(hammerfest.week[1][1].end, 1170);
  assert.equal(hammerfest.week[1][1].restricted, true);
  const heroy = schedule("sunnmorsbadet-fosnavag-as");
  assert.equal(heroy.week[0][2].note, "Damebading.");
  assert.equal(heroy.week[1][0].start, 900);
  assert.equal(heroy.week[3][1].note, "Seniorbading.");
});

test("Drag municipal exterior appears on the card and in the gallery", () => {
  const venue = structuredClone(catalogue.facilities.find(f => f.id === "no-drag-svommebasseng"));
  applyReviewedPhotos([venue]);
  const cover = facilityThumbnails([venue]).get(venue.id);
  assert.equal(cover.publisher, "Hamarøy kommune");
  assert.equal(gallery(venue)[0].url, cover.url);
});
