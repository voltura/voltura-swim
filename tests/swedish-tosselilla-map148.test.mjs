import test from "node:test";
import assert from "node:assert/strict";
import {tosselillaMapArticle as url,tosselillaMapPhoto as photo,tosselillaMapIndependent as independent,tosselillaMapGym as gym,tosselillaMapReviews as reviews,verifyTosselillaMapPages,readTosselillaMap,refreshSwedishPhotoAmenities} from "../scripts/swedish-amenity-photo.mjs";
const html=(title,body)=>'<html><head><title>'+title+'</title></head><body><main>'+body+'</main></body></html>';
const own=html("Inför besöket - Tosselilla",'<h1>Inför besöket</h1><p>'+reviews[0].proof+'</p><a href="'+photo+'">Se hela kartan</a>');
const region=html("Familjens äventyr",'<h1>Familjens äventyr</h1><h2>Tosselilla Sommarland</h2><p>vattenrutschkanor och nio pooler.</p>');
const municipality=html("Kronoskogen",'<h1>Kronoskogen</h1><p>ligger intill Tosselilla sommarland och Motorbanan Svampabanan.</p><p>ett utegym med tio stationer.</p>');
const pages=new Map([[url,own],[independent,region],[gym,municipality]]),get=async u=>pages.get(u);
const now="2027-01-02T12:30:00Z",id="tosselilla-vattenlandet";
test("Tosselilla map requires unique visible exact official binding and independent scope",async()=>{
 assert.match(verifyTosselillaMapPages(own,region,municipality),/Tosselillakartan/u);
 for(const changed of [own.replace("<a","<a hidden"),own.replace(photo,"https://tosselilla.se/other.jpg"),own.replace("Se hela kartan","Other proof")])assert.throws(()=>verifyTosselillaMapPages(changed,region,municipality));
 assert.throws(()=>verifyTosselillaMapPages(own,region.replace("nio pooler","tio pooler"),municipality));
 assert.throws(()=>verifyTosselillaMapPages(own,region,municipality.replace("tio stationer","nio stationer")));
 const synthetic=new Response(new Uint8Array(1490347),{status:200,headers:{"content-type":"image/jpeg","content-length":"1490347"}});
 Object.defineProperty(synthetic,"url",{value:photo});
 await assert.rejects(readTosselillaMap(url,get,async u=>{assert.equal(String(u),photo);return synthetic}),/changed/u);
});
test("Tosselilla three physical facts are scoped, preserve independent evidence and expire",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=reviews[0].destination;
 const s={id,name:sName,address,environment,reservationOnly,website:reviews[0].website,amenities:{cafe:{available:true}},pools:[],visit:{notes:[],links:[]},sources:{}};
 const f={id,name,operator,municipalityCode,sections:[s]},before=structuredClone(f),safe=async(_,fn)=>fn();
 await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,safe,now,"2027-01-02");
 for(const review of reviews){assert.equal(s.amenities[review.key].available,review.available);assert.equal(s.amenities[review.key].validTo,"2027-05-31");delete s.amenities[review.key];}
 assert.deepEqual(f,before);
 await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 for(const review of reviews)s.amenities[review.key]={available:!review.available,source:{url:"https://example.test/other",checkedAt:now}};
 const opposite=structuredClone(f);
 await refreshSwedishPhotoAmenities([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(f,opposite);
});
