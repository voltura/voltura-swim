import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {amenityPages} from "../scripts/nordic-amenity-pages.mjs";
import {icelandDecemberPages} from "../scripts/iceland-december-amenities.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-geosea"];
const now="2026-12-31T11:53:10Z";
const facility=(d,id)=>d.facilities.find(f=>f.id===id),section=(d,id)=>facility(d,id).sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.withdraw?.sauna));
const historical=structuredClone(seed);
for(const id of ids){const f=facility(historical,id),s=f.sections[0],p=pageFor(f),rule=p.rules.find(r=>r.withdraw?.sauna);s.amenities.sauna={available:true,source:{url:p.url,checkedAt:rule.withdraw.sauna.checkedAt}};}
test("GeoSea steam-only promotion cannot survive or reassert, but newer independent proof remains",async()=>{
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const next=await refresh(historical),ordinary=await refresh(seed);
 for(const id of ids){
  const s=section(next,id),before=section(historical,id);
  assert.equal(s.amenities.sauna.available,null,id);assert.equal(s.amenities.sauna.source.url,before.amenities.sauna.source.url,id);
  assert.deepEqual(s.visit,section(ordinary,id).visit,id);
  assert.deepEqual(s.visit.notes.slice(0,-1),before.visit.notes,id);
  assert.ok(s.visit.notes.at(-1).includes("GeoSea"),id);
  assert.ok(s.visit.notes.at(-1).includes("steam room"),id);
  assert.deepEqual(s.visit.links,before.visit.links,id);
  assert.deepEqual(s.sources.visit,before.sources.visit,id);
  const replay=await refresh(next);assert.deepEqual(section(replay,id).visit,s.visit,id);
  assert.deepEqual(s.hours,section(ordinary,id).hours,id);
  assert.equal(icelandDecemberPages.some(([key,r])=>key===id&&r.proof.sauna),false,id);
  assert.equal(amenityPages("is",facility(seed,id)).some(p=>p.proof.sauna&&p.url===s.amenities.sauna.source.url),false,id);
  const wrong=structuredClone(facility(seed,id));wrong.sections[0].address="wrong site";assert.equal(pageFor(wrong),undefined);
 }
 const alternativeVisit=structuredClone(historical);
 for(const id of ids)section(alternativeVisit,id).sources.visit={url:"https://example.org/other-visit",checkedAt:"2026-12-31T11:52:00Z"};
 const unchangedVisit=await refresh(alternativeVisit);
 for(const id of ids)assert.deepEqual(section(unchangedVisit,id).visit,section(alternativeVisit,id).visit,id);
 const independent=structuredClone(historical);
 for(const id of ids)section(independent,id).amenities.sauna={available:true,source:{url:"https://example.org/independent-dry-sauna",checkedAt:"2026-12-31T11:48:00Z"}};
 const retained=await refresh(independent);
 for(const id of ids)assert.deepEqual(section(retained,id).amenities.sauna,section(independent,id).amenities.sauna,id);
});
test("Live exact operator source verifies legacy evidence only, preserving other fields and contrary evidence",{skip:process.env.IS_GEOSEA_STEAM_LIVE!=="1"},async()=>{
 const sources=new Map();
 for(const id of ids){
  const f=facility(historical,id),s=structuredClone(f.sections[0]),p=pageFor(f);
  if(!sources.has(p.url))sources.set(p.url,await fetchNordicSource(p.url));
  const html=sources.get(p.url);
  const rule=p.rules.find(r=>r.withdraw?.sauna);
  assert.ok(reviewedArticleFingerprint(html,p.url).text.includes(rule.withdraw.sauna.proof),id);
  applyNordicReviewedArticle(p,s,html,now);assert.equal(s.amenities.sauna.available,null,id);
  const newer=structuredClone(f.sections[0]);newer.amenities.sauna.source.checkedAt="2026-12-31T11:48:00Z";
  applyNordicReviewedArticle(p,newer,html,now);assert.equal(newer.amenities.sauna.available,true,id);
  assert.deepEqual(s.hours,f.sections[0].hours,id);
  assert.deepEqual(s.sources.visit,f.sections[0].sources.visit,id);
  assert.deepEqual(s.visit.notes,[...f.sections[0].visit.notes,rule.supplementalVisit.note],id);
 }
});
