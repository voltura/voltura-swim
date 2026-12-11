import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { load } from "cheerio";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import reviewed from "../data/reviewed-photos.json" with { type: "json" };

registerHooks({
  resolve(specifier, context, next) {
    return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith("file:") && /\.(?:svg|png|jpe?g|webp)$/iu.test(url)) {
      return { format: "module", source: "export default " + JSON.stringify(url), shortCircuit: true };
    }
    if (url.endsWith("/src/live-catalogue.ts")) return { format: "module-typescript",
      source: "import.meta.env = {};\n" + readFileSync(new URL(url), "utf8"), shortCircuit: true };
    return next(url, context);
  },
});

const { facilityDetail } = await import("../src/views.ts");
const { facilityThumbnails } = await import("../src/photos.ts");
const subjects = {
  "is-krossneslaug": "Krossnes_swimming_pool.jpg",
  "is-sundlaug-stykkisholms": "Sundlaug_Stykkishólms_indoor_pool.JPG",
  "fi-tampereen-uintikeskus": "Tampereen_uintikeskus_uudisosa.jpg",
  "fi-tampereen-maauimala": "Kalevan_maauimala_3.jpg",
  "fi-tesoman-uimahalli": "Tesoman_uimahalli_01.jpg",
  "fi-martinlaakson-uimahalli": "Martinlaakson_uimahalli_ja_kuntosali.jpg",
};
const context = { now: new Date("2026-12-11T08:00:00Z"), online: true, units: "metric", locale: "en", t: key => key };
function verify(catalogue) {
  const fixtures = catalogue.facilities.filter(facility => Object.hasOwn(subjects, facility.id));
  const baseline = structuredClone(fixtures);
  let additions = 0;
  for (const [i, facility] of fixtures.entries()) {
    const section = facility.sections.find(section => section.id === facility.id);
    const old = baseline[i].sections.find(section => section.id === facility.id);
    const target = reviewed[section.id].find(photo => photo.source.endsWith("/File:" + encodeURIComponent(subjects[section.id])));
    assert.ok(target, section.id);
    assert.equal(target.cover, false);
    assert.match(target.caption, /\(\d{4}-\d\d-\d\d\)$/u);
    assert.ok(old.photos.some(photo => photo.cover), section.id);
    const expectedAdditions = Number(!old.photos.some(photo => photo.url === target.url));
    assert.equal(applyReviewedPhotos([facility]), expectedAdditions);
    additions += expectedAdditions;
    assert.deepEqual(section.photos, expectedAdditions ? [...old.photos, target] : old.photos);
    assert.equal(facilityThumbnails([facility]).get(section.id)?.url, facilityThumbnails([baseline[i]]).get(old.id)?.url);
    assert.ok(isCatalogue({ ...catalogue, cardThumbnails: undefined, facilities: [facility] }));
    const $ = load(facilityDetail(facility, [facility], "photos", context));
    const figure = $(".photo-grid figure").filter((_, node) =>
      $(node).find("a").toArray().some(a => $(a).attr("href") === target.source));
    assert.equal(figure.length, 1, section.id);
    assert.ok(figure.find("figcaption").text().includes(target.caption));
    assert.ok(figure.find("figcaption").text().includes(target.publisher));
    assert.equal(figure.find("a[rel~=license]").attr("href"), target.license.url);
    assert.equal(figure.find("a[rel~=license]").text(), target.license.name);
    assert.deepEqual(facility.sections.map(({ photos: _photos, ...rest }) => rest),
      baseline[i].sections.map(({ photos: _photos, ...rest }) => rest));
    assert.equal(applyReviewedPhotos([facility]), 0);
  }
  return { venues: fixtures.length, additions };
}

test("six reviewed Icelandic and Finnish images remain secondary and render exact linked credits", () => {
  let total = 0;
  for (const [market, count] of [["is", 2], ["fi", 4]]) {
    const snapshot = JSON.parse(readFileSync(new URL("../public/pilots/" + market + "/catalog.v1.json", import.meta.url), "utf8"));
    assert.deepEqual(verify(snapshot), { venues: count, additions: count });
    total += count;
  }
  assert.equal(total, Object.keys(subjects).length);
});

test("production immutable Nordic snapshots retain covers when applying the six reviewed photos",
  { skip: !process.env.FI_IS_GALLERY_OFFICIAL_REPLAY }, async () => {
    for (const [market, count] of [["is", 2], ["fi", 4]]) {
      const root = "https://voltura.se/swim/data/" + market;
      const request = async path => {
        const response = await fetch(root + path, { signal: AbortSignal.timeout(14000) });
        assert.equal(response.status, 200);
        return response.json();
      };
      const { release } = await request("/current.v1.json");
      const result = verify(await request("/releases/" + release + "/catalog.v1.json"));
      assert.equal(result.venues, count);
    }
  });
