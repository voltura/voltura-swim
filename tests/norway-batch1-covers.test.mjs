import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import reviewed from "../data/reviewed-photos.json" with { type: "json" };
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";

const catalogue = () => JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const covers = {
  "no-kulturbadet-sandnessjoen": ["www.alstahaug.kommune.no", "2017-04-11%2009.30.46%20HDR.jpg"],
  "no-ado-arena": ["adoarena.no", "interior-2.width-800.jpg"],
  "no-holmen-svommehall": ["www.asker.kommune.no", "holmen-svommehall-hovedbasseng.jpg"],
  "no-ortun": ["www.bergen.kommune.no", "V10097100"],
  "no-astveit-svommehall": ["www.astveit.no", "astveit01.jpg"],
  "no-nordlandsbadet": ["bodospektrum.no", "terapibassenget-1280x640.jpg"],
  "no-hovden-badeland": ["hovden.com", "dsc_061524-11-2017-022204-51724660%2B0100.JPG.webp"],
  "no-baerum-idrettspark-svommehall": ["www.baerum.kommune.no", "bip-svommehall-store-basseng2.jpg"],
  "no-nadderudhallen": ["www.baerum.kommune.no", "nadderudhallen-baerum-kommune-5.jpg"],
  "no-djupet-aukra-kulturhus": ["www.aukra.kommune.no", "img_4029.jpg"],
};

test("Norwegian cards use the reviewed venue image and retain the whole credited gallery", () => {
  const snapshot = catalogue();
  const previous = new Map(snapshot.facilities.map(f => [f.id, gallery(f)]));
  applyReviewedPhotos(snapshot.facilities);
  assert.ok(isCatalogue(snapshot));
  const thumbnails = facilityThumbnails(snapshot.facilities);
  for (const [id, [host, file]] of Object.entries(covers)) {
    const facility = snapshot.facilities.find(f => f.id === id);
    const images = gallery(facility);
    const cover = thumbnails.get(id);
    assert.ok(cover, id);
    assert.equal(new URL(cover.source).hostname, host);
    assert.equal(new URL(cover.url).pathname.split("/").at(-1), file);
    assert.deepEqual(images.filter(photo => photo.cover), [cover]);
    for (const photo of previous.get(id)) assert.ok(images.some(p => p.url === photo.url), id);
    for (const photo of reviewed[id]) {
      const match = images.find(p => p.url === photo.url);
      assert.ok(match, photo.url);
      assert.equal(match.source, photo.source);
      assert.match(match.url, /^https:\/\//u);
      assert.match(match.source, /^https:\/\//u);
    }
  }
  const after = structuredClone(snapshot);
  assert.equal(applyReviewedPhotos(snapshot.facilities), 0);
  assert.deepEqual(snapshot, after);
});

test("Norwegian operator covers preserve Commons attribution and named photographers", () => {
  const { facilities } = catalogue();
  applyReviewedPhotos(facilities);
  const pictures = id => gallery(facilities.find(f => f.id === id));
  for (const id of ["no-ado-arena", "no-holmen-svommehall"]) {
    const commons = pictures(id).find(p => new URL(p.source).hostname === "commons.wikimedia.org");
    assert.ok(commons, id);
    assert.equal(commons.cover, false);
    assert.match(commons.publisher, id === "no-ado-arena" ? /Odd Roar Aalborg/u : /Far min/u);
  }
  assert.equal(pictures("no-hovden-badeland").find(p => p.cover).publisher, "John Thein / Hovden Fjellbad");
  assert.equal(pictures("no-baerum-idrettspark-svommehall").find(p => p.url.includes("lille-basseng1")).publisher,
    "Merete Alhaug / Bærum kommune");
});
