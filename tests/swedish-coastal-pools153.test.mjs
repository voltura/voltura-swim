import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {arildPoolReviews153,arildPoolArticle153,arildPoolIndependent153,arildPoolPhoto153,readArildPhoto153,verifyArildPhotoPages153,verifiedArildPhotoBytes153} from "../scripts/swedish-amenity-photo.mjs";
const now="2027-01-02T12:30:00Z";
const cases=["astols-barnbad","sikfors-utomhuspool","camp-ripan-aurora-spa"];
test("Arild image header and independent swimming school proof fail closed",async()=>{
 const goodShape=`<html><head><title>Bassängen – arild.se</title><link rel="canonical" href="${arildPoolArticle153}"><meta name="twitter:image" content="${arildPoolPhoto153}"><style id="bricks-dynamic-data-inline-css">#brxe-qxzzgg{background-image:url("${arildPoolPhoto153}")}</style></head><body><main><div id="brxe-qxzzgg"></div><p>Dagsbiljett kan också lösas i hamnkiosken. Badstigen till Klötet.</p></main></body></html>`;
 const independent=`<html><head><title>Helsingborgs Simsällskap — Sommarsimskola</title><link rel="canonical" href="${arildPoolIndependent153}"></head><body><main><p>Simskolan i Arild bedrivs i samarbete med Arilds byalag, i utomhusbassängen som ligger vid Klötet mellan Lockens grund och kommunala badplatsen "Badhuset". Bassängen är endast uppvärmd av solens strålar</p></main></body></html>`;
 assert.throws(()=>verifyArildPhotoPages153(goodShape,independent),/identity changed/); // synthetic source cannot satisfy exact digest
 assert.throws(()=>verifyArildPhotoPages153(goodShape.replace('<div id=','<div hidden id='),independent),/binding/);
 assert.throws(()=>verifyArildPhotoPages153(goodShape.replace(arildPoolPhoto153,"https://wrong.test/photo.jpg"),independent),/binding/);
 assert.throws(()=>verifiedArildPhotoBytes153(new Uint8Array(182977)),/photograph changed/);
 await assert.rejects(readArildPhoto153(arildPoolIndependent153,assert.fail),/Wrong Arild/);
});
for(const r of [...arildPoolReviews153,...swedishAmenityReviews.filter(x=>cases.includes(x.sectionId)&&x.available===false&&["divingTower","sauna","gym"].includes(x.key)).filter((x,i,arr)=>arr.findIndex(y=>y.sectionId===x.sectionId&&y.key===x.key)===i)])test(r.sectionId+" "+r.key+" exact named area",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{accessible:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng"}],visit:{notes:[],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async()=>undefined;
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.equal(s.amenities[r.key].available,false);
 delete s.amenities[r.key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const conflicting={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[r.key]=conflicting;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[r.key],conflicting);
 const wrong=structuredClone(before);wrong.sections[0].address="Annan anläggning";
 await a.refreshSweden([wrong],new Map(),assert.fail,safe,now,"2027-01-02");assert.ok(!(r.key in wrong.sections[0].amenities));
});
