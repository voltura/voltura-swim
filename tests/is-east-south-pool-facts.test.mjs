import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-sundlaug-egilsstada","is-sundlaug-sandgerdis","is-sundlaug-vestmannaeyja"].includes(f.id));
const now="2026-12-31T10:17:00Z";
function pageFor(f) {
  return nordicReviewedArticles("is",f,now,true).find(p=>f.id==="is-sundlaug-vestmannaeyja"?p.url===f.sections[0].website&&p.keys.includes("dimensions"):p.keys.includes("relaxArea"));
}
test("East/south pool facts require exact scoped venue identity and changed evidence fails closed",()=>{
  for(const f of venues){
    const page=pageFor(f), section=structuredClone(f.sections[0]);
    assert.ok(page);
    const wrong=structuredClone(f);wrong.sections[0].address="Other place";
    assert.equal(pageFor(wrong),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,section,"<title>Other pool</title><main>25×11 m 29,5°C sólbekkir</main>",now),/changed/);
    assert.deepEqual(section,f.sections[0]);
  }
});
test("Live sources confirm two sunbathing areas and the named Vestmannaeyjar indoor pool dimensions and temperature",{skip:process.env.IS_EAST_SOUTH_LIVE!=="1"},async()=>{
  for(const f of venues){
    const page=pageFor(f),html=await fetchNordicSource(page.url),section=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(page,section,html,now);
    if(f.id==="is-sundlaug-vestmannaeyja"){
      assert.deepEqual([section.pools[0].length,section.pools[0].width],[25,11]);
      assert.deepEqual(section.pools[0].temperatureRangeApproximate,[29.5,31.5]);
      assert.equal(section.pools[0].temperatureSource.url,page.url);
      assert.deepEqual(section.pools[1],f.sections[0].pools[1]);
      assert.equal(section.amenities.divingTower,undefined);
      // An independent measured layout invalidates the explicit blank source
      // transfer; do not redate it or force the 25-metre identity.
      const altered=structuredClone(f.sections[0]);
      altered.pools[1].length=18;
      const before=structuredClone(altered);
      applyNordicReviewedArticle(page,altered,html,now);
      assert.deepEqual(altered,before);
    }else{
      assert.equal(section.amenities.relaxArea.available,true);
      assert.equal(section.amenities.relaxArea.source.url,page.url);
    }
    assert.deepEqual(section.hours,f.sections[0].hours);
    assert.deepEqual(section.admission,f.sections[0].admission);
  }
});
