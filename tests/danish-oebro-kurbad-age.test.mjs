import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const rule=swimOrganiserReviews.find(r=>r.sectionId==="dk-oebro-hallen-kurbad"&&r.key==="babysim");
const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector([rule]);
const noFetch=()=>assert.fail("Reviewed seeding must not download");
const candidate=()=>{const c=structuredClone(seed),f=c.facilities.find(f=>f.id===rule.facilityId);for(const s of f.sections)s.amenities.babysim={available:null};return c;};
const run=(candidate,checkedAt)=>refresh({candidate,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});
test("Øbro minimum age applies only to the separate kurbad, until reviewed expiry",async()=>{
 const c=candidate(),f=c.facilities.find(f=>f.id===rule.facilityId),[hall,spa]=f.sections;
 const previous=structuredClone(hall);
 assert.equal(await run(c,"2027-01-01T11:40:00Z"),false);
 assert.equal(await run(c,"2027-01-01T12:18:00Z"),true);
 assert.deepEqual(spa.amenities.babysim,{available:false,source:{url:rule.url,checkedAt:rule.checkedAt},validTo:rule.validTo,guidance:rule.guidance});
 assert.deepEqual(hall,previous);
 assert.ok(isCatalogue(c));
 await run(c,"2027-07-01T12:18:00Z");
 assert.deepEqual(spa.amenities.babysim,{available:null});
 assert.deepEqual(hall,previous);
});
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";

test("Kurbad-specific map confirms only labelled adaptations, not the ordinary hall or water access",()=>{
 const c=candidate(),f=c.facilities.find(f=>f.id===rule.facilityId),[hall,spa]=f.sections;
 const entry={facility:seed.facilities.find(f=>f.id===rule.facilityId),section:seed.facilities.find(f=>f.id===rule.facilityId).sections[1]};
 const map=danishVisitorReviews.find(r=>r.sectionId===rule.sectionId&&r.pdfPage===1);
 applyNordicVisitorReview("dk",f,spa,entry,"2027-01-01T11:50:00Z");
 const old=structuredClone(spa),oldHall=structuredClone(hall);
 spa.amenities.accessible={available:null};
 assert.equal(applyNordicVisitorReview("dk",f,spa,entry,"2027-01-01T12:18:00Z"),true);
 assert.deepEqual(spa.amenities.accessible,{available:true,source:{url:map.url,checkedAt:map.checkedAt},guidance:map.amenityGuidance.accessible});
 assert.deepEqual(spa.pools,old.pools);
 assert.deepEqual(spa.hours,old.hours);
 assert.deepEqual(hall,oldHall);
 assert.ok(isCatalogue(c));
});
import {oebroKurbadMap,oebroKurbadPage,requireOebroKurbadMapLink,readOebroKurbadMap}from "../scripts/danish-oebro-kurbad-map.mjs";
test("Kurbad PDF must still be linked from the exact current public spa",async()=>{
 const path=new URL(oebroKurbadMap).pathname;
 const html='<html><head><title>Kurbad | SvømKBH</title><link rel="canonical" href="'+oebroKurbadPage+'"></head><body><article><div class="paragraph--type--download-files"><div class="file--application-pdf"><a type="application/pdf" href="'+path+'">Kort over Kurbadets faciliteter-v2.pdf</a></div></div></article></body></html>';
 assert.doesNotThrow(()=>requireOebroKurbadMapLink(html));
 for(const changed of [html.replace("Kurbad | SvømKBH","Other spa"),html.replace(path,"/new.pdf"),html.replace('<a type','<a hidden type'),html.replace(oebroKurbadPage,"https://example.com/")])assert.throws(()=>requireOebroKurbadMapLink(changed));
 await assert.rejects(readOebroKurbadMap(oebroKurbadPage,()=>assert.fail("Wrong source must not fetch")));
});
test("Flintholm shared changing-room adaptation is only a Kurbad visitor warning",()=>{
 const original=seed.facilities.find(f=>f.id==="dk-flintholm-svoemmehal"),f=structuredClone(original);
 const s=f.sections.find(s=>s.id.endsWith("-kurbad")),entry={facility:original,section:original.sections.find(t=>t.id===s.id)};
 const note=danishVisitorReviews.find(r=>r.sectionId===s.id&&r.supplementalVisit?.note?.includes("fælles omklædningsrum"));
 applyNordicVisitorReview("dk",f,s,entry,"2027-01-01T11:50:00Z");
 const prior=structuredClone(s);
 assert.equal(applyNordicVisitorReview("dk",f,s,entry,"2027-01-01T12:18:00Z"),true);
 assert.deepEqual(s.amenities.accessible,prior.amenities.accessible);
 assert.deepEqual(s.visit.notes,[...prior.visit.notes,note.supplementalVisit.note]);
 assert.deepEqual(s.hours,prior.hours);
 assert.deepEqual(s.sources.visit,prior.sources.visit);
});
