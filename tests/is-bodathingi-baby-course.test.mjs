import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {load} from "cheerio";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaugin-bodathingi",f=seed.facilities.find(f=>f.id===id),s=f.sections[0],now="2026-12-31T12:39:05Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("babysim"));
function verified(t){
 assert.equal(t.amenities.babysim.available,true);
 assert.equal(t.amenities.babysim.source.url,pageFor(f).url);
 assert.deepEqual(t.visit.notes,s.visit.notes);
 assert.ok(t.visit.links.some(x=>x.url===pageFor(f).url&&x.title.includes("Bókuð")));
 assert.equal(t.sources.visit.checkedAt,s.sources.visit.checkedAt);
 assert.ok(t.hours.every(h=>h.week.flat().every(x=>x.restricted===true)));
 assert.equal(t.admission,undefined);
}
test("Named booked infant classes do not alter the senior pool's restricted admission",async()=>{
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 verified(next.facilities.find(x=>x.id===id).sections[0]);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Municipality links named provider and its infant course identifies Boðaþingi directly",{skip:process.env.IS_BODATHINGI_BABY_LIVE!=="1"},async()=>{
 const h=load(await fetchNordicSource(s.website));
 assert.ok(h("a[href='https://sundskoli.is/']").toArray().some(e=>h(e).text().includes("sundskóla Sóleyjar")));
 const detail=load(await fetchNordicSource("https://sundskoli.is/shop/ungbarnasund-6-12-manada/"));
 assert.ok(detail("body").text().includes("Sundlaug Hrafnistu við Boðaþingi 5-7, 203 Kópavogi."));
 const p=pageFor(f),t=structuredClone(s);
 applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);verified(t);
 const other=structuredClone(s);other.amenities.babysim={available:false,source:{url:"https://example.org/independent",checkedAt:now}};
 applyNordicReviewedArticle(p,other,await fetchNordicSource(p.url),now);assert.equal(other.amenities.babysim.available,false);
});
