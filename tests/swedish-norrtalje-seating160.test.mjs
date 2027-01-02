import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {norrtaljeSeatingReviews160 as rows,verifyNorrtaljeSeating160 as verify,verifiedNorrtaljeSeatingBytes160 as bytes,readNorrtaljeSeating160 as read} from "../scripts/swedish-norrtalje-seating160.mjs";
const html=(title,body,h1,canonical="")=>'<html><head><title>'+title+'</title>'+(canonical?'<link rel="canonical" href="'+canonical+'">':"")+'</head><body><main><h1>'+h1+'</h1>'+body+'</main></body></html>';
const [h,r]=rows;
const hallPhoto="/contentassets/d3a3245b1b8a42438d49f820c15db7a9/221017hallstavik6.jpg?format=jpeg&bgcolor=white&quality=75";
const rimboPhoto="/contentassets/15328412b1894d33969207763855f5f5/221017rimbo5.jpg";
const nav='<nav class="navigationblockWrapper"><div class="blockImageContainer"><img class="blockImage show-desktop-navigationBlock" src="'+hallPhoto+'"></div><a href="'+h.url+'">Fakta om Hallstavik badhus</a></nav>';
const hOwn=html("Fakta om Hallstavik badhus - Kultur & fritid | Norrtälje kommun",'<p>'+h.proof+'</p>'+nav+nav,"Fakta om Hallstavik badhus");
const hOther=html("Hallstaviks badhus, Norrtälje | Trästad Sverige","25-metersbassäng, bubbelzon och barnpool.","Hallstaviks badhus, Norrtälje","https://www.trastad.se/projekt/hallstaviks-badhus-norrtalje/");
const rOwn=html("Rimbo badhus - Kultur & fritid | Norrtälje kommun",'<p>Rimbo badhus är ett bad för alla åldrar.</p><a class="linkBox" href="'+r.url+'priser-rimbo-badhus/"><img src="'+rimboPhoto+'" alt="Rimbo BadhusFoto: Per Groth"></a>',"Välkommen till Rimbo badhus");
const rOther=html("Rimbo badhus | Visit Roslagen","Rimbo badhus Aktivitet i Rimbo.","Rimbo badhus");
const rFacts=html("Fakta om Rimbo badhus - Kultur & fritid | Norrtälje kommun",r.proof,"Fakta om Rimbo badhus");
test("Hallstavik only accepts two distinct exact current venue navigation image wrappers",()=>{
 assert.ok(verify(h.url,hOwn,hOther).includes(h.proof));
 for(const bad of [hOwn.replace(nav+nav,nav),hOwn.replace(nav+nav,nav+nav+nav),hOwn.replace('src="'+hallPhoto,'"src="'+hallPhoto+"extra"),hOwn.replace('src="'+hallPhoto,'hidden src="'+hallPhoto),hOwn.replace(h.url,"https://wrong.test"),hOwn.replace(h.proof,"Wrong facility"),hOwn.replace("<head>","<head><base href='https://wrong.test/'>")])assert.throws(()=>verify(h.url,bad,hOther));
 assert.throws(()=>verify(h.url,hOwn,hOther.replace("25-metersbassäng","Other bath")));
});
test("Rimbo binds photographer-labelled café photo to exact current named municipal link and facts",()=>{
 assert.ok(verify(r.url,rOwn,rOther,rFacts).includes(r.proof));
 for(const bad of [rOwn.replace(rimboPhoto,rimboPhoto+"other"),rOwn.replace("Per Groth","Unrelated"),rOwn.replace("priser-rimbo-badhus/","other/"),rOwn.replace("<img ","<img hidden "),rOwn.replace("Rimbo badhus är ett bad för alla åldrar.","Wrong venue")])assert.throws(()=>verify(r.url,bad,rOther,rFacts));
 assert.throws(()=>verify(r.url,rOwn,rOther,rFacts.replace(r.proof,"Unrelated café")));
 assert.throws(()=>verify(r.url,rOwn,rOther.replace("Aktivitet i Rimbo","Unrelated"),rFacts));
});
test("Bad image bytes and failed image fetch cannot verify or refresh",async()=>{
 assert.throws(()=>bytes(h.url,new Uint8Array([255,216,255])));
 assert.throws(()=>bytes(r.url,new Uint8Array([255,216,255])));
 await assert.rejects(read(h.url,async u=>u===h.url?hOwn:hOther,async()=>new Response(new Uint8Array([255,216,255]),{status:404})));
});
test("Both exact review destinations retain known false, unowned siblings, and expire",async()=>{
 const collector=reviewedFilterArticles(rows,x=>x,"swedishAmenities");
 for(const review of rows){
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
 const s={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:review.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 const stamp="2027-01-02T14:00:00Z";
 await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,stamp,"2027-01-02");
 assert.equal(s.amenities.relaxArea?.available,true);delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 const old={available:false,source:{url:"https://example.test/other",checkedAt:stamp}};
 s.amenities.relaxArea=old;await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,stamp,"2027-01-02");assert.deepEqual(s.amenities.relaxArea,old);
 delete s.amenities.relaxArea;await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,stamp,"2027-01-02");
 await collector.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-07-01T14:00:00Z","2027-07-01");assert.deepEqual(s.amenities.relaxArea,{available:null});
 }
});
