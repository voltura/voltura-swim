import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
const id="no-brattvag-svommehall";
test("Brattvåg exact municipal renovation photo fills cover without claiming reopening",()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],prior=structuredClone(f);
  assert.equal(photos[id][0].credit,"Haram kommune");
  assert.match(photos[id][0].caption,/stadfestar ikkje opningsdato/u);
  assert.equal(applyReviewedPhotos([f]),1);
  assert.deepEqual(s.photos,[{...photos[id][0],cover:true}]);
  delete s.photos;assert.deepEqual(f,prior);
  const existing={url:"https://example.test/actual.jpg",source:"https://example.test/pool",publisher:"Existing",caption:"Actual section",cover:true};
  s.photos=[existing];applyReviewedPhotos([f]);assert.deepEqual(s.photos,[existing,{...photos[id][0],cover:false}]);
  const wrong=structuredClone(prior);wrong.sections[0].address="Wrong location";const before=structuredClone(wrong);
  assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong,before);
});
