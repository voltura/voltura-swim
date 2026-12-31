import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const url="https://www.husafell.com/activities/husafell-canyon-baths";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8")).facilities.find(f=>f.id==="is-giljabodin");
const now="2026-12-31T10:00:00.000Z";
const pageFor=(facility=seed)=>nordicReviewedArticles("is",facility,now,true).find(page=>page.url===url);
test("Gilljaböðin price belongs to the same guided visit, not public pool entry",()=>{
  const page=pageFor();
  assert.ok(page.keys.includes("admission"));
  assert.ok(page.keys.includes("temperature"));
  const wrong=structuredClone(seed);
  wrong.sections[0].reservationOnly=false;
  assert.equal(pageFor(wrong),undefined);
  const section=structuredClone(seed.sections[0]);
  assert.throws(()=>applyNordicReviewedArticle(page,section,"<title>Húsafell Canyon Baths</title><main>From 10.900 ISK</main>",now),/changed/);
  assert.deepEqual(section,seed.sections[0]);
});
test("Current official Canyon Baths article verifies starting tour price and preserves restricted access",{skip:process.env.IS_GILJABODIN_LIVE!=="1"},async()=>{
  const page=pageFor(),html=await fetchNordicSource(url);
  const section=structuredClone(seed.sections[0]);
  applyNordicReviewedArticle(page,section,html,now);
  assert.deepEqual(section.admission[0].prices,["Guided tour from 10,900 ISK"]);
  assert.equal(section.reservationOnly,true);
  assert.ok(section.visit.notes.includes("Guided tour only, year-round, 1:45 h; max 16 per outing; booking required."));
  assert.ok(section.visit.notes.some(note=>note.includes("Private groups")));
});
