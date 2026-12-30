import { test } from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import catalogue from "../public/data/catalog.v1.json" with { type: "json" };
import { registeredImages } from "../scripts/registered.mjs";
import { facilityThumbnails, gallery, photoAttribution } from "../src/photos.ts";

test("Högby credits its current day-spa photograph on both the gallery and card", () => {
  const venue = venues.find(v => v.id === "hogby-spa");
  const [rule] = venue.photoSources;
  const facilities = structuredClone(catalogue.facilities);
  const facility = facilities.find(f => f.id === venue.id);
  const section = facility.sections.find(s => s.id === venue.id);
  section.photos = registeredImages(rule.url, "", rule, venue);
  const [photo] = gallery(facility);
  assert.equal(photo.source, "https://www.hogbygard.se/spadag");
  assert.equal(photoAttribution(photo), "Högbygård");
  assert.match(photo.url, /^https:\/\/www\.hogbygard\.se\/_next\/static\/immutable\/media\/spa\.[^/]+\.webp$/u);
  assert.equal(facilityThumbnails(facilities).get(venue.id).url, photo.url);
});
