import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const reviewed=JSON.parse(readFileSync(new URL("../data/reviewed-photos.json",import.meta.url),"utf8"));
const venue=seed.facilities.find(f=>f.id==="dk-bramming-svoemmehal");
const rejected={url:"https://svdk.dk/wp-content/uploads/2026/02/486748164_28944603351821424_2974522925731005710_n.jpg",
 source:"https://svdk.dk/priser-bramming/",caption:"Simbassäng",publisher:"Svømmestadion Danmark",cover:true};
const other={url:"https://example.invalid/bramming-other.jpg",source:"https://example.invalid/bramming",caption:"Other photo",publisher:"Example"};
test("Bramming removes only the exact wrong shared-site photograph from old published baselines",()=>{
 assert.ok(!(venue.sections[0].photos??[]).some(p=>p.url===rejected.url));
 assert.ok(!(reviewed[venue.id]??[]).some(p=>p.url===rejected.url));
 const exact=structuredClone(venue),section=exact.sections[0];
 section.photos=[rejected,other];
 assert.ok(applyReviewedPhotos([exact]));
 const replacement=reviewed[venue.id].find(p=>p.url==="https://files.guidedanmark.org/files/417/35552_Bramming_Svmmehal.jpg");
 assert.ok(replacement);
 assert.deepEqual(section.photos,[other,{...replacement,cover:false}]);
 assert.equal(applyReviewedPhotos([exact]),0);
 for(const changed of [
   f=>f.municipalityCode="999",f=>f.id="other",f=>f.sections[0].address="Different venue",
   f=>f.sections[0].website="https://example.invalid/",f=>f.sections[0].photos[0].source="https://example.invalid/other",
 ]){
   const f=structuredClone(venue);
   f.sections[0].photos=[structuredClone(rejected),structuredClone(other)];changed(f);
   const photos=structuredClone(f.sections[0].photos);
   assert.equal(applyReviewedPhotos([f],{}),0);
   assert.deepEqual(f.sections[0].photos,photos);
 }
 const only=structuredClone(venue);only.sections[0].photos=[rejected];
 assert.ok(applyReviewedPhotos([only]));
 assert.deepEqual(only.sections[0].photos,[{...replacement,cover:true}]);
 const wrong=structuredClone(venue);wrong.sections[0].website="https://example.invalid/";
 assert.equal(applyReviewedPhotos([wrong]),0);assert.deepEqual(wrong.sections[0].photos,venue.sections[0].photos);
});
