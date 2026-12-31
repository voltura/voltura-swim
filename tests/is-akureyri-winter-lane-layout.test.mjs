import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {getDocumentProxy} from "unpdf";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaug-akureyrar",f=seed.facilities.find(x=>x.id===id),now="2026-12-31T11:18:26Z",url="https://www.akureyri.is/media/file/brautarnyting-vetur-2026-2027.pdf";
const pageFor=(f,at=now)=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===url);
test("Municipal winter swim-lane layout maps the two numbered outdoor basins independently",async()=>{
 const p=pageFor(f);assert.ok(p.readDocument);assert.deepEqual(p.rules.map(x=>x.pdfPage),[1,2]);
 assert.equal(pageFor(f,"2027-05-31T00:00:00Z"),undefined);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const s=next.facilities.find(x=>x.id===id).sections[0];
 assert.deepEqual(s.pools.filter(x=>x.lanes!==undefined).map(x=>[x.name,x.lanes]),[["Útilaug 1",2],["Útilaug 2",6]]);assert.deepEqual(s.hours,f.sections[0].hours);
 assert.equal(s.pools[0].lanesSource.url,url);assert.equal(s.pools[1].lanesSource.url,url);
});
test("Live municipal PDF distinguishes lane counts from colored booking allocation",{skip:process.env.IS_AKUREYRI_LANES_LIVE!=="1"},async()=>{
 const p=pageFor(f),bytes=await p.readDocument(p.url,fetch),s=structuredClone(f.sections[0]);
 applyNordicReviewedArticle(p,s,bytes,now);
 const doc=await getDocumentProxy(new Uint8Array(bytes),{verbosity:0,isEvalSupported:false});
 try {
  const pageText=async n=>(await (await doc.getPage(n)).getTextContent()).items.map(x=>x.str).join(" ").replace(/\s+/g," ");
  const one=await pageText(1),two=await pageText(2);
  assert.ok(one.includes("Brautanýting í laug 2 (stóru lauginni)")&&one.includes("lane nr. 6 is closest to the outdoor changing rooms and lane nr. 1 is closest to the smaller pool."));
  assert.ok(two.includes("Brautanýting í laug 1 (minni laugin)")&&two.includes("lane nr. 2 is closest to the larger pool and lane nr. 1 is closest to the water slides."));
 } finally {await doc.loadingTask.destroy();}
 assert.deepEqual(s.pools.filter(x=>x.lanes!==undefined).map(x=>[x.name,x.lanes]),[["Útilaug 1",2],["Útilaug 2",6]]);assert.deepEqual(s.hours,f.sections[0].hours);
});
