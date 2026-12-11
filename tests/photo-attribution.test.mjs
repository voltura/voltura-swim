import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { load } from "cheerio";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
}, load(url, context, next) {
  if (url.startsWith("file:") && /\.(?:svg|png|jpe?g|webp)$/iu.test(url)) {
    return { format: "module", source: "export default " + JSON.stringify(url), shortCircuit: true };
  }
  if (url.endsWith("/src/live-catalogue.ts")) return { format: "module-typescript",
    source: "import.meta.env = {};\n" + readFileSync(new URL(url), "utf8"), shortCircuit: true };
  return next(url, context);
} });
const { facilityDetail } = await import("../src/views.ts");
const { facilityThumbnails } = await import("../src/photos.ts");
const full = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const facility = full.facilities.find(entry => entry.id === "no-forsand-svommehall");
const existingCover = {
  url: "https://example.com/current.jpg", source: "https://example.com/pool", caption: "Current swimming pool", cover: true,
};
const archive = {
  url: "https://example.com/archive.jpg", source: "https://example.com/archive-record", caption: "Archive pool photograph (2006)",
  publisher: "Archive Photographer", license: { name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/" }, cover: false,
};
function fixture(photos) {
  const venue = structuredClone(facility);
  venue.sections[0].photos = photos;
  return { ...full, cardThumbnails: undefined, facilities: [venue] };
}

test("A licensed, gallery-only reviewed photo never replaces or becomes a cover", () => {
  for (const [before, expectedCover] of [[[existingCover], existingCover], [[], undefined]]) {
    const data = fixture(before);
    const [venue] = data.facilities;
    const [section] = venue.sections;
    const reviewed = { [section.id]: [archive] };
    assert.ok(applyReviewedPhotos(data.facilities, reviewed));
    assert.equal(applyReviewedPhotos(data.facilities, reviewed), 0);
    assert.deepEqual(section.photos, [...before, archive]);
    assert.deepEqual(facilityThumbnails([venue]).get(section.id), expectedCover);
    assert.equal(isCatalogue(data), true);
  }
  const data = fixture([{ ...archive, publisher: "Old credit", license: undefined, cover: true }]);
  const { id } = data.facilities[0].sections[0];
  assert.ok(applyReviewedPhotos(data.facilities, { [id]: [archive] }));
  assert.deepEqual(data.facilities[0].sections[0].photos, [archive]);
  assert.equal(applyReviewedPhotos(data.facilities, { [id]: [archive] }), 0);
  const legacy = fixture([]);
  applyReviewedPhotos(legacy.facilities, { [id]: [{ ...existingCover, cover: undefined }] });
  assert.deepEqual(legacy.facilities[0].sections[0].photos, [existingCover]);
});

test("Licensed gallery renders name, date, linked source and exact license without changing legacy markup credit", () => {
  const data = fixture([existingCover, archive]);
  const [venue] = data.facilities;
  const $ = load(facilityDetail(venue, [venue], "photos", {
    now: new Date("2026-12-10T23:10:00Z"), online: true, units: "metric", locale: "en", t: key => key,
  }));
  const [legacy, credited] = $(".photo-grid figure").toArray();
  assert.match($(credited).find("figcaption").text(), /Archive pool photograph \(2006\)/u);
  assert.equal($(credited).find(`a[href="${archive.source}"]`).text().trim(), "photoBy · Archive Photographer");
  assert.equal($(credited).find(`a[href="${archive.license.url}"][rel~="license"]`).text(), "CC BY-SA 3.0");
  assert.equal($(legacy).find("a[rel~=license]").length, 0);
  for (const invalid of [{ ...archive, publisher: undefined }, { ...archive, publisher: 1 },
    { ...archive, license: { name: "", url: archive.license.url } },
    { ...archive, license: { ...archive.license, url: "javascript:alert(1)" } }]) {
    assert.equal(isCatalogue(fixture([invalid])), false);
  }
});

test("Täby's two reviewed photos keep the existing gallery and cover", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
  const venue = seed.facilities.find(entry => entry.id === "medley-taby-simhall");
  const [section] = venue.sections;
  const before = structuredClone(section.photos);
  const cover = facilityThumbnails([venue]).get(section.id);
  assert.ok(before.length > 0);
  assert.equal(applyReviewedPhotos([venue]), 2);
  assert.equal(applyReviewedPhotos([venue]), 0);
  assert.deepEqual(section.photos.slice(0, before.length), before);
  assert.deepEqual(facilityThumbnails([venue]).get(section.id), cover);
  for (const photo of section.photos.slice(before.length)) {
    assert.equal(photo.publisher, "Anass Sedrati / Wikimedia Commons");
    assert.equal(photo.license.url, "https://creativecommons.org/licenses/by-sa/4.0/");
    assert.equal(photo.cover, false);
  }
  assert.equal(isCatalogue(seed), true);
});
