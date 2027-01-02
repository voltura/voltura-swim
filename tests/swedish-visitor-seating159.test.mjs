import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const expected=["aquasund-malmo","victoriabadet","stadsparksbadet","haganasbadet","hogevall","ulricehamns-simhall","uppsala-simarena","ystad-arena-bad","medley-solskiftesbadet","medley-pingvinen","ekero-badhus","medley-taby-simhall","eriksdalsbadet","oasen-sim-och-ishall","arena-skovde-motionssim","tranas-simhall","tranemo-simhall","iggesunds-badhus","alnobadet"];
for(const id of expected)test("Scoped ordinary seating at "+id,async()=>{
 const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key==="relaxArea");assert.ok(r);assert.equal(r.available,true);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities");
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T14:00:00Z","2027-01-02");assert.equal(s.amenities.relaxArea?.available,true);delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 const old={available:false,source:{url:"https://example.test/other",checkedAt:"2027-01-02T14:00:00Z"}};s.amenities.relaxArea=old;await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-01-02T14:00:00Z","2027-01-02");assert.deepEqual(s.amenities.relaxArea,old);
 assert.match(r.guidance,id==="aquasund-malmo"?/kursbesök/:/inte en separat spaavdelning/);
});


test("Tranås only normalizes exact identical canonical tags",()=>{
 const u="https://tranas.se/uppleva-och-gora/idrott-och-anlaggningar/simhallen/information-om-tranas-simhall/";
 const title="Information om Tranås simhall | tranas.se", heading="Information om Tranås simhall";
 const doc=(second=u,name=title,h=heading)=>'<html><head><title>'+name+'</title><link rel="canonical" href="'+u+'"><link rel="canonical" href="'+second+'"></head><body><main><h1>'+h+'</h1><p>Ni är varmt välkomna att sitta vid caféborden om ni vill fika eller äta.</p></main></body></html>';
 assert.ok(swedishAmenityArticle(doc(),u).text.includes("sitta vid caféborden"));
 assert.throws(()=>swedishAmenityArticle(doc("https://tranas.se/other/"),u));
 assert.throws(()=>swedishAmenityArticle(doc(u,"Wrong facility"),u));
 assert.throws(()=>swedishAmenityArticle(doc(u,title,"Wrong facility"),u));
 assert.throws(()=>swedishAmenityArticle(doc().replace("<head>","<head><base href='"+u+"'>"),u));
 assert.throws(()=>swedishAmenityArticle(doc().replace("<head>","<head><meta http-equiv='refresh' content='0'>"),u));
});
