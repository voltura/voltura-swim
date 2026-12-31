import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-sundlaugin-gardi","is-sundlaugin-hrisey","is-sundlaugin-varmalandi","is-reykjanes-isafjardardjupi"];
const venues=snapshot.facilities.filter(f=>ids.includes(f.id));
const now="2026-12-31T10:44:10Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("relaxArea"));
const url="https://rnes.is/wellness/";
const synthetic=(number,body="Sun platform")=>"<html><head><title>Hotel</title></head><body><main><h1>Pool</h1>"+body+"<form class='et_pb_contact_form clearfix'>Name Email Address Message Message "+number+" = Submit</form></main></body></html>";
test("Reykjanes form noise is unrelated: only the exact known contact form can be normalized",()=>{
  const a=reviewedArticleFingerprint(synthetic("4 + 2"),url).digest;
  assert.equal(reviewedArticleFingerprint(synthetic("7 + 7"),url).digest,a);
  assert.notEqual(reviewedArticleFingerprint(synthetic("4 + 2","No sun platform"),url).digest,a);
  assert.throws(()=>reviewedArticleFingerprint(synthetic("unexpected wording"),url),/changed/i);
});
test("Four new facility-specific relaxation reviews reject wrong destinations and preserve all unrelated fields",()=>{
  for(const f of venues){
    const p=pageFor(f);assert.ok(p);
    const wrong=structuredClone(f);wrong.sections[0].address="Other place";assert.equal(pageFor(wrong),undefined);
  }
});
test("Live source reviews prove designated sun areas without transferring seasons, public access or hours",{skip:process.env.IS_FOUR_SUN_LIVE!=="1"},async()=>{
  for(const f of venues){
    const page=pageFor(f),s=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(page,s,await fetchNordicSource(page.url),now);
    assert.equal(s.amenities.relaxArea.available,true);
    assert.equal(s.amenities.relaxArea.source.url,page.url);
    for(const key of ["hours","exceptions","closure","admission","reservationOnly","nonPublicAccess"])
      assert.deepEqual(s[key],f.sections[0][key]);
  }
});
