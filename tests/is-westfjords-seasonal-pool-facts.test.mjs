import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-sundlaugin-a-birkimel","is-heydalur"].includes(f.id));
const now="2026-12-31T10:10:00Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>f.id==="is-heydalur"?p.url==="https://heydalur.is/en/activities":p.url===f.sections[0].website&&p.keys.includes("admission"));
test("Heydalur natural spring temperature is separate from greenhouse pool and Birkimel published price stays summer-scoped",()=>{
  for(const f of venues){
    const page=pageFor(f),section=structuredClone(f.sections[0]);
    assert.ok(page);
    const wrong=structuredClone(f);wrong.sections[0].address="Unrelated";
    assert.equal(pageFor(wrong),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,section,"<title>Other place</title><main>40°C pool 1700 ISK</main>",now),/changed/);
    assert.deepEqual(section,f.sections[0]);
  }
});
test("Current primary sources prove Galtarhryggslaug approximate temperature and published summer admission",{skip:process.env.IS_WEST_SEASONAL_LIVE!=="1"},async()=>{
  for(const f of venues){
    const page=pageFor(f),section=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(page,section,await fetchNordicSource(page.url),now);
    if(f.id==="is-heydalur"){
      assert.deepEqual(section.pools[0].temperature,[23,28]);
      assert.equal(section.pools[1].temperatureApproximate,40);
      assert.equal(section.pools[1].temperatureSource.url,page.url);
      assert.equal(section.admission,undefined);
    }else{
      assert.deepEqual(section.admission[0].prices,["Almennt gjald 1.700 ISK"]);
      assert.equal(section.admission[0].scope,"Stakur almennur miði yfir sumartímann");
    }
    assert.deepEqual(section.hours,f.sections[0].hours);
  }
});
