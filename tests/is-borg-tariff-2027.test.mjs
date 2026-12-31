import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venue=snapshot.facilities.find(f=>f.id==="is-sundlaugin-borg");
const url="https://www.gogg.is/static/one/attachments/627.-fundur-mal-nr-3-e-gjaldskra_ithrottamidstod_2027.pdf";
const from="2027-01-01T00:00:00Z";
const pageFor=(f,at=from)=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===url&&p.keys.includes("admission"));
test("Borg 2027 admission is gated to its tariff year and requires exact destination and PDF",()=>{
  assert.equal(pageFor(venue,"2026-12-31T23:59:59Z"),undefined);
  assert.equal(pageFor(venue,"2027-12-31T00:00:00Z"),undefined);
  const wrong=structuredClone(venue);wrong.sections[0].address="Different pool";
  assert.equal(pageFor(wrong),undefined);
  const page=pageFor(venue),s=structuredClone(venue.sections[0]);
  assert.ok(page);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("Different PDF"),from),/changed/);
  assert.deepEqual(s,venue.sections[0]);
});
test("Official Borg final 2027 PDF gives exact adult, child and senior rates",{skip:process.env.IS_BORG_TARIFF_LIVE!=="1"},async()=>{
  const s=structuredClone(venue.sections[0]);
  applyNordicReviewedArticle(pageFor(venue),s,await pageFor(venue).readDocument(url,fetch),from);
  assert.deepEqual(s.admission[0].prices,["Fullorðnir 1.500 ISK","10–17 ára 500 ISK","0–9 ára frítt","67 ára og eldri 350 ISK","Öryrkjar frítt"]);
  assert.equal(s.admission[0].url,url);
  assert.deepEqual(s.amenities,venue.sections[0].amenities);
});
