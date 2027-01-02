import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {applyReviewedPhotos} from "../scripts/reviewed-photos.mjs";
const venue=catalogue.facilities.find(f=>f.id==="fi-himoisten-rantasauna-vehmaa");
const own=venue.sections[0].photos[0],wrong={...own,url:"https://www.vehmaa.fi/client/vehmaa/userfiles/hietajarvi-vedesta-kuvattuna-.jpeg",cover:false};
test("Himoisten only keeps its own labelled photo and unrelated valid photos",()=>{
 const f=structuredClone(venue),s=f.sections[0],other={...own,url:"https://example.invalid/other.jpg",cover:false};
 s.photos=[wrong,own,other];assert.ok(applyReviewedPhotos([f]));assert.deepEqual(s.photos,[own,other]);assert.equal(applyReviewedPhotos([f]),0);
 s.photos=[wrong];assert.ok(applyReviewedPhotos([f]));assert.deepEqual(s.photos,[own]);
 for(const alter of [f=>f.municipalityCode="999",f=>f.sections[0].address="other",f=>f.sections[0].website="https://example.invalid/"]){
  const n=structuredClone(venue);n.sections[0].photos=[wrong];alter(n);applyReviewedPhotos([n]);assert.ok(n.sections[0].photos.some(p=>p.url===wrong.url));}
 const h=structuredClone(catalogue.facilities.find(f=>f.id==="fi-hietajarven-rantasauna"));applyReviewedPhotos([h]);assert.ok(h.sections[0].photos.some(p=>p.url===wrong.url));
});
