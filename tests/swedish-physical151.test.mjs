import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T12:30:00Z";
const exact=[["tibro-varmbadhus","divingTower"],["tibro-varmbadhus","gym"],["tibro-varmbadhus","cafe"],["tibro-varmbadhus","sauna"],["stromstads-rehabbassang","divingTower"],["stromstads-rehabbassang","gym"],["stromstads-rehabbassang","cafe"],["backefors-varmvattenbassang","divingTower"],["backefors-varmvattenbassang","gym"],["monas-gashaga-lidingo","divingTower"],["monas-gashaga-lidingo","hotTub"],["monas-gashaga-lidingo","gym"],["monas-gashaga-lidingo","cafe"],["piggelins-ronnen","divingTower"],["piggelins-ronnen","hotTub"],["piggelins-ronnen","gym"],["piggelins-ronnen","cafe"],["bassangen-pa-hedens-by","hotTub"],["bassangen-pa-hedens-by","gym"],["bassangen-pa-hedens-by","divingTower"],["bassangen-pa-hedens-by","cafe"],["medley-solskiftesbadet","divingTower"],["medley-solskiftesbadet","gym"],["medley-solskiftesbadet","cafe"],["streteredsbadet","divingTower"],["streteredsbadet","gym"],["streteredsbadet","cafe"],["valhallabadet-varmbadet","divingTower"],["valhallabadet-varmbadet","hotTub"],["valhallabadet-varmbadet","relaxArea"],["badkompaniet-arsta","divingTower"],["badkompaniet-arsta","hotTub"],["badkompaniet-arsta","gym"],["badkompaniet-arsta","cafe"],["vattenkompaniet-goteborg","divingTower"],["vattenkompaniet-goteborg","hotTub"],["badcenter-norrkoping","divingTower"],["badcenter-norrkoping","hotTub"],["styrso-simhall","hotTub"],["styrso-simhall","gym"],["styrso-simhall","divingTower"],["styrso-simhall","cafe"],["styrso-simhall","relaxArea"],["skepplanda-simhall","divingTower"],["skepplanda-simhall","gym"],["skepplanda-simhall","relaxArea"],["boras-simarena","divingTower"],["boras-simarena","gym"],["boras-simarena","relaxArea"],["sandaredsbadet","gym"],["sandaredsbadet","relaxArea"]];
for(const [id,key] of exact)test(id+" exact named aquatic section "+key,async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key===key);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{[key==="cafe"?"gym":"cafe"]:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng",length:25}],visit:{notes:["Kontrollera aktuellt utbud."],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),skip=async()=>undefined;
 await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");
 assert.equal(s.amenities[key].available,r.available);assert.equal(s.amenities[key].validTo,r.validTo);
 delete s.amenities[key];assert.deepEqual(f,before);
 for(const [prop,value] of [["id","sibling"],["address","other"],["environment",environment==="outdoor"?"indoor":"outdoor"],["website","https://example.test/other"]]){
  const altered={...structuredClone(s),[prop]:value},other={...f,sections:[altered]};
  await a.refreshSweden([other],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(altered.amenities[key],undefined);
 }
 await a.refreshSweden([f],new Map(),assert.fail,skip,"2027-07-01T04:30:00Z","2027-07-01");assert.deepEqual(f,before);
 const independent={available:!r.available,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});

test("Dorotea municipal pool duplicate title permits only the exact pool article",()=>{
 const url="https://www.dorotea.se/uppleva-och-gora/aktiviteter-anlaggningar-och-oppettider/simhall/";
 const proof="I Medborgarhuset har vi en fräsch och fin simhall med 25-metersbassäng och svikt.";
 const page=`<!DOCTYPE html><html><head><title>Simhall | Dorotea Kommun</title><title>Simhall</title><link rel="canonical" href="${url}"></head><body><main><h1>Simhall</h1><p>${proof}</p></main></body></html>`;
 assert.ok(swedishAmenityArticle(page,url).text.includes(proof));
 for(const html of [page.replace("<title>Simhall</title>","<title>Gym</title>"),page.replace("<h1>Simhall</h1>","<h1>Gym</h1>"),page.replace(url,"https://www.dorotea.se/")])assert.throws(()=>swedishAmenityArticle(html,url),/Unverified municipal/);
});
