import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
for(const id of ["no-kongsberg-svommehall","no-valer-ostfold-svommehall"])test(id+" exact municipal pool photo preserves existing cover and all unrelated facts",()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0];
  const prior=structuredClone(f);
  assert.equal(applyReviewedPhotos([f]),1);
  assert.deepEqual(s.photos,[{...photos[id][0],cover:true}]);
  if(prior.sections[0].photos===undefined)delete s.photos;else s.photos=prior.sections[0].photos;
  assert.deepEqual(f,prior);
  const existing={url:"https://example.test/actual.jpg",source:"https://example.test/pool",publisher:"Existing",caption:"Actual section",cover:true};
  s.photos=[existing];applyReviewedPhotos([f]);assert.deepEqual(s.photos,[existing,{...photos[id][0],cover:false}]);
  const wrong=structuredClone(prior);wrong.sections[0].address="Wrong location";const before=structuredClone(wrong);
  assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong,before);
});
