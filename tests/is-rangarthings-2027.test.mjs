import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const venues=snapshot.facilities.filter(f=>["is-sundlaugin-hellu","is-sundlaugin-laugalandi"].includes(f.id));
const old="https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar";
const url="https://www.ry.is/static/files/2027/Gjaldskrar_2027/gjaldskra-ithrottamannvirkja-2027.pdf";
const from="2027-01-01T00:00:00Z";
const pageFor=(f,at=from)=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===url);
test("Rangárþing ytra shared 2027 PDF expires contradictory old price and is gated by date and exact named pools",()=>{
  for(const f of venues){
    assert.equal(pageFor(f,"2026-12-31T23:59:59Z"),undefined);
    assert.equal(pageFor(f,"2027-12-31T00:00:00Z"),undefined);
    assert.ok(!nordicReviewedArticles("is",f,"2026-12-31T00:00:00Z",true).some(p=>p.url===old&&p.keys.includes("admission")));
    const page=pageFor(f),s=structuredClone(f.sections[0]);
    assert.ok(page.keys.includes("admission"));
    const wrong=structuredClone(f);wrong.sections[0].address="Other venue";
    assert.equal(pageFor(wrong),undefined);
    assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("Changed PDF"),from),/changed/);
    assert.deepEqual(s,f.sections[0]);
  }
});
test("Official Rangárþing ytra 2027 PDF serves both pool destinations, Hella explicitly offers sunbathing",{skip:process.env.IS_RANGAR_LIVE!=="1"},async()=>{
  const data=await pageFor(venues[0]).readDocument(url,fetch);
  for(const f of venues){
    const s=structuredClone(f.sections[0]);
    applyNordicReviewedArticle(pageFor(f),s,data,from);
    assert.deepEqual(s.admission[0].prices,["16 ára og eldri 1.550 ISK","10–15 ára 500 ISK","Eldri borgarar og öryrkjar 750 ISK"]);
    assert.equal(s.admission[0].url,url);
    if(f.id==="is-sundlaugin-hellu"){
      const relax=nordicReviewedArticles("is",f,from,true).find(p=>p.keys.includes("relaxArea"));
      assert.ok(relax);
      applyNordicReviewedArticle(relax,s,await fetchNordicSource(relax.url),from);
      assert.equal(s.amenities.relaxArea.available,true);
    }
  }
});
