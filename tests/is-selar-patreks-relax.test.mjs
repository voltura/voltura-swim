import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-selarlaug","is-sundlaug-patreksfjardar"].includes(f.id));
const now="2026-12-31T10:24:10Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("relaxArea")&&["https://www.vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/sundlaug","https://laug.is/laug/sundlaug-patreksfjardar"].includes(p.url));
test("Selárlaug and Patreksfjörður keep separate geographically verified sunbathing facilities",()=>{
  for(const f of venues){
    const page=pageFor(f), section=structuredClone(f.sections[0]);
    assert.ok(page);
    const wrong=structuredClone(f);wrong.sections[0].address="Other venue";
    assert.equal(pageFor(wrong),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,section,"<title>Unrelated</title><main>sólbaðsaðstaða</main>",now),/changed/);
    assert.deepEqual(section,f.sections[0]);
  }
});
test("Exact venue pages verify each designated sunbathing area without transferring another venue’s hours or tickets",{skip:process.env.IS_SELAR_PATREKS_RELAX_LIVE!=="1"},async()=>{
  const pages=await Promise.all(venues.map(async f=>[f,pageFor(f),await fetchNordicSource(pageFor(f).url)]));
  for(const [f,page,html] of pages){
    const section=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(page,section,html,now);
    assert.equal(section.amenities.relaxArea.available,true);
    assert.equal(section.amenities.relaxArea.source.url,page.url);
    assert.deepEqual(section.hours,f.sections[0].hours);
    assert.deepEqual(section.exceptions,f.sections[0].exceptions);
    assert.deepEqual(section.admission,f.sections[0].admission);
    const other=pages.find(p=>p[0].id!==f.id);
    assert.throws(()=>applyNordicReviewedArticle(page,section,other[2],now),/changed/);
  }
});
