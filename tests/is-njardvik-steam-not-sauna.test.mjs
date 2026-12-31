import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaug-njardvikur",now="2026-12-31T13:08:31Z",find=d=>d.facilities.find(f=>f.id===id),f=find(seed),s=f.sections[0];
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.withdraw?.sauna));
const p=pageFor(f),r=p.rules.find(r=>r.withdraw?.sauna),source={url:p.url,checkedAt:r.checkedAt};
function verify(t){
 assert.equal(t.amenities.sauna.available,null);assert.equal(t.amenities.sauna.source.url,p.url);
 assert.equal(t.visit.notes.includes(r.replaceVisit.old),false);assert.ok(t.visit.notes.includes(r.replaceVisit.note));
 assert.deepEqual(t.visit.notes,s.visit.notes.map(n=>n===r.replaceVisit.old?r.replaceVisit.note:n));
 assert.deepEqual(t.sources.visit,s.sources.visit);assert.deepEqual(t.hours,s.hours);assert.deepEqual(t.pools,s.pools);
}
test("Ambiguous parenthetical sauna label does not establish dry sauna; preserve steam info",async()=>{
 const t=structuredClone(s);assert.ok(recordNordicVisitorFacts(t,r,source));verify(t);assert.equal(recordNordicVisitorFacts(t,r,source),false);
 const other=structuredClone(s);other.amenities.sauna={available:true,source:{url:"https://example.org/dry",checkedAt:now}};const independent=structuredClone(other.amenities.sauna);
 recordNordicVisitorFacts(other,r,source);assert.deepEqual(other.amenities.sauna,independent);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(seed),b=await run(a);verify(find(a).sections[0]);verify(find(b).sections[0]);
});
test("Current exact municipality page identifies only steam terminology",{skip:process.env.IS_NJARDVIK_STEAM_LIVE!=="1"},async()=>{
 const t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verify(t);
});
