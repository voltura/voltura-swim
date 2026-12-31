import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venue=snapshot.facilities.find(f=>f.id==="is-seltjarnarneslaug");
const url="https://www.seltjarnarnes.is/is/stjornsysla/fjarmal/gjaldskrar";
const from="2027-01-01T00:00:00Z";
const pageFor=(f,at=from)=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===url&&p.keys.includes("admission"));
test("Seltjarnarnes 2027 admission starts in Iceland on January 1 and requires exact destination and article",()=>{
  assert.equal(pageFor(venue,"2026-12-31T23:59:59Z"),undefined);
  assert.equal(pageFor(venue,"2027-12-31T00:00:00Z"),undefined);
  const wrong=structuredClone(venue);wrong.sections[0].address="Different pool";
  assert.equal(pageFor(wrong),undefined);
  const page=pageFor(venue),s=structuredClone(venue.sections[0]);
  assert.ok(page);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><head><title>Another page</title></head><body>1.350</body></html>",from),/changed/);
  assert.deepEqual(s,venue.sections[0]);
});
test("Official Seltjarnarnes article publishes adult 1,350, children and seniors free from January 1",{skip:process.env.IS_SELTJARNARNES_LIVE!=="1"},async()=>{
  const s=structuredClone(venue.sections[0]);
  applyNordicReviewedArticle(pageFor(venue),s,await fetchNordicSource(url),from);
  assert.deepEqual(s.admission[0].prices,["Fullorðnir 1.350 ISK","Yngri en 18 ára frítt","67 ára og eldri frítt"]);
  assert.equal(s.admission[0].url,url);
  assert.deepEqual(s.amenities,venue.sections[0].amenities);
});
