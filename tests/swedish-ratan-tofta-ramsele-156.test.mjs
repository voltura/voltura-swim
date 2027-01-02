import test from "node:test";
import assert from "node:assert/strict";
import { swedishAmenityPages } from "../scripts/swedish-amenity-article.mjs";
import { swedishAmenityReviews } from "../scripts/swedish-amenity-reviews.mjs";
import {outdoorStandingRules153,outdoorStandingReceipts153,parseOutdoorStandingArticle153} from "../scripts/swedish-outdoor-standing-admission-153.mjs";
const r=swedishAmenityReviews.find(x=>x.sectionId==="ramsele-tempererade-bad"&&x.key==="sauna");
test("Ramsele sauna is scoped to the campground and is not included in pool entrance",()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]};
 assert.ok(r.guidance.includes("längre ner mot Faxälven"));
 assert.ok(r.guidance.includes("inte bekräftat i poolentrén"));
 assert.ok(swedishAmenityPages(f,s,"2027-01-02").some(p=>p.url===r.url&&p.keys.includes("sauna")));
 assert.ok(!swedishAmenityPages(f,{...s,id:"ramsele-badhus",environment:"indoor"},"2027-01-02").some(p=>p.url===r.url&&p.keys.includes("sauna")));
 assert.ok(!swedishAmenityPages(f,s,"2027-06-01").some(p=>p.url===r.url&&p.keys.includes("sauna")));
});
test("Rätan and Tofta included pool entry is not advertised as public free entry",()=>{
 const get=id=>{const rule=outdoorStandingRules153[id],r=outdoorStandingReceipts153[id];return parseOutdoorStandingArticle153({canonical:rule.url,title:r.title,digest:r.digest,text:r.proofs.join(" ")},rule,"2027-01-02")};
 const a=get("ratansbadet"), b=get("toftagarden-pool");
 assert.deepEqual(a.prices,["Fri entré till Rätansbadet för camping- och stuggäster"]);
 assert.ok(a.terms[2].includes("2023"));
 assert.deepEqual(b.prices,["Fri tillgång till poolen för boende på Hotell Toftagården"]);
 assert.ok(b.terms[1].includes("entréavgift för andra gäster"));assert.ok(b.terms[2].includes("privata bostadsrättslägenheter"));
});
