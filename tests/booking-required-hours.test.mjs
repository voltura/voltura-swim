import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
  // views.ts reaches operator logos (.svg) through operator-branding.ts, and
  // the live catalogue dictionary through source-text.ts; Vite inlines the
  // former at build time and provides import.meta.env for the latter, so
  // stub both here. The stubbed dictionary is only used for source-text
  // lookups, which the label assertions below never touch.
  load(url, context, next) {
    if (/\.(?:svg|png|jpe?g|webp)(?:\?.*)?$/iu.test(url)) {
      return { format: "module", source: "export default \"\";", shortCircuit: true };
    }
    if (url.endsWith("/src/live-catalogue.ts")) {
      return { format: "module", source: "export async function sourceDictionary() { return {}; }", shortCircuit: true };
    }
    return next(url, context);
  },
});

const { availability } = await import("../src/availability.ts");
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const { translate } = await import("../src/i18n.ts");
const { statusText } = await import("../src/views.ts");

const stamp = date => ({ url: "https://example.com/spa/", checkedAt: date.toISOString() });

// A day spa with a published 10:00–18:00 swim programme, verified one hour
// before `now`, that only admits booked guests. Stockholm dates throughout:
// 2026-12-11 is a Friday, 09:00 local is 08:00Z.
function bookingVenue(date, { restricted = false } = {}) {
  const source = stamp(date);
  const week = Array.from({ length: 7 }, () => [{ start: 600, end: 1080, ...(restricted ? { restricted: true } : {}) }]);
  return {
    id: "booking-spa", name: "Booking Spa", municipality: "Stockholm", operator: "Spa AB",
    sections: [{
      id: "booking-spa", name: "Booking Spa", environment: "indoor", address: "Gatan 1",
      hours: [{ label: "Spa", kind: "swim", notes: [], week, source }],
      holidays: [], exceptions: [], notices: [],
      pools: [{ name: "Pool", kind: "lap", length: 25 }],
      amenities: {}, schedules: [],
      booking: [{ title: "Book", url: "https://example.com/book" }],
      reservationOnly: true, sources: { hours: source, facts: source },
    }],
  };
}

const viewContext = (locale, now) => ({
  t: (key, values) => translate(locale, key, values), locale, now, online: true, units: "metric",
});

test("verified booking-required hours count toward confirmed coverage without ever reading as walk-in open", () => {
  const now = new Date("2026-12-11T08:00Z");
  const venue = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000));
  // Before today's window: the next bookable window is known, so confirmed.
  assert.deepEqual(availability(venue, now, true),
    { kind: "booking", start: 600, end: 1080, date: "2026-12-11", today: [{ start: 600, end: 1080 }] });
  // Inside the window: still "booking", never "open" or "opens".
  const inside = availability(venue, now, true, venue.sections, { date: "2026-12-11", minute: 720 });
  assert.equal(inside.kind, "booking");
  assert.deepEqual(inside, { kind: "booking", start: 600, end: 1080, date: "2026-12-11", today: [{ start: 600, end: 1080 }] });
  // After today's window: tomorrow's bookable window is the next one.
  const late = availability(venue, now, true, venue.sections, { date: "2026-12-11", minute: 1100 });
  assert.deepEqual(late, { kind: "booking", start: 600, end: 1080, date: "2026-12-12", today: [{ start: 600, end: 1080 }] });

  // The hours must actually be verified: a stale source stays unconfirmed,
  // as does an offline check and a section with no swim programme.
  const stale = bookingVenue(new Date(now.getTime() - 4 * 60 * 60 * 1000));
  assert.equal(availability(stale, now, true).kind, "unconfirmed");
  assert.equal(availability(venue, now, false).kind, "unconfirmed");
  const noProgramme = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000));
  noProgramme.sections[0].hours = [];
  assert.equal(availability(noProgramme, now, true).kind, "unconfirmed");
  // A programme whose every interval is restricted yields no walk-in
  // window, so a drop-in venue with the same programme reads "closed" —
  // the existing treatment. For a booking-only venue those restricted
  // sessions are the bookable hours ("Förbokning krävs"), so it reads
  // "booking" instead: the hours are known and entry is by booking.
  const restricted = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000), { restricted: true });
  assert.deepEqual(availability(restricted, now, true),
    { kind: "booking", start: 600, end: 1080, date: "2026-12-11", today: [{ start: 600, end: 1080 }] });
  const walkInRestricted = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000), { restricted: true });
  delete walkInRestricted.sections[0].reservationOnly;
  assert.equal(availability(walkInRestricted, now, true).kind, "closed");
});

