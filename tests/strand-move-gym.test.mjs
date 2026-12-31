import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swedishAmenityArticle, swedishAmenityPages as pages, refreshSwedishAmenities as refreshSweden } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewSlot,weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
const rows=swedishAmenityReviews.filter(r=>r.key==="gym" && ["strand-oland-the-treat-club"].includes(r.sectionId));
assert.equal(rows.length,1);
const fixtures=id=>read(new URL("./fixtures/strand-move-2026-12-31/"+id+".html",import.meta.url),"utf8");
const slots=weeklyReviewSlots(swedishAmenityReviews.map(r=>r.url));
const run=async(_,fn)=>fn();
for(const r of rows){
  test(r.sectionId+": shared gym membership with access restriction",async()=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
    const html=fixtures(r.sectionId),article=swedishAmenityArticle(html,r.url);
    assert.equal(article.digest,r.digest);assert.ok(article.text.includes(r.proof));
    assert.match(r.guidance,/hotellgäster och medlemmar, inte separata drop-in-besök/);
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
