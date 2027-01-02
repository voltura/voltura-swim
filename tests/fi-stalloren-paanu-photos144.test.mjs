import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
for(const [id,fid] of [["fi-stallorenin-avantouintipaikka-raasepori","fi-stallorenin-avantouintipaikka-raasepori"],["fi-paanu-relax-spa","fi-harman-kylpyla"]])test(id+" exact named operator gallery applies to only its own section",()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id===fid)),s=f.sections.find(s=>s.id===id);
 const previous=structuredClone(f);assert.equal(applyReviewedPhotos([f]),photos[id].length);
 assert.deepEqual(s.photos,photos[id].map((p,i)=>({...p,cover:i===0})));
 const before=previous.sections.find(s=>s.id===id);if(before.photos===undefined)delete s.photos;else s.photos=before.photos;assert.deepEqual(f,previous);
 const wrong=structuredClone(previous);wrong.sections.find(s=>s.id===id).address="Wrong location";const prior=structuredClone(wrong);assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong,prior);
});
