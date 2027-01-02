import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
const id="fi-kavalton-tilan-savusauna-kaarina";
test("Kavalto source-credited smoke sauna pond and indoor photo preserve all other fields",()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],prior=structuredClone(f);
 assert.equal(applyReviewedPhotos([f]),2);assert.deepEqual(s.photos,photos[id].map((p,i)=>({...p,cover:i===0})));
 if(prior.sections[0].photos===undefined)delete s.photos;else s.photos=prior.sections[0].photos;
 assert.deepEqual(f,prior);
 const old={url:"https://example.test/actual.jpg",source:"https://example.test/pool",publisher:"Existing",caption:"Actual section",cover:true};s.photos=[old];
 applyReviewedPhotos([f]);assert.deepEqual(s.photos,[old,...photos[id].map(p=>({...p,cover:false}))]);
 const wrong=structuredClone(prior);wrong.sections[0].address="Wrong location";const before=structuredClone(wrong);assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong,before);
});
