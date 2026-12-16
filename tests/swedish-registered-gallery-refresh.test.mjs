import assert from "node:assert/strict";
import test from "node:test";
import registry from "../data/registered-venues.json" with { type: "json" };
import catalog from "../public/data/catalog.v1.json" with { type: "json" };
import { importRegistered } from "../scripts/registered.mjs";

const venue = registry.find(venue => venue.id === "bro-simhall");
const neighbor = registry.find(venue => venue.id === "oxievangsbadet");
const source = venue.photoSources[0].url;
const baseline = catalog.facilities.find(venue => venue.id === "bro-simhall");
const photos = baseline.sections[0].photos;
const hoursUrl = new URL(neighbor.hoursUrl ?? neighbor.url, neighbor.url).href;
const hours = "<main><h1>Oxievångsbadet</h1><h2>Ordinarie öppettider</h2>" +
  "<p>Måndag–söndag: 09.00–20.00</p><p>Följande öppettider gäller 1 januari–31 maj och 1 september–31 december.</p>" +
  "<h2>Avvikande öppettider</h2><p>Stängt: Julafton.</p>" +
  "<p>60 minuter innan stängning: kassan stänger.</p><p>30 minuter innan stängning: bassänger stänger.</p></main>";
const stamp = "2026-12-29T13:00:00Z";
const html = urls => "<main>" + urls.map(url => `<img src="${url}">`).join("") + "</main>";

async function replay(response, prior = baseline) {
  const results = await importRegistered(async url => {
    if (url === source && response !== undefined) return response;
    if (url === hoursUrl) return hours;
    throw new Error("Offline fixture");
  }, async (label, read) => {
    if (label !== venue.name && label !== neighbor.name && label !== "Photos for " + venue.name && !URL.canParse(label)) return;
    try { return await read(); } catch { return undefined; }
  }, { facilities: [prior] }, stamp, "2026-12-29");
  assert.equal(results.find(facility => facility.id === neighbor.id).sections[0].sources.hours.checkedAt, stamp);
  return results.find(facility => facility.id === venue.id).sections[0].photos;
}

test("Bro keeps the gallery and cover through a successful partial or reordered response", async () => {
  const urls = photos.map(photo => photo.url);
  assert.equal(urls.length, 3);
  assert.equal(photos[0].cover, true);
  assert.deepEqual(await replay(html([urls[1]])), photos);
  assert.deepEqual(await replay(html([...urls].reverse())), photos);
  assert.deepEqual(await replay(undefined), photos);
  const reversedPrior = { ...baseline, sections: [{ ...baseline.sections[0], photos: [...photos].reverse() }] };
  const reverseRefresh = await replay(html([urls[1]]), reversedPrior);
  assert.deepEqual(reverseRefresh, [...photos].reverse());
  assert.equal(reverseRefresh.find(photo => photo.cover).url, urls[0]);
});

test("Bro appends a new matching photo without retaining unconfigured or invalid ones", async () => {
  const [cover, small, lagoon] = photos;
  const bad = { ...cover, url: "not-an-image", cover: false };
  const sibling = { ...cover, source: new URL("different-gallery", source).href, cover: false };
  const outOfScope = { ...cover, url: new URL("/restaurant.jpg", source).href, cover: false };
  const next = new URL("/images/Simhallen%20Lagunen%20extra.jpg", source).href;
  const prior = { ...baseline, sections: [{ ...baseline.sections[0], photos: [cover, small, lagoon, bad, sibling, outOfScope] }] };
  const refreshed = await replay(html([small.url, next]), prior);
  assert.deepEqual(refreshed.slice(0, 3), photos);
  assert.deepEqual(refreshed.slice(3).map(photo => photo.url), [next]);
  assert.equal(refreshed.filter(photo => photo.cover).length, 1);
});
