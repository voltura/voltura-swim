import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
test("Selma's current named coached runs end the stale classes question without claiming spa admission or renovation operation",async()=>{
 const r=swedishAmenityReviews.find(x=>x.sectionId==="selma-city-spa-stockholm"&&x.key==="classes");
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:true},classes:{available:null}},hours:[],pools:[{name:"Takpool"}],closure:{from:"2027-02-01",to:"2027-05-15",text:"Renovering",url:"https://stockholm.selmacityspa.se/faq-stangning"},visit:{notes:[],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-01-02T06:00:00Z","2027-01-02");
 assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.validTo,"2027-01-31");assert.match(r.guidance,/lobby.*utomhus/);assert.match(r.guidance,/inte vattengympa eller bekräftad spaentré/);
 s.amenities.classes=prior.sections[0].amenities.classes;assert.deepEqual(f,prior);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-02-01T06:00:00Z","2027-02-01");assert.deepEqual(f,prior);
 const independent={available:false,source:{url:"https://example.test/independent",checkedAt:"2027-01-02T06:00:00Z"}};
 s.amenities.classes=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-01-02T06:00:00Z","2027-01-02");assert.deepEqual(s.amenities.classes,independent);
});
