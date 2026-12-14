import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import photos from "../data/reviewed-photos.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { missingVenuePhotos } from "../scripts/check-new-venue-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

const cases = [
  ["arholma-osterhamn-bastu", "Ni bokar och betalar bastun online via länken nedan.", "Ni kan boka en säng online."],
  ["grinda-kallvikens-bastu", "Bastu / Sauna Källviken", "Bastu / Sauna Sea Lodge"],
  ["norra-svartso-bastu", "Du behöver inte vara gäst hos oss för att boka bastun.", "Du behöver inte vara gäst hos oss för att boka ett besök."],
];
const stamp = "2026-12-13T23:00:00Z";
const html = text => "<html><body><main><p>" + text + "</p></main></body></html>";
const parse = (venue, text) => parseRegistered(venue, html(text), html(text), "2026-12-14", stamp);

test("three island saunas are individually bookable without inferred clocks or a swimming pool", () => {
  const built = cases.map(([id, independentBooking, sibling]) => {
    const venue = venues.find(v => v.id === id);
    assert.ok(venue, id);
    assert.throws(() => parse(venue, sibling), /Unrecognized public admission page/);
    const facility = parse(venue, independentBooking);
    const section = facility.sections[0];
    assert.equal(section.id, id);
    assert.equal(section.reservationOnly, true);
    assert.equal(section.amenities.sauna.available, true);
    assert.equal(section.booking.length, 1);
    assert.deepEqual(section.hours, []);
    assert.deepEqual(section.exceptions, []);
    assert.deepEqual(section.pools, []);
    assert.equal(section.closure, undefined);
    return facility;
  });
  assert.deepEqual(missingVenuePhotos([], built, photos), []);
  applyReviewedPhotos(built);
  const covers = facilityThumbnails(built);
  for (const [id] of cases) {
    const facility = built.find(f => f.id === id);
    const images = gallery(facility);
    assert.equal(images.length, photos[id].length);
    assert.ok(images.every(p => p.source && p.publisher === "Wikimedia Commons" && p.credit === "Salgo60" &&
      p.license?.url === "https://creativecommons.org/publicdomain/zero/1.0/"));
    const expected = photos[id].find(p => p.cover);
    assert.equal(covers.get(id).url, expected.url);
    assert.equal(covers.get(id).preview, expected.preview);
  }
  assert.notEqual(covers.get("arholma-osterhamn-bastu").url, covers.get("grinda-kallvikens-bastu").url);
});
