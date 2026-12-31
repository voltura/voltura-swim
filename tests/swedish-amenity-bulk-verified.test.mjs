import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swedishAmenityArticle,swedishAmenityPages,refreshSwedishAmenities } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewSlot,weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
const keys=["elements-spa-stockholm:babysim","elements-spa-umea:babysim","garden-spa-ronneby-brunn:babysim",
  "camp-ripan-aurora-spa:gym","camp-ripan-aurora-spa:classes","hotell-lappland-pool-relax:gym","hallstaberget-spa:gym"];
const rows=swedishAmenityReviews.filter(r=>keys.includes(r.sectionId+":"+r.key));
assert.equal(rows.length,keys.length);
const fixtures=r=>read(new URL("./fixtures/swedish-amenity-bulk-verified-2026-12-31/"+r.sectionId+"-"+r.key+".html",import.meta.url),"utf8");
const slots=weeklyReviewSlots(swedishAmenityReviews.map(r=>r.url));
for(const r of rows){
  test(r.sectionId+" "+r.key+": exact current venue evidence and qualified access",async()=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
    const html=fixtures(r),article=swedishAmenityArticle(html,r.url);
    assert.equal(article.digest,r.digest);assert.ok(article.text.includes(r.proof));
    assert.ok(swedishAmenityPages(f,s,r.checkedAt.slice(0,10)).some(x=>x.url===r.url&&x.keys.includes(r.key)));
    assert.deepEqual(swedishAmenityPages(f,{...s,address:address+" ändrad"},r.checkedAt.slice(0,10)),[]);
    assert.deepEqual(swedishAmenityPages(f,{...s,id:r.sectionId+"-sibling"},r.checkedAt.slice(0,10)),[]);
    let at=new Date(Date.parse(r.checkedAt)+1800000).toISOString();
    while(reviewSlot(at)!==slots.get(r.url))at=new Date(Date.parse(at)+1800000).toISOString();
    await refreshSwedishAmenities([f],new Map(),async url=>{assert.equal(url,r.url);return html;},async(_,fn)=>fn(),at,at.slice(0,10));
    assert.deepEqual(s.amenities[r.key],{available:r.available,source:{url:r.url,checkedAt:at},guidance:r.guidance});
    const old=structuredClone(s),next=new Date(Date.parse(at)+7*86400000).toISOString();
    let rejected=false;
    await refreshSwedishAmenities([f],new Map([[s.id,old]]),async()=>html.replace("</main>","<p>New location</p></main>"),async(_,fn)=>{await assert.rejects(fn);rejected=true;},next,next.slice(0,10));
    assert.ok(rejected);assert.deepEqual(s.amenities[r.key],old.amenities[r.key]);
  });
}
