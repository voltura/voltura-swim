import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaug-vestmannaeyja",f=seed.facilities.find(f=>f.id===id),s=f.sections[0],now="2026-12-31T12:41:18Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("gym")&&p.url.includes("ithrottamannvirki"));
function verified(t,p){
 assert.equal(t.amenities.gym.available,true);
 assert.equal(t.amenities.gym.source.url,p.url);
 assert.ok(t.visit.notes.some(n=>n.includes("does not confirm gym access")));
 assert.deepEqual(t.visit.notes,s.visit.notes);
 assert.ok(t.visit.links.some(x=>x.url===p.url));
 assert.deepEqual(t.hours,s.hours);assert.deepEqual(t.admission,s.admission);
}
test("An explicitly named gym at the municipal sports centre is separate from swim admission",()=>{
 const p=pageFor(f),r=p.rules.find(r=>r.amenities?.gym),t=structuredClone(s);
 recordNordicVisitorFacts(t,r,{url:p.url,checkedAt:r.checkedAt});verified(t,p);
 for(const a of [{available:false,source:{url:"https://example.org/other",checkedAt:now}},{available:null,source:{...s.amenities.gym.source,checkedAt:now}}]){
  const other=structuredClone(s);other.amenities.gym=a;
  recordNordicVisitorFacts(other,r,{url:p.url,checkedAt:r.checkedAt});assert.deepEqual(other.amenities.gym,a);
 }
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Current exact municipality facilities page names both pool and weight room",{skip:process.env.IS_VEST_GYM_LIVE!=="1"},async()=>{
 const p=pageFor(f),t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verified(t,p);
});
