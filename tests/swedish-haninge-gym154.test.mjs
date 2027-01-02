import test from "node:test";import assert from "node:assert/strict";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const r=swedishAmenityReviews.find(x=>x.sectionId==="hoglundabadet"&&x.key==="gym");
const head='<title>Utegym i Haninge - Haninge kommun</title><link rel="canonical" href="'+r.url+'">';
const panel='<div class="faq-block"><button class="faq-block__heading" aria-expanded="false"><h2>Jordbro utegym</h2></button><div class="hide faq-block__body" aria-hidden="true"><p>'+r.proof+'</p><p hidden>hidden content</p></div></div>';
const page=body=>head+'<main><h1>Utegym i Haninge</h1><h1>Utegym i Haninge</h1>'+body+'</main>';
test("only exact public adjacent accordion exposes the Jordbro gym visitor entry",()=>{
 const a=swedishAmenityArticle(page(panel),r.url);assert.ok(a.text.includes(r.proof));assert.ok(!a.text.includes("hidden content"));
 for(const bad of [page(panel.replace("Jordbro utegym","Another gym")),page(panel+panel),page(panel.replace('aria-expanded="false"','aria-expanded="true"')),page(panel.replace('class="faq-block"','class="faq-block" hidden')),page(panel.replace("aria-hidden","data-aria-hidden"))])assert.throws(()=>swedishAmenityArticle(bad,r.url));
});
test("only exact named bath receives separate adjacent outdoor gym guidance",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities");await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T11:11:00Z","2027-01-02");
 assert.equal(s.amenities.gym.available,true);assert.match(s.amenities.gym.guidance,/90 meter.*separat/u);delete s.amenities.gym;assert.deepEqual(f,before);
 s.address="another park";await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T11:11:00Z","2027-01-02");assert.equal(s.amenities.gym,undefined);
});
