import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/data/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";

for(const [id,parent,address] of [["akerbobadet-utomhus","akerbobadet","Badringen 8"],
    ["vattnets-hus-kalmar-vattenlandet","vattnets-hus-kalmar","Lotusvägen 11"]])test(id+" exact named section photo preserves sibling and existing independent cover",()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===parent)),s=f.sections.find(s=>s.id===id);
  s.address=address;s.photos=[];const prior=structuredClone(f);
  assert.equal(photos[id].length,1);assert.equal(applyReviewedPhotos([f]),1);
  assert.deepEqual(s.photos,[{...photos[id][0],cover:true}]);
  s.photos=[];assert.deepEqual(f,prior);
  const existing={url:"https://example.test/actual.jpg",source:"https://example.test/pool",publisher:"Existing",caption:"Actual section",cover:true};
  s.photos=[existing];applyReviewedPhotos([f]);assert.deepEqual(s.photos,[existing,{...photos[id][0],cover:false}]);
  const wrong=structuredClone(prior);wrong.sections.find(s=>s.id===id).address="Wrong location";
  const before=structuredClone(wrong);assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong,before);
});
