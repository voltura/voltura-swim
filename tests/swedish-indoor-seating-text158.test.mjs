import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const rows=swedishAmenityReviews.filter(x=>["gottsundabadet","rimnersbadet"].includes(x.sectionId)&&x.key==="relaxArea");
test("Gottsundabadet duplicate title is allowed only at the exact kiosk canonical and headings",()=>{
 const r=rows.find(x=>x.sectionId==="gottsundabadet"),title="Vår kiosk i simhallen med barnens favoriter | Gottsundabadet";
 const owner='<html><head><title>'+title+'</title><title>'+title+'</title><link rel="canonical" href="'+r.url+'"></head><body><main><h1>Bad</h1><article><h1>Simhallens kiosk</h1><p>'+r.proof+'</p></article><aside><h1>Instagram</h1></aside></main></body></html>';
 assert.ok(swedishAmenityArticle(owner,r.url).text.includes(r.proof));
 for(const bad of [owner.replace('<title>'+title+'</title>',''),owner.replace('<title>'+title+'</title>','<title>Unrelated</title>'),owner.replace("Simhallens kiosk","Another location"),owner.replace(r.url,"https://invalid.test/"),owner.replace("<head>","<head><base href='https://invalid.test/'>")])assert.throws(()=>swedishAmenityArticle(bad,r.url));
});
test("Explicit Gottsunda kiosk seating and Rimners spectator seating are confined to exact sections",async()=>{
 assert.equal(rows.length,2);
 for(const r of rows){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities");
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T14:00:00Z","2027-01-02");assert.equal(s.amenities.relaxArea?.available,true);delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 const old={available:false,source:{url:"https://example.test/other",checkedAt:"2027-01-02T14:00:00Z"}};s.amenities.relaxArea=old;await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T14:00:00Z","2027-01-02");assert.deepEqual(s.amenities.relaxArea,old);
 }
});
