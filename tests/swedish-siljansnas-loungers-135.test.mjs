import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {siljansnasRelaxReview as r,verifySiljansnasRelaxPages,readSiljansnasRelax,siljansnasRelaxArticle} from "../scripts/swedish-amenity-photo.mjs";
const alt="Utomhuspool framför en vit byggnad med terrass, glasräcke och flera vita parasoller under blå himmel..",src="//images.citybreak.com/image.aspx?ImageId=14576155&fitaspect=1&width=750&height=460";
const regional=(attr="")=>`<html><head><title>Siljansnäs Hotell | Visit Dalarna</title></head><body><main><h1>Siljansnäs Hotell</h1><p>${r.proof}</p><img src="${src.replaceAll("&","&amp;")}" alt="${alt}" ${attr}></main></body></html>`;
const owner='<html><head><title>Om oss</title></head><body><main><h1>Siljansnäs Hotell</h1><p>Buffils Annas väg 18. Poolen är nu stängd för säsongen.</p></main></body></html>';
test("Siljansnas image binding and exact seasonal pool identity",async()=>{
 assert.match(verifySiljansnasRelaxPages(regional(),owner),/Sommartid finns en utomhuspool/);
 assert.throws(()=>verifySiljansnasRelaxPages(regional("hidden"),owner),/photo attribution changed/);
 assert.throws(()=>verifySiljansnasRelaxPages(regional(),owner.replace("Buffils Annas väg 18","Somewhere else")),/identity/);
 await assert.rejects(readSiljansnasRelax(siljansnasRelaxArticle,async u=>u===siljansnasRelaxArticle?regional():owner,async()=>new Response(new Uint8Array(4),{headers:{"content-type":"image/jpeg","content-length":"4"}})),/photograph unavailable or changed/);
});
test("Siljansnas current photo review only adds scoped poolside lounging",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:true}},hours:[],pools:[{name:"Utomhuspool"}],visit:{notes:["Stängt för säsongen."],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],x=>x,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T06:00:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-05-31");
 delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T06:00:00Z","2027-06-01");assert.deepEqual(f,prior);
 const independent={available:false,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.relaxArea=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities.relaxArea,independent);
});