test("booking-required venues stay flagged as booking-required and are excluded from walk-in search", () => {
  const now = new Date("2026-12-11T08:00Z");
  const venue = bookingVenue(new Date(now.getTime() - 60 * 60 * 1000));
  const status = availability(venue, now, true);
  assert.equal(status.kind, "booking");
  assert.equal(statusText(status, viewContext("en", now), { reservationOnly: true }), "Booking required");
  assert.equal(statusText(status, viewContext("sv", now), { reservationOnly: true }), "Bokning krävs");
  // The label does not depend on the caller passing the flag: the kind
  // itself carries it, so a mixed facility's aggregate status is labelled
  // the same way.
  assert.equal(statusText(status, viewContext("en", now)), "Booking required");

  // Never offered as walk-in open, and never as a planned swim: no slot is
  // implied. The booking filter still finds it, and hiding booking-only
  // venues still hides it.
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), open: true }, "name", undefined, now, true), []);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), plan: { date: "2026-12-11", minute: 720 } },
    "name", undefined, now, true), []);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), booking: "bookingRequired" }, "name", undefined, now, true)
    .flatMap(result => result.sections.map(section => section.id)), ["booking-spa"]);
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), booking: "hideBookingOnly" }, "name", undefined, now, true), []);
});

test("booking-required venues sort after walk-in openings and before unconfirmed venues", () => {
  const now = new Date("2026-12-11T08:00Z");
  const fresh = new Date(now.getTime() - 60 * 60 * 1000);
  const dropIn = bookingVenue(fresh);
  delete dropIn.sections[0].reservationOnly;
  dropIn.id = "drop-in-spa";
  dropIn.sections[0].id = "drop-in-spa";
  const booking = bookingVenue(fresh);
  const stale = bookingVenue(new Date(now.getTime() - 4 * 60 * 60 * 1000));
  stale.id = "stale-spa";
  stale.sections[0].id = "stale-spa";
  const ordered = findFacilities([stale, booking, dropIn], initialFilters(), "availability", undefined, now, true)
    .map(result => result.facility.id);
  assert.deepEqual(ordered, ["drop-in-spa", "booking-spa", "stale-spa"]);
});

test("a mixed facility stays walk-in open from its drop-in section while the booking-only section reads as booking", () => {
  const now = new Date("2026-12-11T11:00Z");
  const fresh = new Date(now.getTime() - 60 * 60 * 1000);
  const dropIn = bookingVenue(fresh);
  delete dropIn.sections[0].reservationOnly;
  dropIn.sections[0].id = "drop-in";
  const [bookingSection] = bookingVenue(fresh).sections;
  bookingSection.id = "booking-only";
  const venue = { ...dropIn, id: "mixed-spa", sections: [dropIn.sections[0], bookingSection] };
  assert.equal(availability(venue, now, true).kind, "open");
  assert.equal(availability(venue, now, true, [bookingSection]).kind, "booking");
  assert.equal(availability(venue, now, true, [dropIn.sections[0]]).kind, "open");
  assert.deepEqual(findFacilities([venue], { ...initialFilters(), booking: "bookingRequired" }, "name", undefined, now, true)
    .flatMap(result => result.sections.map(section => section.id)), ["booking-only"]);
});
