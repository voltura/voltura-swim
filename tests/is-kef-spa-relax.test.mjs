import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-kef-spa"], now="2026-12-31T11:55:02Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("relaxArea"));
test("KEF SPA operator confirms a separate relaxation facility independently of hours",async()=>{
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 for(const id of ids){
  const f=seed.facilities.find(x=>x.id===id),s=next.facilities.find(x=>x.id===id).sections[0];
  const p=pageFor(f);assert.ok(p);assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.relaxArea.source.url,p.url);assert.deepEqual(s.hours,f.sections[0].hours);assert.deepEqual(s.visit.notes,f.sections[0].visit.notes);assert.deepEqual(s.sources.visit,f.sections[0].sources.visit);assert.ok(s.visit.links.some(l=>l.url===p.url));
  const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 }
});
test("Direct hotel operator article confirms exact current relaxation evidence",{skip:process.env.IS_KEF_SPA_RELAX_LIVE!=="1"},async()=>{
 for(const id of ids){
  const f=seed.facilities.find(x=>x.id===id),p=pageFor(f),s=structuredClone(f.sections[0]);
  applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
  assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.source.checkedAt,now);
  assert.deepEqual(s.hours,f.sections[0].hours);assert.deepEqual(s.visit.notes,f.sections[0].visit.notes);assert.deepEqual(s.sources.visit,f.sections[0].sources.visit);assert.ok(s.visit.links.some(l=>l.url===p.url));
 }
});
