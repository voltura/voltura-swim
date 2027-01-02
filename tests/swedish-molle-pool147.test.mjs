import test from "node:test";
import assert from "node:assert/strict";
import {molleRelaxArticle as url,molleRelaxIndependent as independent,molleRelaxPhoto as photo,molleRelaxReview as review,verifyMolleRelaxPages,readMolleRelax,refreshSwedishPhotoAmenities} from "../scripts/swedish-amenity-photo.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const html=(title,body)=>'<html><head><title>'+title+'</title></head><body><main>'+body+'</main></body></html>';
const own=html("First Camp Mölle – Höganäs - Aktiviteter",'<h1>First Camp Mölle</h1><p>'+review.proof+'</p><img src="'+photo.replace("https://firstcamp.se","")+'" alt="Barn som badar i poolen på Mölle - Haganäs camping">');
const owner=html("First Camp Mölle – Höganäs kommun",'<h1>First Camp Mölle</h1><p>Det finns pool, minigolf, lekplats</p><p>Kullabergsvägen 286, 263 77 Mölle.</p>');
const pages=new Map([[url,own],[independent,owner]]),get=async u=>pages.get(u);
const now="2027-01-02T12:00:00Z",id="first-camp-molle-utebad";
function venue(){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:review.website,amenities:{gym:{available:null},hotTub:{available:false}},pools:[],visit:{notes:[],links:[]},sources:{}};
 return [{id,name,operator,municipalityCode,sections:[s]},s];
}
test("Mölle photo requires exact visible binding and independent pool identity",async()=>{
 assert.match(verifyMolleRelaxPages(own,owner),/föräldrar kan sola/u);
 for(const changed of [own.replace("<img","<img hidden"),own.replace(photo.replace("https://firstcamp.se",""),"/other.jpg"),own.replace("Haganäs camping","Wrong site"),own.replace(review.proof,"Other proof")])assert.throws(()=>verifyMolleRelaxPages(changed,owner));
 assert.throws(()=>verifyMolleRelaxPages(own,owner.replace("286","287")));
 const synthetic=new Response(new Uint8Array(47126),{status:200,headers:{"content-type":"image/jpeg","content-length":"47126"}});
 Object.defineProperty(synthetic,"url",{value:photo});
 await assert.rejects(readMolleRelax(url,get,async u=>{assert.equal(String(u),photo);return synthetic}),/changed/u);
});
test("Mölle dedicated relaxation and separate sauna are scoped and expire",async()=>{
 const [f,s]=venue(),before=structuredClone(f),safe=async(_,fn)=>fn();
 await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-05-31");
 const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key==="sauna");
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities");
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.sauna.available,true);assert.match(s.amenities.sauna.guidance,/inte vid utebassängerna/);
 delete s.amenities.relaxArea;delete s.amenities.sauna;assert.deepEqual(f,before);
 await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 s.amenities.relaxArea={available:false,source:{url:"https://example.test/other",checkedAt:now}};
 s.amenities.sauna=structuredClone(s.amenities.relaxArea);
 const opposite=structuredClone(f);await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,safe,now,"2027-01-02");await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(f,opposite);
});