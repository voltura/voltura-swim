import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-reykjabod",now="2026-12-31T13:40:55Z";
const get=d=>d.facilities.find(f=>f.id===id);
const f=get(seed),s=f.sections[0];
const pages=f=>nordicReviewedArticles("is",f,now,true).filter(p=>p.rules.some(r=>r.supplementalVisit?.note.includes("hjólastóll")||r.supplementalVisit?.note.includes("bílastæði")));
const expected=pages(f).flatMap(p=>p.rules.map(r=>r.supplementalVisit?.note).filter(Boolean));
function check(section){
 for(const note of expected)assert.ok(section.visit.notes.includes(note));
 assert.ok(section.visit.links.some(l=>l.url==="https://reykjabod.is/terms-and-conditions"));
 assert.deepEqual(section.sources.visit,s.sources.visit);
 assert.deepEqual(section.amenities.accessible,s.amenities.accessible);
 assert.deepEqual(section.hours,s.hours);
}
test("Reykjaböð separately attributed access conditions do not claim a water-transfer guarantee",async()=>{
 assert.equal(expected.length,2);assert.equal(pages(f).length,2);
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed),b=await run(a);check(get(a).sections[0]);check(get(b).sections[0]);
 for(const note of expected)assert.equal(get(b).sections[0].visit.notes.filter(x=>x===note).length,1);
 const wrong=structuredClone(f);wrong.sections[0].address="Other resort";assert.equal(pages(wrong).length,0);
});
test("Current terms and FAQs corroborate separate wheelchair and parking guidance",{skip:process.env.IS_REYKJABOD_ACCESS_LIVE!=="1"},async()=>{
 const t=structuredClone(s),independent=structuredClone(s);
 independent.sources.visit.checkedAt=now;independent.amenities.accessible={available:true,source:{url:"https://example.org/independent",checkedAt:now}};
 for(const p of pages(f)){
  const body=await fetchNordicSource(p.url);
  const visible=reviewedArticleFingerprint(body,p.url).text;
  for(const r of p.rules)if(r.supplementalVisit)assert.ok(visible.includes(r.supplementalVisit.proof));
  applyNordicReviewedArticle(p,t,body,now);applyNordicReviewedArticle(p,independent,body,now);
 }
 check(t);
 assert.deepEqual(independent.visit.notes,s.visit.notes);
 assert.equal(independent.amenities.accessible.source.url,"https://example.org/independent");
});
