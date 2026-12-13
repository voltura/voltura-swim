import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };

const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const owner = "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/";
const wrong = "https://www.rauma.fi/wp-content/uploads/2024/06/mantereenpaan_sauna_rantaan.jpg";
const correct = "https://www.rauma.fi/wp-content/uploads/2024/06/pitkajarvi-saunasivusta-928x575.jpg";
const ids = ["lillonkarin", "noitajarven", "pitkajarven", "tenhonperan"].map(name => "fi-" + name + "-rantasauna-rauma");
const get = (snapshot, id) => snapshot.facilities.find(facility => facility.id === id).sections[0];
const legacy = {url:wrong,source:owner,publisher:"rauma.fi",caption:"Previous assigned cover",cover:true};
const noopNetwork = {
  now:new Date("2026-12-11T12:00:00Z"),
  canStartSource:() => false,
  report() {},
};
async function replay(snapshot) {
  const baseline = structuredClone(snapshot);
  const updated = await refreshNordicCatalogue(snapshot, noopNetwork);
  assert.deepEqual(snapshot, baseline, "the input snapshot must not be mutated");
  for (const [i, facility] of updated.facilities.entries()) {
    const before = baseline.facilities[i];
    if (!ids.includes(facility.id)) assert.deepEqual(facility, before, facility.id);
    else {
      const strip = row => ({...row, sections:row.sections.map(({photos: _photos, ...section}) => section)});
      assert.deepEqual(strip(facility), strip(before), facility.id);
    }
  }
  assert.deepEqual(await refreshNordicCatalogue(updated, noopNetwork), updated);
  return updated;
}

test("Rauma four-venue gallery repair corrects only the misassigned cover and appends genuine views", async () => {
  const input = structuredClone(seed);
  const previousLayers = Object.fromEntries(Object.entries(reviewedPhotos).filter(([id]) => !ids.includes(id)));
  applyReviewedPhotos(input.facilities, previousLayers);
  assert.equal(get(input, ids[2]).photos[0].url, correct, "fallback seed must not show the known wrong image");
  get(input, ids[2]).photos = [legacy];
  const before = ids.map(id => get(input, id).photos ?? []);
  const updated = await replay(input);
  const after = ids.map(id => get(updated, id).photos);
  assert.deepEqual(after.map(photos => photos.length), [2,2,2,3]);
  // Existing views are preserved exactly, except that the reviewed
  // cover:true designation restores the first view as the sole cover where
  // the FI seed integration stripped every cover flag to false.
  const withCover = photos => photos.map((photo, index) =>
    index === 0 ? { ...photo, cover: true } : photo);
  assert.deepEqual(after[1].slice(0, before[1].length), withCover(before[1]));
  assert.deepEqual(after[3].slice(0, before[3].length), withCover(before[3]));
  for (const photos of after)
    assert.equal(photos.filter(photo => photo.cover).length, 1);
  assert.deepEqual(after[2].map(p => [p.url, Boolean(p.cover)]), [
    [correct,true], ["https://www.rauma.fi/wp-content/uploads/2024/06/pitkajarvi-laituri-928x575.jpg",false],
  ]);
  assert.equal(after[0].filter(p => p.cover).length, 1);
});

test("Rauma correction preserves existing correct photo metadata and a separate authentic cover", () => {
  const facility = structuredClone(seed.facilities.find(facility => facility.id === ids[2]));
  const section = facility.sections[0];
  const replacementAlready = {...section.photos[0], caption:"Independently reviewed", cover:false};
  const cover = {url:"https://example.com/real.jpg",source:owner,publisher:"Other source",caption:"Actual view",cover:true};
  section.photos = [legacy, cover, replacementAlready];
  applyReviewedPhotos([facility]);
  assert.deepEqual(section.photos.slice(0,2), [cover,replacementAlready]);
  for (const narrower of [{...legacy,source:"https://example.com/another-source"}, legacy]) {
    const other = structuredClone(facility);
    other.sections[0].photos = [narrower];
    if (narrower === legacy) other.municipalityCode = "999";
    applyReviewedPhotos([other]);
    assert.deepEqual(other.sections[0].photos[0], narrower, "unrelated identity or provenance must never be pruned");
  }
});

test("Rauma repair reaches the production path for the current immutable Finnish catalogue",
  {skip: process.env.SWIM_RAUMA_LIVE !== "1"}, async t => {
    const base = "https://voltura.se/swim/data/fi/";
    const pointer = await (await fetch(base + "current.v1.json")).json();
    const response = await fetch(base + "releases/" + pointer.release + "/catalog.v1.json");
    assert.equal(response.status, 200);
    const input = await response.json();
    t.diagnostic("Immutable FI release " + pointer.release);
    const result = await replay(input);
    assert.ok(get(result, ids[2]).photos.some(p => p.url === correct));
    assert.ok(!get(result, ids[2]).photos.some(p => p.url === wrong));
    const operator = await fetch(owner);
    assert.equal(operator.status, 200);
    const operatorPage = await operator.text();
    for (const id of ids) {
      const original = get(input,id).photos ?? [];
      const after = get(result,id).photos;
      assert.ok(original.filter(p => p.url !== wrong).every(p => after.some(q => JSON.stringify(q) === JSON.stringify(p))));
      for (const added of reviewedPhotos[id].filter(p => p.publisher === "Rauman kaupunki")) {
        assert.ok(after.some(p => p.url === added.url));
        assert.ok(operatorPage.includes(added.url), added.url);
        const response = await fetch(added.url);
        assert.equal(response.status, 200, added.url);
        assert.match(response.headers.get("content-type"), /^image\//u);
        await response.arrayBuffer();
        assert.equal(added.source, owner);
        assert.equal(added.publisher, "Rauman kaupunki");
      }
    }
  });
