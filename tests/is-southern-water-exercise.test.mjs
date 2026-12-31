import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {getDocumentProxy} from "unpdf";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-sundholl-selfoss","is-sundlaug-hafnar-i-hornafirdi"],now="2026-12-31T11:32:45Z";
const facility=(d,id)=>d.facilities.find(f=>f.id===id);
const pageFor=(f,at=now)=>nordicReviewedArticles("is",f,at,true).find(p=>p.keys.includes("classes"));
test("Exact current southern class sources fill unknown filters without changing public opening or other amenities",async()=>{
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 for(const id of ids){
  const f=facility(seed,id),s=facility(next,id).sections[0],p=pageFor(f);
  assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.source.url,p.url);
  assert.deepEqual(s.hours,f.sections[0].hours);assert.ok(s.visit.links.some(l=>l.url===p.url));
  const wrong=structuredClone(f);wrong.sections[0].address="other site";assert.equal(pageFor(wrong),undefined);
 }
 assert.equal(pageFor(facility(seed,ids[0]),"2027-05-31T00:00:00Z"),undefined);
});
test("Live municipal school-year schedule and seasonal senior water exercise corroborate public class offerings",{skip:process.env.IS_SOUTHERN_CLASSES_LIVE!=="1"},async()=>{
 for(const id of ids){
  const f=facility(seed,id),s=structuredClone(f.sections[0]),p=pageFor(f);
  const body=p.readDocument?await p.readDocument(p.url,fetch):await fetchNordicSource(p.url);
  applyNordicReviewedArticle(p,s,body,now);
  assert.equal(s.amenities.classes.available,true);
  if(p.readDocument){
   const doc=await getDocumentProxy(new Uint8Array(body),{verbosity:0,isEvalSupported:false});
   try{const t=(await (await doc.getPage(1)).getTextContent()).items.map(x=>x.str).join(" ");assert.ok(t.includes("Vatn og Heilsa"));}
   finally{await doc.loadingTask.destroy();}
   const provider="https://www.vatnogheilsa.is/";
   const live=reviewedArticleFingerprint(await fetchNordicSource(provider),provider);
   assert.ok(live.text.includes("Við bjóðum upp á vatnsleikfimi")&&live.text.includes("býður almenningi þessa þjónustu"));
  }else assert.ok(reviewedArticleFingerprint(body,p.url).text.includes("Vatnsleikfimi fimmtudagar kl 13.30. árstíðarbundið."));
  assert.deepEqual(s.hours,f.sections[0].hours);
 }
});
