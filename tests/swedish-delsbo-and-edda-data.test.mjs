import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import venues from "../data/registered-venues.json" with { type: "json" };
import photos from "../data/reviewed-photos.json" with { type: "json" };
import { visitorInfoLines, reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";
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

test("Halmstad adds three exact pool photos without changing either previous photo or cover", () => {
  const id = "halmstad-arena-bad";
  const old = [{url:"https://example.test/halmstad-cover.jpg",cover:true},{url:"https://example.test/existing.jpg",cover:false}];
  const item = {id,name:"Halmstad Arena Bad",sections:[{id,photos:old}]};
  assert.equal(applyReviewedPhotos([item],photos),3);
  assert.deepEqual(item.sections[0].photos.slice(0,2),old);
  assert.equal(facilityThumbnails([item]).get(id)?.url,old[0].url);
  assert.deepEqual(gallery(item).filter(x=>x.publisher==="Halmstad Arena / Halmstads kommun").map(x=>x.caption),
    ["Äventyrsbassängen","Undervisningsbassängen","Hoppbassängen"]);
});

test("Sannabadet uses the exact park-wide temperature range, with last-good fallback", () => {
  const venue = venues.find(v=>v.id==="sannabadet"), cfg=venue.poolTemperatures;
  const section = {pools:structuredClone(venue.pools)};
  const source = {url:cfg.url,checkedAt:"2026-12-16T12:23:00Z"};
  refreshNamedPoolTemperatures(section,undefined,cfg,"<main><p>Alla bassänger håller en temperatur på 27-28 grader.</p></main>",source);
  assert.deepEqual(section.pools.map(p=>p.temperature),[[27,28],[27,28],[27,28]]);
  const prior=structuredClone(section), offline={pools:structuredClone(venue.pools)};
  refreshNamedPoolTemperatures(offline,prior,cfg,undefined,{...source,checkedAt:"2026-12-16T13:23:00Z"});
  assert.deepEqual(offline,prior);
});
