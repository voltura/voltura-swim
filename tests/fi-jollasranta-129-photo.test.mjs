import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,matchesFinnishVisitorReview} from "../scripts/fi-visitor-facts.mjs";
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
import {facilityThumbnails,gallery} from "../src/photos.ts";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const id="fi-jollasrannan-sauna-ja-avanto-helsinki",review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(x=>x.scopedNote&&x.url==="https://www.jollasranta.fi/yhteystiedot");
test("Jollasranta real publisher shore-sauna exterior is the new facility card cover",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],before=structuredClone(s);
  assert.equal(photos[id]?.length,1);const photo=photos[id][0];
  assert.equal(photo.publisher,"Hotel Jollasranta");assert.equal(photo.source,"https://www.jollasranta.fi/saunat");
  assert.ok(photo.url.includes("65329d_cd1d7bf1bb044079bfa3470cd0c51441~mv2.jpg"));
  assert.ok(applyReviewedPhotos([f]));assert.deepEqual(s.photos,[photo]);assert.equal(facilityThumbnails([f]).get(id).url,photo.url);assert.ok(gallery(f).some(p=>p.url===photo.url));
  assert.deepEqual(missingVenuePhotos([], [f],photos),[]);
  delete s.photos;assert.deepEqual(s,before);
});
test("Jollasranta access guidance is exact note, not accessibility assertion",()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],before=structuredClone(s);
 assert.ok(matchesFinnishVisitorReview(review,f,s));assert.ok(recordFinnishVisitorFacts(s,entry,"2027-01-02T03:00:00Z"));
 assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.visit.notes,[...before.visit.notes,entry.scopedNote]);
 assert.ok(s.visit.links.some(l=>l.url===entry.url));s.visit=before.visit;assert.deepEqual(s,before);
 const wrong=structuredClone(s);wrong.address="Other address";assert.ok(!matchesFinnishVisitorReview(review,f,wrong));
});
