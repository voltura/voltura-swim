import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const id="stromstads-kallbadhus",key="gym",now="2027-01-02T12:00:00Z";
const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key===key);
const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
const make=v=>({id,name,operator,municipalityCode,sections:[{id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:structuredClone(v),sauna:{available:true}},pools:[],visit:{notes:[],links:[]},sources:{}}]});
test("Strömstad outdoor exercise corrects only the exact archived contrary observation",async()=>{
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 const f=make(r.reviewedPredecessor),s=f.sections[0],prior=structuredClone(s),before=structuredClone(f);
 await a.refreshSweden([f],new Map([[id,prior]]),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.gym.available,true);assert.match(s.amenities.gym.guidance,/utomhusträning/);
 assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.deepEqual(prior,before.sections[0]);
 s.amenities.gym=structuredClone(r.reviewedPredecessor);assert.deepEqual(f,before);
 const newer={...r.reviewedPredecessor,source:{...r.reviewedPredecessor.source,checkedAt:"2027-01-02T07:51:00Z"}};
 for(const value of [newer,{available:false,source:{url:"https://example.test/other",checkedAt:now}}]){
  const other=make(value),original=structuredClone(other);
  await a.refreshSweden([other],new Map([[id,other.sections[0]]]),assert.fail,safe,now,"2027-01-02");
  assert.deepEqual(other,original);
  const blank=make({available:null});
  await a.refreshSweden([blank],new Map([[id,other.sections[0]]]),assert.fail,safe,now,"2027-01-02");
  assert.equal(blank.sections[0].amenities.gym.available,null);
 }
 const blank=make({available:null});await a.refreshSweden([blank],new Map([[id,prior]]),assert.fail,safe,now,"2027-01-02");assert.equal(blank.sections[0].amenities.gym.available,true);
 const wrong=make(r.reviewedPredecessor);wrong.sections[0].address="Wrong site";
 await a.refreshSweden([wrong],new Map([[id,prior]]),assert.fail,safe,now,"2027-01-02");assert.equal(wrong.sections[0].amenities.gym.available,false);
});