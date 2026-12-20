import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import photos from "../data/reviewed-photos.json" with { type: "json" };
import venues from "../data/registered-venues.json" with { type: "json" };
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

const aerialIds = ["lidhults-simhall", "lillpitepoolen", "ryssby-simhall", "sundinska-vreten"];

test("Credited Swedish pool aerials fill missing covers without replacing any verified photos", async () => {
  for (const id of aerialIds) {
    const [review] = photos[id];
    const location = new URL(review.source);
    assert.equal(location.origin, "https://minkarta.lantmateriet.se");
    assert.equal(location.searchParams.get("mapprofile"), "flygbild");
    assert.match(review.publisher, /Lantmäteriets Min karta.*© Lantmäteriet/u);
    assert.match(review.caption, /Flygfoto.*beskuret/u);
    assert.deepEqual(review.license, { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" });
    const asset = new URL(review.url);
    assert.equal(asset.origin, "https://swim.voltura.se");
    assert.equal(asset.pathname, "/photos/" + id + "-min-karta.jpg");
    const bytes = await readFile(new URL("../public" + asset.pathname, import.meta.url));
    assert.deepEqual([...bytes.subarray(0, 3)], [255, 216, 255]);

    const empty = { id, sections: [{ id, photos: [], hours: [{ day: 1 }] }] };
    assert.equal(applyReviewedPhotos([empty]), 1);
    assert.equal(applyReviewedPhotos([empty]), 0);
    assert.deepEqual(empty.sections[0].hours, [{ day: 1 }]);
    assert.deepEqual(gallery(empty), [{ ...review, cover: true }]);
    assert.equal(facilityThumbnails([empty]).get(id)?.url, review.url);

    const other = { url: "https://example.test/other.jpg", cover: true };
    const existing = { id, sections: [{ id, photos: [other] }] };
    assert.equal(applyReviewedPhotos([existing]), 1);
    assert.deepEqual(gallery(existing), [other, { ...review, cover: false }]);
    assert.equal(facilityThumbnails([existing]).get(id)?.url, other.url);
  }
});

test("Ljungby small-pool directions point to the official venue pins, not the school buildings", () => {
  const lid = venues.find(v => v.id === "lidhults-simhall");
  const ryss = venues.find(v => v.id === "ryssby-simhall");
  assert.equal(lid.address, "Torggatan");
  assert.deepEqual(lid.location, [56.827747, 13.43569]);
  assert.deepEqual(ryss.location, [56.865246, 14.158661]);
  for (const venue of [lid, ryss]) {
    assert.ok(venue.visit.links.some(l => l.url === "https://www.naturkartan.se/sv/kronobergs-lan/" + venue.id));
  }
});
