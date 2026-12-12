import { test } from "node:test";
import assert from "node:assert/strict";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

test("Ugglebadet reviewed gallery keeps indoor and outdoor photos separate and preserves covers", () => {
  const make = id => ({ id, photos:[{ url:"https://example.test/" + id + ".jpg", cover:true }] });
  const indoor=make("ugglebadet"), outdoor=make("ugglebadet-utomhus");
  const facilities=[{id:indoor.id,sections:[indoor,outdoor]}];
  const old=structuredClone(facilities);
  assert.equal(applyReviewedPhotos(facilities),2);
  assert.equal(applyReviewedPhotos(facilities),0);
  assert.deepEqual(indoor.photos[0],old[0].sections[0].photos[0]);
  assert.deepEqual(outdoor.photos[0],old[0].sections[1].photos[0]);
  assert.match(indoor.photos[1].url,/\/i4\.jpg$/u);
  assert.match(outdoor.photos[1].url,/\/u16\.jpg$/u);
  assert.equal(indoor.photos[1].cover,false);
  assert.equal(outdoor.photos[1].cover,false);
});
