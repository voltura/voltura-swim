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
const ids=["is-myvatn-nature-baths","is-dalslaug","is-asgardslaug","is-asvallalaug","is-stefanslaug","is-sundlaug-eskifjardar","is-sundlaug-egilsstada"];
const now="2026-12-31T11:44:30Z",old="2026-12-12T11:47:33.042Z";
const facility=(d,id)=>d.facilities.find(f=>f.id===id),section=(d,id)=>facility(d,id).sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.withdraw?.sauna));
const historical=structuredClone(seed);
for(const id of ids){const s=section(historical,id);s.amenities.sauna={available:true,source:{url:s.website,checkedAt:old}};}
test("Seven exact steam-only false positives are withdrawn to unknown, and steam evidence remains",async()=>{
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const next=await refresh(historical),ordinary=await refresh(seed);
 for(const id of ids){
  const s=section(next,id),before=section(historical,id);
  assert.equal(s.amenities.sauna.available,null,id);assert.equal(s.amenities.sauna.source.url,before.website);
  assert.deepEqual(s.visit,section(ordinary,id).visit,id);
  assert.ok(s.visit.notes.some(n=>/steam|guf|eimb/i.test(n)),id);
  assert.deepEqual(s.hours,section(ordinary,id).hours,id);
  assert.equal(icelandDecemberPages.some(([key,r])=>key===id&&r.proof.sauna),false,id);
  assert.equal(amenityPages("is",facility(seed,id)).some(p=>p.proof.sauna&&p.url===s.website),false,id);
  const wrong=structuredClone(facility(seed,id));wrong.sections[0].address="wrong site";assert.equal(pageFor(wrong),undefined);
 }
 const independent=structuredClone(historical);
 for(const id of ids)section(independent,id).amenities.sauna={available:true,source:{url:"https://example.org/verified-dry-sauna",checkedAt:"2026-12-30T00:00:00Z"}};
 const retained=await refresh(independent);
 for(const id of ids)assert.deepEqual(section(retained,id).amenities.sauna,section(independent,id).amenities.sauna,id);
});
test("Live official evidence remains scoped to steam only at seven named pools; sibling sauna is not borrowed",{skip:process.env.IS_STEAM_NOT_SAUNA_LIVE!=="1"},async()=>{
 const sources=new Map();
 for(const id of ids){
  const f=facility(historical,id),s=structuredClone(f.sections[0]),p=pageFor(f);
  if(!sources.has(p.url))sources.set(p.url,await fetchNordicSource(p.url));
  const html=sources.get(p.url);const rule=p.rules.find(r=>r.withdraw?.sauna);
  assert.ok(reviewedArticleFingerprint(html,p.url).text.includes(rule.withdraw.sauna.proof),id);
  applyNordicReviewedArticle(p,s,html,now);assert.equal(s.amenities.sauna.available,null,id);
  const newer=structuredClone(f.sections[0]);newer.amenities.sauna.source.checkedAt="2026-12-30T00:00:00Z";
  applyNordicReviewedArticle(p,newer,html,now);assert.equal(newer.amenities.sauna.available,true,id);
 }
 const east=reviewedArticleFingerprint(sources.get(section(historical,"is-sundlaug-egilsstada").website),section(historical,"is-sundlaug-egilsstada").website);
 assert.ok(east.text.includes("Inni er einnig sauna."));
});
