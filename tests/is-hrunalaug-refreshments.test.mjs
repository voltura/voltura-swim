import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-hrunalaug",find=d=>d.facilities.find(f=>f.id===id),f=find(seed),s=f.sections[0],now="2026-12-31T12:57:16Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.supplementalVisit?.note.includes("kaffi")));
const p=pageFor(f),r=p.rules.find(r=>r.supplementalVisit),source={url:p.url,checkedAt:r.checkedAt};
function verified(t){
 assert.deepEqual(t.visit.notes,[...s.visit.notes,r.supplementalVisit.note]);assert.deepEqual(t.sources.visit,s.sources.visit);
 assert.deepEqual(t.amenities.cafe,s.amenities.cafe);assert.deepEqual(t.pools,s.pools);assert.deepEqual(t.hours,s.hours);
}
test("Refreshments are a separate visitor detail, not proof of a café or basin temperature",async()=>{
 const t=structuredClone(s);assert.ok(recordNordicVisitorFacts(t,r,source));verified(t);assert.equal(recordNordicVisitorFacts(t,r,source),false);
 const other=structuredClone(s);other.sources.visit.checkedAt=now;const prior=structuredClone(other);assert.equal(recordNordicVisitorFacts(other,r,source),false);assert.deepEqual(other,prior);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});const a=await run(seed),b=await run(a);
 verified(find(a).sections[0]);verified(find(b).sections[0]);
});
test("Direct operator page confirms refreshments for purchase",{skip:process.env.IS_HRUNA_REFRESHMENTS_LIVE!=="1"},async()=>{
 const t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verified(t);
});
