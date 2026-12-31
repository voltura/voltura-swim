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
const ids=["is-jadarsbakkalaug","is-vatnaverold-reykjanesbae"];
const now="2026-12-31T13:13:02Z";
const facility=(d,id)=>d.facilities.find(f=>f.id===id),section=(d,id)=>facility(d,id).sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.withdraw?.sauna));
const historical=structuredClone(seed);
for(const id of ids){const f=facility(historical,id),s=f.sections[0],p=pageFor(f),rule=p.rules.find(r=>r.withdraw?.sauna);s.amenities.sauna={available:true,source:{url:p.url,checkedAt:rule.withdraw.sauna.checkedAt}};}
test("Two additional exact steam-only promotions cannot survive or reassert, but newer independent proof does",async()=>{
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const next=await refresh(historical),ordinary=await refresh(seed);
 for(const id of ids){
  const s=section(next,id),before=section(historical,id);
  assert.equal(s.amenities.sauna.available,null,id);assert.equal(s.amenities.sauna.source.url,before.amenities.sauna.source.url,id);
  assert.deepEqual(s.visit,section(ordinary,id).visit,id);assert.ok(s.visit.notes.some(n=>/steam|guf|eimb/i.test(n)),id);
  assert.deepEqual(s.hours,section(ordinary,id).hours,id);
  assert.equal(icelandDecemberPages.some(([key,r])=>key===id&&r.proof.sauna),false,id);
  assert.equal(amenityPages("is",facility(seed,id)).some(p=>p.proof.sauna&&p.url===s.amenities.sauna.source.url),false,id);
  const wrong=structuredClone(facility(seed,id));wrong.sections[0].address="wrong site";assert.equal(pageFor(wrong),undefined);
 }
 const independent=structuredClone(historical);
 for(const id of ids)section(independent,id).amenities.sauna={available:true,source:{url:"https://example.org/independent-dry-sauna",checkedAt:"2026-12-31T13:12:00Z"}};
 const retained=await refresh(independent);
 for(const id of ids)assert.deepEqual(section(retained,id).amenities.sauna,section(independent,id).amenities.sauna,id);
});
test("Live exact two operator sources verify legacy evidence only, preserving other fields and contrary evidence",{skip:process.env.IS_TWO_WEST_STEAM_LIVE!=="1"},async()=>{
 for(const id of ids){
  const f=facility(historical,id),s=structuredClone(f.sections[0]),p=pageFor(f),html=await fetchNordicSource(p.url);
  const rule=p.rules.find(r=>r.withdraw?.sauna);
  assert.ok(reviewedArticleFingerprint(html,p.url).text.includes(rule.withdraw.sauna.proof),id);
  applyNordicReviewedArticle(p,s,html,now);assert.equal(s.amenities.sauna.available,null,id);
  const newer=structuredClone(f.sections[0]);newer.amenities.sauna.source.checkedAt="2026-12-31T13:12:00Z";
  applyNordicReviewedArticle(p,newer,html,now);assert.equal(newer.amenities.sauna.available,true,id);
  assert.deepEqual(s.hours,f.sections[0].hours,id);
 }
});

test("Primary municipalities independently describe the same steam facilities",{skip:process.env.IS_TWO_WEST_STEAM_LIVE!=="1"},async()=>{
 const a="https://www.akranes.is/is/english/sports-and-leisure-activities/swimming-pools",v="https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold";
 assert.ok(reviewedArticleFingerprint(await fetchNordicSource(a),a).text.includes("Jaðarsbakkalaug is a 25m outdoor pool with 2 hot tubs, a steam room"));
 assert.ok(reviewedArticleFingerprint(await fetchNordicSource(v),v).text.includes("4 heitir pottar (setlaugar) Eimbað"));
});
