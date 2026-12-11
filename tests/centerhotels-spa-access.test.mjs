import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";
registerHooks({ resolve: (s, c, next) => next(c.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(s) ? s + ".ts" : s, c) });
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const reviewedSeed = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id = "is-grandi-spa") => data.facilities.find(facility => facility.id === id);
const now = new Date("2026-12-11T12:00:00Z");
const refresh = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed, now,
  canStartSource: () => false, report: () => {},
});

test("Grandi's verified reservation gate carries over and keeps the entry timetable out of public swim planning", async () => {
  const snapshot = structuredClone(reviewedSeed);
  const old = select(snapshot).sections[0];
  delete old.reservationOnly;
  delete old.sources.booking;
  old.booking = [{ title: "Existing link", url: "https://www.centerhotels.com/is/spa" }];
  const updated = await refresh(snapshot);
  const facility = select(updated);
  const section = facility.sections[0];
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.booking.map(link => link.url), ["https://www.sinna.is/en/grandispa", old.booking[0].url]);
  for (const field of ["hours", "exceptions", "pools", "admission", "amenities", "notices", "photos"]) {
    assert.deepEqual(section[field], old[field]);
  }
  assert.equal(section.hours[0].kind, "entry");
  assert.equal(availability(facility, now, true, undefined, { date: "2026-12-11", minute: 720 }).kind, "unconfirmed");
  const filters = initialFilters();
  assert.equal(findFacilities([facility], { ...filters, spa: true, booking: "bookingRequired" }, "name", undefined, now, true).length, 1);
  assert.equal(findFacilities([facility], { ...filters, spa: true, booking: "hideBookingOnly" }, "name", undefined, now, true).length, 0);
  assert.deepEqual(findFacilities([facility], { ...filters, spa: true, plan: { date: "2026-12-11", minute: 720, duration: 30 } }, "name", undefined, now, true), []);
  assert.equal(select(updated, "is-midgardur-spa").sections[0].reservationOnly, true);
  assert.equal(select(updated, "is-thingholt-spa").sections[0].reservationOnly, undefined);
  assert.deepEqual(await refresh(updated), updated);
});

test("Grandi's seed correction does not replace newer or apply future booking evidence", async () => {
  const snapshot = structuredClone(reviewedSeed);
  const old = select(snapshot).sections[0];
  old.sources.booking.checkedAt = "2026-12-11T02:12:00.000Z";
  old.booking = [{ title: "Newer booking evidence", url: "https://www.centerhotels.com/is/spa" }];
  old.reservationOnly = false;
  const newer = select(await refresh(snapshot)).sections[0];
  assert.deepEqual(newer.booking, old.booking);
  assert.equal(newer.reservationOnly, false);
  delete old.sources.booking;
  const future = select(await refreshNordicCatalogue(snapshot, { reviewedSeed,
    now: new Date("2026-12-11T02:09:59.000Z"), canStartSource: () => false, report: () => {},
  })).sections[0];
  assert.deepEqual(future.booking, old.booking);
  assert.equal(future.reservationOnly, false);
});
