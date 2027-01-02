import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import photos from "../data/reviewed-photos.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
const ids=["no-revetal-svommehall","no-engerdal-svommehall","no-as-svommehall","no-haraldshallen-svommehall","no-nordby-svommehall","no-smola-svommehall","no-borkenes-svommehall","no-lillesand-svommehall","no-bokemoa-svommehall","no-naerbo-symjehall","no-stampen-terapibasseng","no-lundamo-svommehall"];
test("twelve exact municipality and operator photographs fill missing pool covers and preserve any independent existing covers",()=>{
 for(const id of ids){
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0];s.photos=[];
  const old=structuredClone(f);
  assert.equal(photos[id].length,1);assert.equal(photos[id][0].source,s.website);assert.equal(photos[id][0].publisher,f.operator);
  assert.ok(applyReviewedPhotos([f]));assert.deepEqual(s.photos,[{...photos[id][0],cover:true}]);
  s.photos=[];assert.deepEqual(f,old);
  const existing={url:"https://example.test/actual.jpg",source:"https://example.test/pool",publisher:"Existing",caption:"Actual pool",cover:true};
  s.photos=[existing];applyReviewedPhotos([f]);assert.deepEqual(s.photos,[existing,{...photos[id][0],cover:false}]);
  const wrong=structuredClone(old);wrong.sections[0].address="Other";const before=structuredClone(wrong);
  assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong,before);
 }
});
