import assert from "node:assert/strict";
import test from "node:test";
import { missingVenuePhotos } from "../scripts/check-new-venue-photos.mjs";

const venue = { id: "fi-test", sections: [{ id: "fi-test" }] };
const photo = { url: "https://example.org/hall.webp", source: "https://example.org/hall",
  caption: "Pool entrance", publisher: "Municipality", cover: true };

test("existing uncovered venues remain visible while new venues need a credited cover", () => {
  assert.deepEqual(missingVenuePhotos([venue], [venue], {}), []);
  assert.deepEqual(missingVenuePhotos([], [venue], {}), [venue.id]);
  assert.deepEqual(missingVenuePhotos([], [venue], { [venue.id]: [photo] }), []);
  assert.equal(venue.sections[0].photos, undefined);
});

test("a second section can supply the cover but gallery-only and uncredited images fail", () => {
  const check = changes => missingVenuePhotos([], [{ ...venue, sections: [
    ...venue.sections, { id: "fi-test-outdoor", photos: [{ ...photo, ...changes }] },
  ] }], {});
  assert.deepEqual(check({}), []);
  for (const changes of [{ cover: false }, { publisher: "" }, { caption: "Illustration" },
    { source: "" }, { url: "http://example.org/swim.jpg" }]) {
    assert.deepEqual(check(changes), [venue.id]);
  }
});
