import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import venues from "../data/registered-venues.json" with { type: "json" };
import photos from "../data/reviewed-photos.json" with { type: "json" };
import { visitorInfoLines, reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

test("Delsbo's quiet rooms prove a relax area, not separate public spa hours", () => {
  const venue = venues.find(v=>v.id==="delsbo-simhall");
  const rule = venue.amenitiesPages.find(p=>p.keys.includes("relaxArea"));
  const body = text => visitorInfoLines(load("<main><h1>Delsbo simhall</h1><ul><li>"+text+"</li></ul></main>"));
  assert.deepEqual(reviewedAmenityOffers(body("en fuktig bastu samt ett skönt vilorum på både dam- och herravdelningen"),venue.name,rule).relaxArea,{available:true});
  assert.equal(reviewedAmenityOffers(body("en fuktig bastu"),venue.name,rule).relaxArea,undefined);
  assert.equal(venues.find(v=>v.id==="delsbo-friluftsbad")?.amenitiesPages?.some(p=>p.keys?.includes("relaxArea"))??false,false);
});

test("The credited Eddahallen exterior goes in the gallery without changing the existing card cover", () => {
  const old = {url:"https://example.test/eddahallen-cover.jpg",cover:true};
  const item = {id:"eddahallen",name:"Eddahallen",sections:[{id:"eddahallen",photos:[old]}]};
  assert.equal(applyReviewedPhotos([item],photos),1);
  assert.equal(applyReviewedPhotos([item],photos),0);
  assert.equal(facilityThumbnails([item]).get(item.id)?.url,old.url);
  const added=gallery(item).find(x=>x.url.includes("commons/3/3e/"));
  assert.equal(added.credit,"Enar Nordvik");
  assert.equal(added.cover,false);
  assert.equal(added.license.name,"CC BY-SA 3.0");
});
