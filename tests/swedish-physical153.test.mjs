import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T13:00:00Z";
const exact=[["bolidens-badhus","hotTub"],["bolidens-badhus","divingTower"],["bolidens-badhus","relaxArea"],["burea-badhus","divingTower"],["burea-badhus","relaxArea"],["burtrask-badhus","relaxArea"],["byske-badhus","relaxArea"],["jorns-badhus","hotTub"],["jorns-badhus","divingTower"],["lovangers-badhus","relaxArea"],["sense-spa-lulea","cafe"],["carlia-spa-club-lagoon","cafe"],["carlia-spa-club-lagoon","divingTower"],["scandic-sodra-kajen-wellness","cafe"],["scandic-sodra-kajen-wellness","divingTower"],["santai-spa-skogshojd","divingTower"],["bohusgarden-spa","divingTower"],["clarion-grand-ostersund-relax","divingTower"],["hakkas-simhall","hotTub"],["hakkas-simhall","relaxArea"],["bollstahallen-simhall","relaxArea"],["hogberga-gard-havsspa","cafe"],["hogberga-gard-havsspa","divingTower"],["villa-lovik-spa","hotTub"],["villa-lovik-spa","divingTower"],["selma-city-spa-stockholm","divingTower"],["the-nest-downtown-camper","cafe"],["halledals-sport-och-simhall","hotTub"],["halledals-sport-och-simhall","divingTower"],["halledals-sport-och-simhall","relaxArea"],["smygehus-havsbad-spa","cafe"],["smygehus-havsbad-spa","divingTower"],["dufweholms-herrgard-rosenbadet","cafe"],["dufweholms-herrgard-rosenbadet","divingTower"],["the-winery-hotel-rooftop-pool","cafe"],["hotell-havsbaden-grisslehamn","cafe"],["riksgransen-spa","cafe"],["riksgransen-spa","divingTower"],["hotel-strana-ocean-spa","cafe"],["hotel-strana-ocean-spa","divingTower"],["kusthotellet-styrso-havskuren","gym"],["kusthotellet-styrso-havskuren","divingTower"],["kusthotellet-styrso-havskuren","cafe"],["clarion-sea-u-takpool","cafe"],["the-wellbox-linkoping","cafe"],["the-wellbox-linkoping","divingTower"],["nova-park-water-lounge","cafe"],["nova-park-water-lounge","divingTower"],["scandic-karlskrona-wellness","cafe"],["scandic-karlskrona-wellness","divingTower"],["bohusgarden-poolomrade","cafe"],["bohusgarden-spa","cafe"],["bohusgarden-poolomrade","divingTower"],["skonhetsfabriken-the-treat","cafe"],["skonhetsfabriken-the-treat","divingTower"],["gyllene-hornet-pool","cafe"],["gyllene-hornet-pool","divingTower"],["gyllene-hornet-pool","hotTub"],["blommenhof-skogens-ro","cafe"],["blommenhof-skogens-ro","divingTower"]];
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
