import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import photos from "../data/reviewed-photos.json" with { type: "json" };
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { publicLapLengths } from "../src/model.ts";

const id = "lundbybadet-utomhus";
const v = venues.find(v => v.id === id);
const date = "2026-12-13";
const stamp = date + "T04:30:00Z";
const source = `<title>Utomhusbadet - Lundbybadet - Göteborgs Stad</title><main><h1>Utomhusbadet</h1>` +
  `<h2>Motionssimma, bada och plaska</h2><h3>50-metersbassängen</h3>` +
  `<p><strong>Temperatur</strong>: Beroende på väder och vind varierar temperaturen mellan 23-25 grader<br>` +
  `<strong>Storlek</strong>: Längd 50 meter och bredd 16 meter</p>` +
  `<h3>Plaskbassängen</h3><p>För de minsta barnen.<br><strong>Temperatur</strong>: Cirka 28 grader</p>` +
  `<h2>Sporta, sola och fika</h2><ul><li>spela fotboll</li><li>köpa fika från kaféet</li></ul></main>`;
const hoursPage = state => `<title>Öppettider - Lundbybadet - Göteborgs Stad</title><main><h1>Öppettider</h1>` +
  `<p>Här hittar du Lundbybadets öppettider, även helger och röda dagar.</p><h2>Inomhusbadet</h2><p>09.00–16.00</p>` +
  `<h2>Utomhusbadet</h2><p>${state}</p></main>`;
const oldPhoto = { url: "https://example.test/keep.jpg", caption: "Lundbybadet", cover: true };
const indoor = { id: "lundbybadet", name: "Lundbybadet", sections: [{ id: "lundbybadet", name: "Lundbybadet", pools: [{ name: "25 m", kind: "lap", length: 25 }],
  hours: [], amenities: {}, photos: [oldPhoto], sources: { hours: {}, facts: {} } }] };
const read = async (now, fetcher, previous) => (await importRegistered(fetcher, async (l, run) => {
  if (l === v.name || l === v.url) { try { return await run(); } catch { return undefined; } }
}, { facilities: [previous ?? indoor] }, now, date)).find(f => f.id === indoor.id);
const outdoor = facility => facility.sections.find(s => s.id === id);

test("Lundby outdoor is a credited section on the Göteborg venue, with exact seasonal status", async () => {
  const fetcher = async address => {
    if (address === v.url) return source;
    if (address === v.hoursUrl) return hoursPage("Utomhusbadet är stängt för säsongen.");
    throw Error("HTTP 503");
  };
  const first = await read(stamp, fetcher);
  assert.deepEqual(first.sections.map(section => section.id), ["lundbybadet", id]);
  assert.deepEqual(publicLapLengths(first), [25, 50]);
  const next = outdoor(first);
  assert.equal(next.closure.url, v.hoursUrl);
  assert.deepEqual(next.hours, []);
  assert.equal(next.reservationOnly, undefined);
  assert.deepEqual(next.pools[0].temperature, [23, 25]);
  assert.equal(next.pools[1].temperatureApproximate, 28);
  assert.equal(next.amenities.cafe.available, true);
  const failed = await read(date + "T05:30:00Z", async () => { throw Error("HTTP 503"); }, first);
  assert.deepEqual(outdoor(failed).sources.hours, next.sources.hours);
  assert.deepEqual(outdoor(failed).pools, next.pools);
  const noEdition = await read(date + "T06:30:00Z", async address => address === v.hoursUrl ? hoursPage("Se nya tider här.") : fetcher(address), first);
  assert.equal(outdoor(noEdition).closure, undefined);
  assert.deepEqual(outdoor(noEdition).hours, []);
  applyReviewedPhotos([first], photos);
  const covers = facilityThumbnails([first]);
  assert.equal(covers.get(indoor.id).url, oldPhoto.url);
  assert.equal(covers.get(id).url, photos[id][0].url);
  assert.equal(gallery(first).find(p => p.url === covers.get(id).url).license.name, "CC BY 4.0");
});
