import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T13:00:00Z";
const exact=[["vana-spa-borlange","divingTower"],["vana-spa-eskilstuna","divingTower"],["vana-spa-eskilstuna","hotTub"],["vana-spa-karlstad","divingTower"],["vana-spa-kiruna","divingTower"],["hjortviken-pool-club","divingTower"],["hjortviken-pool-club","hotTub"],["hjortviken-pool-club-utomhus","divingTower"],["hjortviken-pool-club-utomhus","hotTub"],["akerblads-spa","divingTower"],["nynas-havsbad-spa","gym"],["nynas-havsbad-spa","divingTower"],["mora-hotell-spa","divingTower"],["sarohus-saro-kalla-spa","divingTower"],["lejondals-slott-spa","divingTower"],["elisefarm-spa","divingTower"],["stufvenas-gastgifveri-spa","divingTower"],["lannalodge-spa","divingTower"],["vana-spa-snackviken","divingTower"],["vana-spa-vasastan","divingTower"],["upper-house-spa","divingTower"],["mossbylund-spa","divingTower"],["hogbo-brukshotell-spa","divingTower"],["dalecarlia-spa","divingTower"],["hallstaberget-spa","divingTower"],["mossebergs-kurort-spa","divingTower"],["orbaden-spa","divingTower"],["johannesbergs-slott-spa","divingTower"],["hotel-1622-spa","divingTower"],["hassela-badpalatset","hotTub"],["hassela-badpalatset","divingTower"],["farna-herrgard-spa","divingTower"],["frost-spa-hundfjallet","divingTower"],["vadstena-klosterspa","divingTower"],["vadstena-klosterspa","hotTub"],["lognas-gard-spa","divingTower"],["sandhamn-seglarhotell-spa","divingTower"],["paloma-pool-club-spa","divingTower"],["sodra-berget-vida-spa","divingTower"],["the-lodge-honulele-spa","divingTower"],["idre-simhall","classes"],["idre-simhall","divingTower"],["idre-simhall","hotTub"]];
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
