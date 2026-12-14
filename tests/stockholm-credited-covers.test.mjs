import assert from "node:assert/strict";
import test from "node:test";
import { parseSection } from "../scripts/stockholm.mjs";

const id = "beckomberga-simhall";
const origin = "https://motionera.stockholm";
const url = origin + "/trana-gymma-simma/" + id + "/";
const image = "/optimized/c2x1_medium/siteassets/motionera-simma-och-trana/simhallar/beckomberga.jpg?format=jpeg";
const when = "2026-12-13T14:38:00Z";
const item = { id, facilityId: id, url, environment: "indoor", name: "Beckomberga simhall" };
const fixture = '<main><h1>Beckomberga simhall</h1><p>Simhallen är stängd för renovering.</p><img src="' + image + '" alt="Bassängen i Beckomberga simhall"></main>';

test("Motionera assigns publisher credit only to the same exact reviewed city hero", () => {
  const section = parseSection(fixture, item, when);
  const photo = section.photos[0];
  assert.equal(photo.url, origin + image);
  assert.equal(photo.source, url);
  assert.equal(photo.publisher, "Stockholms stad (Motionera, simma och träna)");
  assert.equal(photo.license, undefined);
  assert.equal(photo.cover, undefined);
  const wrongVenue = parseSection(fixture, { ...item, url: url.replace("beckomberga", "tensta") }, when);
  assert.equal(wrongVenue.photos[0].publisher, undefined);
  const swappedAsset = parseSection(fixture.replace("beckomberga.jpg", "tensta_simhall_2.jpg"), item, when);
  assert.equal(swappedAsset.photos[0].publisher, undefined);
});
