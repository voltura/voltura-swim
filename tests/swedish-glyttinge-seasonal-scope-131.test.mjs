import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const id="glyttingebadet",rows=swedishAmenityReviews.filter(r=>r.sectionId===id&&r.checkedAt.startsWith("2027-01-02T01:15")),now="2027-01-02T04:00:00Z";
test("last documented Glyttingebadet kiosk and ordinary water inventory do not reopen the facility",async()=>{
 assert.equal(rows.length,2);
 const r=rows[0],[name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{},hours:[],pools:[{name:"25-metersbassäng",kind:"lap",length:25},{name:"Mellanbassäng",kind:"leisure",length:12.5},{name:"Barnbassäng",kind:"leisure"}],closure:{from:"2027-01-02",to:"2027-01-09",text:"Stängt för säsongen",url:r.website},visit:{notes:["Öppettider ännu inte bekräftade"],links:[]},sources:{}},f={id,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const reviewed=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await reviewed.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.hotTub.available,false);
 for(const a of Object.values(s.amenities)){assert.equal(a.validTo,"2027-05-31");assert.match(a.guidance,/2027/);}
 delete s.amenities.cafe;delete s.amenities.hotTub;assert.deepEqual(f,before);
 await reviewed.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:00:00Z","2027-06-01");assert.deepEqual(f,before);
 const other={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.hotTub=other;await reviewed.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities.hotTub,other);
});
