import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T12:30:00Z";
for(const id of ["larslunda-simhall","storsjobadet","elements-spa-stockholm","grand-hotel-nordic-spa","smadalaro-gard-spa","huddingehallen","midgardsbadet","midgardsbadet-outdoor","kust-hotell-spa","vana-spa-skelleftea","vana-spa-saltsjoqvarn","hagastrand-spa"])test(id+" exact named aquatic section fixed tower only",async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key==="divingTower");
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true},hotTub:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng",length:25}],visit:{notes:["Kontrollera aktuellt utbud."],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),skip=async()=>undefined;
 await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");
 assert.equal(s.amenities.divingTower.available,r.available);
 assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
 delete s.amenities.divingTower;assert.deepEqual(f,before);
 for(const [key,value] of [["id","sibling"],["address","other"],["environment",environment==="outdoor"?"indoor":"outdoor"],["website","https://example.test/other"]]){
  const altered={...structuredClone(s),[key]:value},other={...f,sections:[altered]};
  await a.refreshSweden([other],new Map(),assert.fail,skip,now,"2027-01-02");
  assert.equal(altered.amenities.divingTower,undefined);
 }
 await a.refreshSweden([f],new Map(),assert.fail,skip,"2027-07-01T04:30:00Z","2027-07-01");assert.deepEqual(f,before);
 const independent={available:!r.available,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.divingTower=independent;await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.deepEqual(s.amenities.divingTower,independent);
});
