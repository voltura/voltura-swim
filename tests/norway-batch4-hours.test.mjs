import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { norwayAuditPools } from "../scripts/norway-audit-winter-hours.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

const schedule = id => norwayAuditPools.find(p => p.id === "no-" + id).schedule();

test("Kongsbadet, Hardangerbadet and Atlanterhavsbadet use bathing cutoffs", () => {
  const k = schedule("kongsbadet");
  assert.equal(k.week[4][0].end - k.entry[4][0].end, 45);
  assert.equal(k.exceptions[0].unconfirmed, true);
  assert.equal(schedule("hardangerbadet").week[0][1].end, 1230);
  assert.equal(schedule("atlanterhavsbadet").week[5][0].end, 1050);
  assert.equal(schedule("atlanterhavsbadet").week[1][0].end, 480);
});

test("Kragerø, Kvinabadet and Lierhallen keep age and audience restrictions", () => {
  const spa = schedule("kragero-resort-spa");
  assert.equal(spa.week[5][1].start, 900);
  assert.equal(spa.week[5][1].note, "18-årsgrense.");
  assert.equal(schedule("kvinabadet").week[1][1].restricted, true);
  assert.equal(norwayAuditPools.find(p => p.id === "no-kvinabadet").through, "2026-12-18");
  const lier = schedule("lier-svommehall");
  assert.equal(lier.week[2], null);
  assert.equal(lier.week[5][0].restricted, true);
  assert.equal(lier.week[5][1].start, 660);
});

test("Øyatun has its own 45-minute sessions and two Christmas openings", () => {
  const pool = schedule("oyatun-svommehall");
  assert.equal(pool.week[0].length, 5);
  for (const t of pool.week.flat()) assert.equal(t.end - t.start, 45);
  assert.equal(pool.exceptions[0].from, "2026-12-23");
  assert.deepEqual(pool.exceptions.filter(e => e.intervals?.length).map(e => [e.from, e.intervals]),
    [["2026-12-28", pool.week[0]], ["2026-12-30", pool.week[2]]]);
  const venue = structuredClone(catalogue.facilities.find(f => f.id === "no-oyatun-svommehall"));
  applyReviewedPhotos([venue]);
  const cover = facilityThumbnails([venue]).get(venue.id);
  assert.equal(cover.publisher, "Kvinnherad kommune");
  assert.equal(gallery(venue)[0].url, cover.url);
});
