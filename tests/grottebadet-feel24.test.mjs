import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const current = seed.facilities.find(f=>f.id==="no-grottebadet");
const url = "https://feel24.no/treningssentre/treningssenter-harstad/harstad-grottebadet";
const fixture = readFileSync(new URL("./fixtures/grottebadet-feel24-2026-12-30.html", import.meta.url), "utf8");
const time = new Date("2026-12-30T23:43:00Z");
test("Grottebadet's gym is verified at the same address with a separate membership", async () => {
  const snapshot = {...seed, facilities:[structuredClone(current)], cardThumbnails:undefined};
  const page = nordicReviewedArticles("no",current,time.toISOString(),true).find(row=>row.url===url);
  assert.ok(page);
  assert.equal(reviewedArticleFingerprint(fixture,url).digest,page.rules[0].digest);
  const section = structuredClone(current.sections[0]);
  applyNordicReviewedArticle(page,section,fixture,time.toISOString());
  assert.deepEqual(section.amenities.gym,{available:true,source:{url,checkedAt:time.toISOString()}});
  assert.ok(section.visit.links.some(x=>x.url===url && x.title.includes("eget medlemskap")));
  for (const changed of [fixture.replace("Håkons gate 7","Håkons gate 8"), fixture.replace("fri adgang til svømmehallen i Grottebadet","besøk i annen hall"), fixture.replace("160 kr","170 kr")]) {
    const before = structuredClone(section);
    assert.throws(()=>applyNordicReviewedArticle(page,section,changed,time.toISOString()));
    assert.deepEqual(section,before);
  }
  const withUnrelated = fixture.replace("</body>","<p>New opening hours</p></body>");
  assert.equal(reviewedArticleFingerprint(withUnrelated,url).digest,page.rules[0].digest);
  const f = structuredClone(current); f.sections[0].address = "Other location";
  assert.ok(!nordicReviewedArticles("no",f,time.toISOString(),true).some(row=>row.url===url));
  const result = await refreshNordicCatalogue(snapshot,{now:time,reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("offline fixture");},fetchImpl:async()=>{throw Error("offline fixture");}});
  assert.equal(result.facilities[0].sections[0].amenities.gym.available,true);
});
