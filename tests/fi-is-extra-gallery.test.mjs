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
  "dk-slagelse-svoemmehal": "Slagelse_Svømmehal._2025._Slagelse_Kommune._Danmark._Foto_Hans_Christian_Hansen.jpg",
  "dk-badeanstalten-spanien": "Omklædning_(Badeanstalten_Spanien)_03.jpg",
  "no-pirbadet": "Pirbadet_i_Trondheim.JPG",
  "fi-porvoon-uimahalli": "Porvoo_swimhall.jpeg",
  "fi-fontanella-kylpyla": "Siilinjärven_uimala-kylpylä_(14678636480).jpg",
  "fi-kuusijarven-saunat-vantaa": "Wood_stove_of_smoke_sauna_of_Kuusijärvi,_Kuninkaanmäki,_Vantaa,_Finland,_2023_April_-_2.jpg",
  "is-sky-lagoon": "Sky_Lagoon_Cold_Plunge.jpg",
  "dk-kastrup-sobad": "Kastrup_Søbad.jpg",
  "fi-loyly-helsinki": "Löyly_-saunan_terassi.jpg",
  "no-vannkanten-badeland": "Vannkanten-Waterworld.jpg",
  "no-holmen-svommehall": "Holmen_svømmehall_Asker.jpg",
  "no-fron-badeland": "Fron_badeland_II.jpg",
};
const exactCredits = {
  "dk-slagelse-svoemmehal": ["XYZA-2400", "Skyltad entré till Slagelse Svømmehal (2025-05-09)", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  "dk-badeanstalten-spanien": ["RhinoMind", "Herrarnas omklädningsgång mot simhallen (2018-03-19)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "no-pirbadet": ["Ezzex", "Pirbadet sett från gatan (2013-07)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "fi-porvoon-uimahalli": ["Zuissii", "Simhallens glasade fasad vintertid (2018-01-02)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "fi-fontanella-kylpyla": ["Anni Vartola", "Fontanella från parkeringen (2010-08-04)", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"],
  "fi-kuusijarven-saunat-vantaa": ["Ximonic (Simo Räsänen)", "Vedeldad ugn under uppvärmning i den lilla rökbastun (2023-04-05)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "is-sky-lagoon": ["Laurenmcl", "Kallbadet med lagunen i bakgrunden (2021-08-19)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "dk-kastrup-sobad": ["Ambroxide 24", "Gångbryggan ut mot Kastrup Søbad (2023-10-09)", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  "fi-loyly-helsinki": ["Lasse Keskinen", "Bastuns terrass mot havet sedd uppifrån (2016-07-07)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "no-vannkanten-badeland": ["Hanno Böck (Hannob)", "Vattenrutschbanornas rör utanpå Vannkanten (2016-07-03)", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  "no-holmen-svommehall": ["Far min", "Simhallen och de gröna ytorna utanför (2022-06-21)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
  "no-fron-badeland": ["Jan-Tore Egge", "Fron Badelands skyltade fasad vintertid (2016-03-25)", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
};
// The FI seed already integrated all eight secondary images (2026-12-12), so
// applying the reviewed photos adds none there; the other seeds have not.
const markets = [["is", 3, 3], ["fi", 8, 0], ["dk", 3, 3], ["no", 4, 4]];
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
    if (exactCredits[section.id]) {
      const { publisher, caption, license } = target;
      assert.deepEqual([publisher, caption, license.name, license.url], exactCredits[section.id], section.id);
    } else assert.match(target.caption, /\(\d{4}-\d\d-\d\d\)$/u);
    // The designated cover is the reviewed cover:true photo, or the seed's
    // existing cover where the reviewed list does not designate one. It is
    // never the secondary licensed image. The FI seed integration stripped
    // cover flags (all cover:false), so applying must restore exactly this
    // cover rather than leaving the venue without a card thumbnail.
    const primary = reviewed[section.id].find(photo => photo.cover === true) ??
      old.photos.find(photo => photo.cover);
    assert.ok(primary, section.id);
    assert.notEqual(primary.url, target.url, section.id);
    const oldPrimary = old.photos.find(photo => photo.url === primary.url);
    assert.ok(oldPrimary, section.id);
    const expectedAdditions = Number(!old.photos.some(photo => photo.url === target.url));
    assert.equal(applyReviewedPhotos([facility]), expectedAdditions || (oldPrimary.cover ? 0 : 1), section.id);
    additions += expectedAdditions;
    assert.deepEqual(section.photos, [
      ...old.photos.map(photo => photo.url === primary.url ? { ...photo, cover: true }
        : photo.cover ? { ...photo, cover: false } : photo),
      ...(expectedAdditions ? [target] : []),
    ], section.id);
    assert.deepEqual(section.photos.filter(photo => photo.cover).map(photo => photo.url),
      [primary.url], section.id);
    assert.ok([undefined, primary.url].includes(
      facilityThumbnails([baseline[i]]).get(old.id)?.url), section.id);
    assert.equal(facilityThumbnails([facility]).get(section.id)?.url, primary.url, section.id);
    assert.ok(isCatalogue({ ...catalogue, cardThumbnails: undefined, facilities: [facility] }));
    const $ = load(facilityDetail(facility, [facility], "photos", context));
    const figure = $(".photo-grid figure").filter((_, node) =>
      $(node).find("a").toArray().some(a => $(a).attr("href") === target.source));
    assert.equal(figure.length, 1, section.id);
    assert.ok(figure.find("figcaption").text().includes(target.caption));
    assert.equal(figure.find("img").attr("src"), target.url);
    const credit = figure.find("figcaption a").filter((_, node) => $(node).attr("href") === target.source);
    assert.equal(credit.length, 1, section.id);
    assert.ok(credit.text().includes(target.publisher));
    assert.equal(figure.find("a[rel~=license]").attr("href"), target.license.url);
    assert.equal(figure.find("a[rel~=license]").text(), target.license.name);
    assert.deepEqual(facility.sections.map(({ photos: _photos, ...rest }) => rest),
      baseline[i].sections.map(({ photos: _photos, ...rest }) => rest));
    assert.equal(applyReviewedPhotos([facility]), 0);
  }
  return { venues: fixtures.length, additions };
}

test("eighteen reviewed Nordic images remain secondary and render exact linked credits", () => {
  let total = 0;
  for (const [market, count, expectedAdditions] of markets) {
    const snapshot = JSON.parse(readFileSync(new URL("../public/pilots/" + market + "/catalog.v1.json", import.meta.url), "utf8"));
    assert.deepEqual(verify(snapshot), { venues: count, additions: expectedAdditions });
    total += count;
  }
  assert.equal(total, Object.keys(subjects).length);
});

test("production immutable Nordic snapshots retain covers when applying the eighteen reviewed photos",
  { skip: !process.env.FI_IS_GALLERY_OFFICIAL_REPLAY }, async () => {
    for (const [market, count] of markets) {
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
