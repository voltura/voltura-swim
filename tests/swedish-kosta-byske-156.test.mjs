import test from "node:test";
import assert from "node:assert/strict";
import { swedishAmenityPages,refreshSwedishAmenities } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import { reviewSlot,weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import {outdoorStandingRules153,outdoorStandingReceipts153,parseOutdoorStandingArticle153} from "../scripts/swedish-outdoor-standing-admission-153.mjs";
const r=swedishAmenityReviews.find(x=>x.sectionId==="byske-utebad"&&x.key==="accessible");
test("Byske's exact outdoor pool accessibility never extrapolates beach or indoor pool ramps",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
 const date=r.checkedAt.slice(0,10);
 assert.ok(r.proof.includes("Byske Utebad Badrullstol finns att låna."));
 assert.ok(r.guidance.includes("bassänglyft är inte uttryckligen bekräftat"));
 assert.ok(swedishAmenityPages(f,s,date).some(x=>x.url===r.url&&x.keys.includes("accessible")));
 for(const other of [{...s,id:"byske-badhus"},{...s,address:"Annan adress"},{...s,environment:"indoor"}]){
  assert.ok(!swedishAmenityPages(f,other,date).some(x=>x.url===r.url&&x.keys.includes("accessible")));
 }
 assert.ok(!swedishAmenityPages(f,s,"2027-06-01").some(x=>x.url===r.url&&x.keys.includes("accessible")));
 let at=new Date(Date.parse(r.checkedAt)+1800000).toISOString();
 const slots=weeklyReviewSlots(swedishAmenityReviews.map(x=>x.url));
 while(reviewSlot(at)!==slots.get(r.url))at=new Date(Date.parse(at)+1800000).toISOString();
 const synthetic='<html><head><title>Tillgänglighet | Skellefteå campingar</title><link rel="canonical" href="'+r.url+'"></head><body><main><h1>Tillgänglighet</h1><h2>Strand</h2><p>Badrullstol finns att låna.</p></main></body></html>';
 let rejected=false;
 await refreshSwedishAmenities([f],new Map(),async u=>{if(u===r.url)return synthetic;throw Error("unrelated source");},async(_,fn)=>{try{return await fn()}catch{rejected=true;return undefined}},at,at.slice(0,10));
 assert.ok(rejected); assert.equal(s.amenities.accessible.source.checkedAt,r.checkedAt); assert.equal(s.amenities.accessible.source.url,r.url);
});
test("Kosta Lodge summer pool add-on never claims free or winter admission",()=>{
 const id="kosta-lodge-poolomrade",rule=outdoorStandingRules153[id],receipt=outdoorStandingReceipts153[id];
 const a={canonical:rule.url,title:receipt.title,digest:receipt.digest,text:receipt.proofs.join(" ")};
 const out=parseOutdoorStandingArticle153(a,rule,"2027-01-02");
 assert.ok(out.prices[0].includes("belopp ej publicerat"));
 assert.ok(out.terms[1].includes("inte fri poolentré vintertid"));
 assert.ok(out.terms[2].includes("inte separat Kosta Bad & Camping"));
 assert.throws(()=>parseOutdoorStandingArticle153({...a,text:a.text.replace("köpas till","ingår")},rule,"2027-01-02"),/Changed/);
});
