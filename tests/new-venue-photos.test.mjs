import assert from "node:assert/strict";
import test from "node:test";
import { missingVenuePhotos, withRegisteredPhotoCandidates } from "../scripts/check-new-venue-photos.mjs";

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

test("a credited display rendition can satisfy the new-venue check for its original cover", () => {
  const img = "https://motionera.stockholm/optimized/";
  const path = "/siteassets/swim/pool.jpeg";
  const cover = {...photo,url:img+"c2x1_medium"+path+"?format=jpeg"};
  const credited = {...photo,url:img+"large"+path,cover:false,
    license:{ name:"CC BY 4.0", url:"https://creativecommons.org/licenses/by/4.0/" }};
  const duplicate = {...venue,sections:[{...venue.sections[0],photos:[cover,credited]}]};
  assert.deepEqual(missingVenuePhotos([], [duplicate], {}), []);
});


test("registry-only Swedish venue must have a real credited explicit or reviewed cover", () => {
  const entry = { id: "se-new", operator: "Local operator", url: "https://example.org/hall" };
  const existing = { id: "se-existing", sections: [{ id: "se-existing" }] };
  const before = withRegisteredPhotoCandidates([existing], []);
  const after = withRegisteredPhotoCandidates([existing], [entry]);
  assert.deepEqual(missingVenuePhotos(before, after, {}), ["se-new"]);
  assert.deepEqual(missingVenuePhotos(before, after, { "se-new": [photo] }), []);
  const explicit = { ...entry, photoSources: [{ url: entry.url, images: [{ url: photo.url, caption: photo.caption }] }] };
  assert.deepEqual(missingVenuePhotos(before, withRegisteredPhotoCandidates([existing], [explicit]), {}), []);
  const selectorOnly = { ...entry, photoSources: [{ url: entry.url, selector: ".gallery img" }] };
  assert.deepEqual(missingVenuePhotos(before, withRegisteredPhotoCandidates([existing], [selectorOnly]), {}), ["se-new"]);
  const sibling = { ...entry, id: "se-new-outdoor", facilityId: "se-new", photoSources: explicit.photoSources };
  assert.deepEqual(missingVenuePhotos(before, withRegisteredPhotoCandidates([existing], [entry, sibling]), {}), []);
  assert.equal(existing.sections.length, 1);
});
