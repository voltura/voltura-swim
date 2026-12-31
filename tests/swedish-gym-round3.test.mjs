import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swedishAmenityArticle, swedishAmenityPages as pages, refreshSwedishAmenities as refreshSweden } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewSlot,weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
const rows=swedishAmenityReviews.filter(r=>r.key==="gym" && ["myrvikens-simhall","stora-skondals-bassangbad"].includes(r.sectionId));
assert.equal(rows.length,2);
const fixtures=id=>read(new URL("./fixtures/swedish-gym-round3-2026-12-31/"+id+".html",import.meta.url),"utf8");
const slots=weeklyReviewSlots(swedishAmenityReviews.map(r=>r.url));
const run=async(_,fn)=>fn();
for(const r of rows){
  test(r.sectionId+": explicitly named outdoor or same-building gym access",async()=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
    const html=fixtures(r.sectionId),article=swedishAmenityArticle(html,r.url);
    assert.equal(article.digest,r.digest);assert.ok(article.text.includes(r.proof));
    assert.ok(pages(f,s,r.checkedAt.slice(0,10)).some(x=>x.url===r.url));
    assert.deepEqual(pages(f,{...s,address:address+" ändrad"},r.checkedAt.slice(0,10)),[]);
    assert.deepEqual(pages(f,{...s,id:r.sectionId+"-sibling"},r.checkedAt.slice(0,10)),[]);
    let at=new Date(Date.parse(r.checkedAt)+1800000).toISOString();
    while(reviewSlot(at)!==slots.get(r.url))at=new Date(Date.parse(at)+1800000).toISOString();
    await refreshSweden([f],new Map(),async url=>{assert.equal(url,r.url);return html;},run,at,at.slice(0,10));
    assert.deepEqual(s.amenities.gym,{available:true,source:{url:r.url,checkedAt:at},guidance:r.guidance});
    const old=structuredClone(s),next=new Date(Date.parse(at)+7*86400000).toISOString();
    let rejected=false;
    await refreshSweden([f],new Map([[s.id,old]]),async()=>html.replace("</main>","<p>New location</p></main>"),async(_,fn)=>{await assert.rejects(fn);rejected=true;},next,next.slice(0,10));
    assert.ok(rejected);assert.deepEqual(s.amenities.gym,old.amenities.gym);
  });
}
test("Myrviken's municipal pool and gym share the named Mötesplats Oviken building",()=>{
  const pool=swedishAmenityArticle(fixtures("berg"),"https://berg.se/uppleva-och-gora/friluftsliv-och-natur/simhallar");
  const shared=swedishAmenityArticle(fixtures("oviken-home"),"https://oviken.se/");
  assert.equal(pool.digest,"5571f5310947f80591be7726326a15f981e86b263ae897a7b993c1f6cd14b6ea");
  assert.ok(pool.text.includes("Myrvikens simhall - Mötesplats Oviken"));
  assert.equal(shared.digest,"5410ffe8f2e26a44b2ecb72c0a77a4ebfd4c99455969cb60983dc3e3760a5585");
  assert.ok(shared.text.includes("Myrvikens simhall, Bergs kommun driver anläggningen som är belägen i Mötesplats Oviken."));
  assert.ok(shared.text.includes("Mötesplats Ovikens Gymanläggning med styrke- och konditionsmaskiner"));
});
