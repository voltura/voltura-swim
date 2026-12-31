import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-pollurinn","is-pottarnir-a-drangsnesi"].includes(f.id));
const now="2026-12-31T10:05:00Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission")&&p.url.includes("westfjords.is"));
test("Westfjords free/donation evidence is exact geographic hot-pot admission, not a municipal pool price",()=>{
  for(const f of venues){
    const page=pageFor(f),section=structuredClone(f.sections[0]);
    assert.ok(page.keys.includes("admission"));
    const wrong=structuredClone(f);wrong.sections[0].address="Other venue";
    assert.equal(pageFor(wrong),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,section,"<title>Unrelated</title><main>Admission is free</main>",now),/changed/);
    assert.deepEqual(section,f.sections[0]);
  }
});
test("Current regional visitor pages explicitly verify free and voluntary-donation admission",{skip:process.env.IS_WESTFJORDS_LIVE!=="1"},async()=>{
  for(const f of venues){
    const page=pageFor(f),section=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(page,section,await fetchNordicSource(page.url),now);
    assert.deepEqual(section.admission[0].prices,[f.id==="is-pollurinn"?"Ókeypis aðgangur":"Frjáls framlög"]);
    assert.deepEqual(section.hours,f.sections[0].hours);
  }
});
