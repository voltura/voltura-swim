import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const f=seed.facilities.find(f=>f.id==="is-natura-spa");
const now="2026-12-31T10:50:50Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission")&&p.url==="https://www.reykjavikspa.is/is/reykjavik-spa-askja/");
test("Askja current operator ticket stays with the exact former Natura venue rather than creating a duplicate",()=>{
 const p=pageFor(f);assert.ok(p);
 const wrong=structuredClone(f);wrong.sections[0].address="Other address";
 assert.equal(pageFor(wrong),undefined);
 const different=structuredClone(f);different.operator="Other operator";
 assert.equal(pageFor(different),undefined);
});
test("Current Icelandic operator article confirms public and hotel rates for the same spa",{skip:process.env.IS_ASKJA_PRICE_LIVE!=="1"},async()=>{
 const p=pageFor(f),s=structuredClone(f.sections[0]);
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
 assert.deepEqual(s.admission[0].prices,["Dagsgestir 6.900 ISK","Hótelgestir 3.800 ISK"]);
 assert.equal(s.admission[0].url,p.url);
 assert.deepEqual(s.hours,f.sections[0].hours);
 assert.deepEqual(s.amenities,f.sections[0].amenities);
});
