import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { swedishAmenityArticle, swedishAmenityPages as pages, refreshSwedishAmenities as refreshSweden } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewSlot,weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
const ids=new Set(["hogberga-gard-havsspa","paloma-pool-club-spa","quality-hotel-oresund-rooftop-spa","the-lamp-spa","sankt-jorgen-park-spa"]);
const rows=swedishAmenityReviews.filter(r=>ids.has(r.facilityId)&&r.key==="babysim");
assert.equal(rows.length,ids.size);
const fixtures=id=>read(new URL("./fixtures/swedish-spa-age-round2-2026-12-31/"+id+".html",import.meta.url),"utf8");
const slots=weeklyReviewSlots(swedishAmenityReviews.map(r=>r.url));
const run=async(_,fn)=>fn();
for(const r of rows){
  test(r.facilityId+": reviewed family and ordinary limits preserve babysim exclusions",async()=>{
    const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
    const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
    const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
    const html=fixtures(r.facilityId);
    const article=swedishAmenityArticle(html,r.url);
    assert.equal(article.digest,r.digest);
    assert.ok(article.text.includes(r.proof));
    assert.ok(pages(f,s,r.checkedAt.slice(0,10)).some(x=>x.url===r.url));
    assert.deepEqual(pages(f,{...s,address:address+" ändrad"},r.checkedAt.slice(0,10)),[]);
    let at=new Date(Date.parse(r.checkedAt)+1800000).toISOString();
    while(reviewSlot(at)!==slots.get(r.url))at=new Date(Date.parse(at)+1800000).toISOString();
    await refreshSweden([f],new Map(),async url=>{assert.equal(url,r.url);return html;},run,at,at.slice(0,10));
    assert.deepEqual(s.amenities.babysim,{available:false,source:{url:r.url,checkedAt:at},guidance:r.guidance});
    const old=structuredClone(s);
    const next=new Date(Date.parse(at)+7*86400000).toISOString();
    let rejected=false;
    await refreshSweden([f],new Map([[s.id,old]]),async()=>html.replace("</main>","<p>New family rules</p></main>"),async(_,fn)=>{await assert.rejects(fn);rejected=true;},next,next.slice(0,10));
    assert.ok(rejected);
    assert.deepEqual(s.amenities.babysim,old.amenities.babysim);
  });
}
test("The Lamp published separate sportlov exception still excludes babies",()=>{
  const url="https://www.thelamphotel.se/happenings";
  const article=swedishAmenityArticle(fixtures("lamp-happenings"),url);
  assert.equal(article.digest,"978ca2172e278dcbda58a39faf881e8afe081befc476656d30190e1bf8e26053");
  assert.ok(article.text.includes("Vi öppnar upp vårt SPA för barn från 10 år!"));
});
