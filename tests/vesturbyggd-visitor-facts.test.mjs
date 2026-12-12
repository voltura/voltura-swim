import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({ resolve: (s, c, next) => next(c.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(s) ? s + ".ts" : s, c) });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const reviewedSeed = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id = "is-bylta") => data.facilities.find(facility => facility.id === id);
const now = new Date("2026-12-11T12:00:00Z");
const refresh = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed, now, canStartSource: () => false, report: () => {} });
const baseline = () => {
  const snapshot = structuredClone(reviewedSeed);
  applyReviewedPhotos(snapshot.facilities);
  const old = select(snapshot).sections[0];
  old.hours = [];
  old.sources.hours.checkedAt = "";
  delete old.sources.visit;
  old.visit.notes.unshift("Keep existing note", "Kort gilda einnig í Bröttuhlíð á Patreksfirði.");
  return snapshot;
};

test("Bylta publishes facility-entry hours only and Laugarneslaug remains seasonal notes only", async () => {
  const snapshot = baseline();
  const birkimelId = "is-sundlaugin-a-birkimel";
  const oldSummer = select(snapshot, birkimelId).sections[0];
  oldSummer.visit.notes.pop();
  delete oldSummer.sources.visit;
  const candidate = await refresh(snapshot);
  const facility = select(candidate);
  const updated = facility.sections[0], old = select(snapshot).sections[0];
  assert.equal(updated.hours.length, 1);
  assert.equal(updated.hours[0].kind, "entry");
  assert.deepEqual(updated.hours[0].week, [
    ...Array.from({ length: 4 }, () => [{ start: 540, end: 1200 }]), [{ start: 540, end: 1140 }], [{ start: 600, end: 900 }], [],
  ]);
  assert.match(updated.hours[0].notes.join(" "), /engin sundlaug/u);
  assert.ok(updated.visit.notes.includes("Keep existing note"));
  assert.ok(!updated.visit.notes.includes("Kort gilda einnig í Bröttuhlíð á Patreksfirði."));
  assert.ok(updated.visit.notes.includes("Kort í þreksal gilda einnig í Bröttuhlíð á Patreksfirði samkvæmt sveitarfélaginu. Það staðfestir ekki að aðgangur í pott og gufu gildi á báðum stöðum."));
  assert.ok(updated.visit.links.some(l => l.url.endsWith("/bylta/verdskra/")));
  const Filters = { ...initialFilters(), plan: { date: "2026-12-11", minute: 720, duration: 30 } };
  assert.deepEqual(findFacilities([facility, select(candidate, birkimelId)], Filters, "name", undefined, now, true), []);
  const seasonal = select(candidate, birkimelId).sections[0];
  assert.match(seasonal.visit.notes.join(" "), /09:00–21:00 daglega yfir sumartímann/u);
  assert.deepEqual(seasonal.hours, []);
  for (const [a, b] of [[old, updated], [oldSummer, seasonal]]) {
    for (const key of ["holidays", "exceptions", "pools", "admission", "booking", "reservationOnly", "amenities", "notices", "photos"]) {
      assert.deepEqual(a[key], b[key], key);
    }
  }
  assert.deepEqual(await refresh(candidate), candidate);
});

test("Bylta entry hours do not overwrite newer visit evidence or a different hours scope", async () => {
  const snapshot = baseline();
  const old = select(snapshot).sections[0];
  const review = select(reviewedSeed).sections[0].sources.visit;
  old.sources.visit = { url: old.website, checkedAt: new Date(Date.parse(review.checkedAt) + 1).toISOString() };
  const reviewed = select(await refresh(snapshot)).sections[0];
  assert.equal(reviewed.hours[0].kind, "entry");
  assert.deepEqual(reviewed.visit, old.visit);
  old.hours = [{ ...reviewed.hours[0], kind: "swim" }];
  const otherScope = select(await refresh(snapshot)).sections[0];
  assert.deepEqual(otherScope.hours, old.hours);
});
