import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
import {facilityThumbnails,gallery} from "../src/photos.ts";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const ids=["no-roldal-folkebading","no-skare-folkebading"];
// Both are exact municipal images of the current school venues. These
// are visibly school buildings/grounds, not pictures of the indoor
// swimming basins or claims about a specific entrance. No third-party
// school pupil images or unrelated local landmarks are used.
for(const id of ids)test(id+" exact source-linked school exterior cover",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],before=structuredClone(s);
  assert.equal(photos[id]?.length,1);const photo=photos[id][0];
  assert.equal(photo.publisher,"Ullensvang kommune");assert.ok(photo.url.endsWith(id.includes("roldal")?"roldal-skule.jpg":"skare-skule.jpg"));
  assert.match(photo.caption,/utvendig/);assert.ok(applyReviewedPhotos([f]));
  assert.deepEqual(s.photos,[photo]);assert.equal(facilityThumbnails([f]).get(id).url,photo.url);assert.ok(gallery(f).some(p=>p.url===photo.url));
  assert.deepEqual(missingVenuePhotos([], [f],photos),[]);delete s.photos;assert.deepEqual(s,before);
});
