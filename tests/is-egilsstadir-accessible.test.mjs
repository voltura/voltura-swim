import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaug-egilsstada",f=seed.facilities.find(x=>x.id===id),now="2026-12-31T11:11:27Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.url==="https://laug.is/laug/sundlaug-egilsstada");
test("Egilsstaðir verified swimming pool and hot-tub lift resolves the exact accessibility question",async()=>{
 const p=pageFor(f);assert.ok(p.keys.includes("accessible"));
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const s=next.facilities.find(x=>x.id===id).sections[0];assert.equal(s.amenities.accessible.available,true);
 assert.equal(s.amenities.accessible.source.url,p.url);
 assert.deepEqual(s.hours,f.sections[0].hours);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Live named pool confirms specific lift while a contrary independently documented accessibility decision is untouched",{skip:process.env.IS_EGILS_ACCESS_LIVE!=="1"},async()=>{
 const p=pageFor(f),html=await fetchNordicSource(p.url),s=structuredClone(f.sections[0]);
 applyNordicReviewedArticle(p,s,html,now);
 assert.equal(s.amenities.accessible.available,true);
 assert.equal(s.amenities.accessible.source.checkedAt,now);
 const adverse={available:false,source:{url:"https://www.mulathing.is/other",checkedAt:now}};
 s.amenities.accessible=adverse;applyNordicReviewedArticle(p,s,html,now);assert.deepEqual(s.amenities.accessible,adverse);
});
