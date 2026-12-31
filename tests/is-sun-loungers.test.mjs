import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-heidarbaer","is-hraunborgir"].includes(f.id));
const now="2026-12-31T10:00:00Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("relaxArea")&&p.url===f.sections[0].website);
test("Outdoor relaxation offers are independently pinned to both named pools",()=>{
  for(const f of venues){
    const page=pageFor(f), section=structuredClone(f.sections[0]);
    assert.ok(page.keys.includes("relaxArea"));
    const wrong=structuredClone(f);wrong.sections[0].address="Other venue";
    assert.equal(pageFor(wrong),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,section,"<title>Other site</title><main>Sólbekkir</main>",now),/changed/);
    assert.deepEqual(section,f.sections[0]);
  }
});
test("Both official pool pages name sun loungers alongside pool facilities",{skip:process.env.IS_LOUNGERS_LIVE!=="1"},async()=>{
  for(const f of venues){
    const page=pageFor(f),section=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(page,section,await fetchNordicSource(page.url),now);
    assert.equal(section.amenities.relaxArea.available,true);
    assert.equal(section.amenities.relaxArea.source.url,page.url);
  }
});
