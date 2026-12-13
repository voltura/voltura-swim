import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import reviewed from "../data/reviewed-photos.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { missingVenuePhotos } from "../scripts/check-new-venue-photos.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

const ids = ["nattaro-servicehus-bastu", "nattaro-stugby-bastu"];
const definitions = ids.map(id => venues.find(venue => venue.id === id));
const page = "https://nattaro.se/aktiviteter/basta-pa-var-o/";
const html = "<main><h1>Basta på Nåttarö</h1><p>Vår ena bastu ligger i servicehuset med närhet till gästhamnen och Sixtens Bodega.</p>" +
  "<p>Vår andra bastu ligger avskilt vid stugbyn med anslutning till havet och möjlighet att bada.</p></main>";
const safe = async (_label, run) => { try { return await run(); } catch { return undefined; } };
const unavailable = async () => { throw Error("HTTP 503"); };
const fetchPage = source => async url => url === page ? source : unavailable();
const run = async (fetch, previous = []) => (await importRegistered(
  fetch, safe, { facilities: structuredClone(previous) }, "2026-12-13T04:30:01Z", "2026-12-13",
)).filter(facility => ids.includes(facility.id));

test("Nåttarö sauna venues remain distinct, bookable and individually pictured without guessed hours", async () => {
  const first = await run(fetchPage(html));
  assert.equal(first.length, 2);
  assert.notDeepEqual(definitions[0].location, definitions[1].location);
  const onlyService = await run(fetchPage(html.replace(definitions[1].requiredText, "unknown")));
  assert.deepEqual(onlyService.map(facility => facility.id), [ids[0]]);
  assert.deepEqual(await run(unavailable, first), first);

  assert.deepEqual(missingVenuePhotos([], first, reviewed), []);
  applyReviewedPhotos(first, reviewed);
  const covers = facilityThumbnails(first);
  for (const facility of first) {
    const section = facility.sections[0];
    assert.equal(section.amenities.sauna.available, true);
    assert.equal(section.reservationOnly, true);
    assert.deepEqual(section.hours, []);
    assert.deepEqual(section.pools, []);
    assert.equal(section.closure, undefined);
    const photo = reviewed[facility.id][0];
    assert.equal(covers.get(facility.id)?.url, photo.url);
    assert.equal(gallery(facility).find(item => item.url === photo.url)?.license.name, "CC0 1.0");
  }
  assert.notEqual(covers.get(ids[0])?.url, covers.get(ids[1])?.url);
});

test("Landsort large sauna price is for the private group, not the small sauna or lodging", async () => {
  const id = "landsort-norrhamn-bastu", venue = venues.find(v=>v.id===id);
  const a = venue.url, b = venue.visitPages[0].url;
  const source = `<main><p>${venue.requiredText}.</p></main>`;
  const tariff = '<h2>Priser för bastu</h2><div class="wsite-section-content"><div class="paragraph">' +
    '<strong>Lilla bastun (1-5 gäster)</strong><br>För övriga gäster: 500 SEK för 1,5 timme<br><br>' +
    '<strong>Stora bastun (1-12 gäster)</strong><br><span>För stuggäster: 400 SEK för 2 timmar</span><br>' +
    '<span>För övriga gäster: 600 SEK för 2 timmar</span></div></div>';
  const fetch = async url => url===a ? source : url===b ? tariff : unavailable();
  const evaluate = async (reader,prior=[]) => (await importRegistered(
    reader,safe,{facilities:structuredClone(prior)},"2026-12-13T04:30:01Z","2026-12-13",
  )).filter(f=>f.id===id);
  const first = await evaluate(fetch);
  assert.equal(first.length,1);
  const section=first[0].sections[0];
  assert(section.amenities.sauna.available && section.reservationOnly);
  assert.equal(section.admission,undefined);
  assert.deepEqual(section.hours,[]);
  assert(section.visit.notes.some(n=>n.includes("600 kr för hela bastun")));
  assert(!section.visit.notes.some(n=>n.includes("500")||n.includes("400")));
  assert.deepEqual(await evaluate(unavailable,first),first);
  assert.deepEqual(missingVenuePhotos([],first,reviewed),[]);
  applyReviewedPhotos(first,reviewed);
  assert.equal(facilityThumbnails(first).get(id)?.url,reviewed[id][0].url);
  assert.equal(gallery(first[0])[0].source,reviewed[id][0].source);
});

test("Ornö boatyard sauna uses visitor hire evidence, not the harbour's hours", async () => {
  const id = "orno-batvarvs-bastu", venue = venues.find(v=>v.id===id);
  const html = `<head><link rel="canonical" href="${venue.url}"></head><main><h1>Ornö</h1>
   <p>Längst in i Brunnsviken, i närheten av Lättinge finns Ornö Båtvarv ${venue.requiredText}</p></main>`;
  const evaluate = async (reader,prior=[]) => (await importRegistered(
    reader,safe,{facilities:structuredClone(prior)},"2026-12-13T04:30:01Z","2026-12-13",
  )).filter(f=>f.id===id);
  const first = await evaluate(async url=>url===venue.url?html:unavailable());
  assert.equal(first.length,1);
  const section=first[0].sections[0];
  assert(section.amenities.sauna.available);
  assert.deepEqual(section.hours,[]);
  assert.equal(section.closure,undefined);
  assert.equal(section.reservationOnly,undefined);
  assert(section.visit.notes.some(n=>n.includes("kan hyras av besökare")));
  assert.deepEqual(await evaluate(async url=>url===venue.url?html.replace(venue.url,"https://example.test/"):unavailable()),[]);
  assert.deepEqual(await evaluate(unavailable,first),first);
  assert.deepEqual(missingVenuePhotos([],first,reviewed),[]);
  applyReviewedPhotos(first,reviewed);
  assert.equal(facilityThumbnails(first).get(id)?.url,reviewed[id][0].url);
  assert.equal(gallery(first[0])[0].source,reviewed[id][0].source);
});
