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
const { facilityThumbnails, gallery } = await import("../src/photos.ts");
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

test("gallery-only copies count as shared covers across facilities and keep distinct image IDs", () => {
  const photo = (id, width) => ({ ...existingCover, url: `https://example.com/image?id=${id}&width=${width}` });
  const first = photo(1, 800);
  const second = photo(2, 800);
  const [venue] = fixture([first, second]).facilities;
  const [section] = venue.sections;
  const other = { ...venue, id: "another-pool", sections: [
    { ...section, id: "other-area", photos: [{ ...photo(1, 400), cover: false }] },
  ] };
  venue.sections.push({ ...section, id: "same-owner", photos: [first] });
  assert.deepEqual(facilityThumbnails([venue]).get(section.id), first);
  for (const venues of [[venue, other], [other, venue]]) {
    const covers = facilityThumbnails(venues);
    assert.deepEqual(covers.get(section.id), second);
    assert.deepEqual(covers.get("same-owner"), first);
    assert.equal(covers.has("other-area"), false);
  }
});

test("venue galleries collapse reviewed image variations without changing their card cover", () => {
  const stockholm = "https://motionera.stockholm";
  const asset = "/siteassets/motionera-simma-och-trana/simhallar/farstasimhall.jpg";
  const city = { ...existingCover, url: stockholm+"/optimized/c2x1_medium"+asset+"?format=jpeg", preview:stockholm+"/optimized/c2x1_xsmall"+asset+"?format=webp" };
  const duplicate = { ...city, url:stockholm+"/optimized/large"+asset, preview:undefined, cover:false, publisher:"Stockholms stad" };
  const archiveId = n => ({ ...archive, url:"https://bildinternet.lulea.se/getWebbImage.aspx?bildnummer="+n });
  const imageId="abeae081-4999-4c13-90a8-3cb77a927651", medley = (hash,caption) =>
    ({url:"https://cdn.medley.se/uploads/"+imageId+"__"+hash.repeat(40)+".jpeg",source:"https://www.medley.se/logarangsbadet/",caption});
  const tourism = (style) => ({...archive,url:"https://www.visitkarlskrona.se/sites/cb_visitkarlskrona/files/styles/"+style+"/http/images.citybreak.com/1443752.jpeg.webp?itok=x"});
  const [venue] = fixture([city,duplicate,archiveId(1),archiveId(2),medley("a",""),medley("b","Pool"),tourism("slide_large"),tourism("cbis_product_large")]).facilities;
  const items = gallery(venue);
  assert.deepEqual(items.map(p=>p.url),[city.url,archiveId(1).url,archiveId(2).url,medley("a","").url,tourism("slide_large").url]);
  assert.equal(items[0].publisher,"Stockholms stad");
  assert.equal(items[0].preview,city.preview);
  assert.equal(items[3].caption,"Pool");
  assert.deepEqual(facilityThumbnails([venue]).get(venue.sections[0].id),city);
  const [licensed] = fixture([city,{...duplicate,source:"https://example.com/rights",license:archive.license}]).facilities;
  assert.equal(gallery(licensed)[0].source,"https://example.com/rights");
  assert.equal(gallery(licensed)[0].license.url,archive.license.url);
  const [disjoint] = fixture([city,{...city,url:city.url+"&image=other"},{...duplicate,url:duplicate.url.replace(stockholm,"https://other.example")}]).facilities;
  assert.equal(gallery(disjoint).length,3);
  const [twoSections] = fixture([{...tourism("slide_large"),caption:"Simbassängen inomhus",cover:undefined}]).facilities;
  twoSections.sections.push({...twoSections.sections[0],id:"second-pool",
    photos:[{...tourism("cbis_product_large"),caption:"Simbassängen utomhus",cover:undefined}]});
  assert.equal(gallery(twoSections).length,1);
  assert.equal(facilityThumbnails([twoSections]).get("second-pool").url,tourism("cbis_product_large").url);
});

test("artist credits survive an attribution-only review and appear alongside the publisher", () => {
  const data = fixture([{ ...archive, credit: "Old" }]);
  const [venue] = data.facilities;
  const [section] = venue.sections;
  const reviewed = { [section.id]: [{ ...archive, credit: "Åsa & Bo" }] };
  assert.ok(applyReviewedPhotos(data.facilities, reviewed));
  assert.equal(applyReviewedPhotos(data.facilities, reviewed), 0);
  assert.equal(section.photos[0].credit, "Åsa & Bo");
  const $ = load(facilityDetail(venue, [venue], "photos", {
    now: new Date("2026-12-10T23:10:00Z"), online: true, units: "metric", locale: "en", t: key => key,
  }));
  assert.equal($(".photo-grid figcaption a").first().text(), "photoBy · Åsa & Bo · Archive Photographer");
});

test("photo creator metadata must be text", () => {
  assert.equal(isCatalogue(fixture([{ ...archive, credit: ["A"] }])), false);
  assert.equal(isCatalogue(fixture([{ ...archive, credit: "A" }])), true);
});

test("gallery keeps a supplied credit during a cover change and avoids double credit lines", async () => {
  const { photoAttribution } = await import("../src/photos.ts");
  const [venue] = fixture([{ ...archive, credit: "Artist" }, { ...archive, cover: true }]).facilities;
  const [photo] = gallery(venue);
  assert.equal(photo.credit, "Artist");
  assert.equal(photoAttribution(photo), "Artist · Archive Photographer");
  assert.equal(photoAttribution({ ...photo, publisher: "Artist / Archive" }), "Artist / Archive");
  assert.equal(photoAttribution({ ...photo, publisher: "Artist" }), "Artist");
  assert.equal(photoAttribution({ ...photo, publisher: "Archive", credit: "Artist / Archive" }), "Artist / Archive");
});
