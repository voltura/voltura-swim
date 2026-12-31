import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const f=seed.facilities.find(f=>f.id==="is-ithrottahus-vopnafjardar-sauna"),now="2026-12-31T10:59:27Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission"));
test("Sauna admission remains scoped to the sports hall sauna, not the separate Selárdal pool",()=>{
 const p=pageFor(f);assert.ok(p);
 const wrong=structuredClone(f);wrong.sections[0].address="Selárdalur";assert.equal(pageFor(wrong),undefined);
 const other=seed.facilities.find(f=>f.id==="is-selarlaug");assert.ok(pageFor(other)?.url!==p.url);
});
test("Live municipal price page confirms separate sauna admission, and leaves gym hours unchanged",{skip:process.env.IS_VOPNAFJORDUR_LIVE!=="1"},async()=>{
 const p=pageFor(f),s=structuredClone(f.sections[0]),before=structuredClone(s.hours);
 const html=await fetchNordicSource(p.url);
 applyNordicReviewedArticle(p,s,html,now);
 assert.deepEqual(s.admission[0].prices,["Stakur tími á mann 850 ISK","5 tíma kort 3.100 ISK","10 tíma kort 5.400 ISK"]);
 assert.equal(s.admission[0].checkedAt,now);assert.deepEqual(s.hours,before);
});
