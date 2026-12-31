import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaugin-holmavik",now="2026-12-31T13:46:10Z";
const get=d=>d.facilities.find(f=>f.id===id),f=get(seed),s=f.sections[0];
const page=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.withdraw?.sauna));
function verify(t){
 assert.equal(t.amenities.sauna.available,null);assert.equal(t.amenities.sauna.source.url,s.amenities.sauna.source.url);
 assert.deepEqual(t.amenities.hotTub,s.amenities.hotTub);assert.deepEqual(t.hours,s.hours);
 assert.deepEqual(t.visit.notes,s.visit.notes);assert.ok(t.visit.notes.some(n=>n.includes("gufubaðið")));
}
test("Hólmavík steam-only municipal wording retires exact old dry-sauna filter, not the steam bath",async()=>{
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 verify(get(next).sections[0]);
 const wrong=structuredClone(f);wrong.sections[0].address="Other pool";assert.equal(page(wrong),undefined);
});
test("Current municipal wording confirms steam; independent dry sauna evidence is preserved",{skip:process.env.IS_HOLMAVIK_STEAM_LIVE!=="1"},async()=>{
 const p=page(f),body=await fetchNordicSource(p.url),t=structuredClone(s);
 assert.ok(reviewedArticleFingerprint(body,p.url).text.includes("Pottur er opinn eftir sem áður og gufubaðið."));
 applyNordicReviewedArticle(p,t,body,now);verify(t);
 const other=structuredClone(s);other.amenities.sauna.source={url:"https://example.org/independent",checkedAt:now};
 applyNordicReviewedArticle(p,other,body,now);assert.equal(other.amenities.sauna.available,true);assert.equal(other.amenities.sauna.source.url,"https://example.org/independent");
});
