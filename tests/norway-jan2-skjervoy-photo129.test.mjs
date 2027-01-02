import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import reviewed from "../data/reviewed-photos.json" with {type:"json"};
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { facilityThumbnails } from "../src/photos.ts";
test("Skjervøy school-site archive cover is credited and is not represented as a pool interior",async()=>{
 const id="no-skjervoy-svommehall",catalogue=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url)));
 const facility=catalogue.facilities.find(f=>f.id===id),before=structuredClone(facility);
 const [photo]=reviewed[id];assert.equal(photo.publisher,"Skjervøy ungdomsskole");assert.equal(photo.source,"https://skjervoyungdomsskole.no/index.php?pageID=67");
 assert.ok(photo.caption.includes("arkivfoto")&&photo.caption.includes("ikke bassenginngangen"));
 assert.equal(applyReviewedPhotos([facility],{[id]:[photo]}),1);
 before.sections[0].photos=[photo];assert.deepEqual(facility,before);
 assert.ok(facilityThumbnails([facility]).has(id));
 for(const [url,max] of [[photo.url,1400],[photo.preview,480]]){
  const media=await sharp(new URL("../public"+new URL(url).pathname,import.meta.url).pathname).metadata();
  assert.equal(media.format,"jpeg");assert.ok(media.width<=max&&media.width>200);
 }
});
