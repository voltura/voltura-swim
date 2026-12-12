import assert from "node:assert/strict";
import { test } from "node:test";
import { amenityPages, applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import fixture from "./fixtures/booking-parity.json" with { type: "json" };

test("amenities require visible evidence on the reviewed page and preserve previous proof", () => {
  const id = "no-lambertseter-bad";
  const section = {id,website:"https://www.lsvk.no/publikumsbading-2/",amenities:{}};
  const pages = amenityPages("no",{id,sections:[section]});
  const page = pages.find(p => p.url === section.website);
  assert.ok(page);
  assert.ok(pages.some(p => p.url === "https://www.lsvk.no/svommeopplaering3/kursbasseng/"));
  const html = "<title>Publikum \u2013 LAMBERTSETER SVØMMEKLUBB</title><h1>Publikumsbading</h1><p>Badstue: Ja</p>";
  assert.throws(()=>applyAmenityPage(page,section,html.replace("Publikum","Other"),fixture.now));
  applyAmenityPage(page,section,html.replace("<p>","<p hidden>"),fixture.now);
  assert.deepEqual(section.amenities,{});
  applyAmenityPage(page,section,html,fixture.now);
  applyAmenityPage(page,section,html,"later");
  assert.deepEqual(section.amenities,{sauna:{available:true,source:{url:section.website,checkedAt:fixture.now}}});
});

test("filter coverage separates explicit no, unknown, gains, losses and corrections", async () => {
  const make = (sauna,gym,cafe) => ({facilities:[{id:"fixture",sections:[{...fixture.section,
    amenities:{sauna:{available:sauna},gym:{available:gym},cafe:{available:cafe}}}]}]});
  const {summary:{filters}} = await collectionHealth(make(false,null,true),new Date(fixture.now),make(null,true,false));
  assert.deepEqual(filters.sauna,{yes:0,no:1,unknown:0,gained:1,lost:0,changed:0});
  assert.equal(filters.gym.unknown,1);
  assert.equal(filters.gym.lost,1);
  assert.equal(filters.cafe.changed,1);
});
