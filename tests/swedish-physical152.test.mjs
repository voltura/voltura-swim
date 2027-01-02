import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T13:00:00Z";
const exact=[["gaddede-simhall","sauna"],["hammerdals-simhall","sauna"],["hotings-simhall","sauna"],["skonviks-varmbad","hotTub"],["skonviks-varmbad","gym"],["skonviks-varmbad","divingTower"],["skonviks-varmbad","cafe"],["skonviks-varmbad","babysim"],["skonvikshallen","babysim"],["bjurholms-simhall","gym"],["bjurholms-simhall","divingTower"],["bergsjo-simhall","divingTower"],["bergsjo-simhall","gym"],["bergsjo-simhall","cafe"],["bergsjo-simhall","relaxArea"],["hortlax-simhall","divingTower"],["hortlax-simhall","relaxArea"],["almunge-simhall","gym"],["almunge-simhall","divingTower"],["almunge-simhall","cafe"],["almunge-simhall","relaxArea"],["badhuset-vastra-ingelstad","divingTower"],["badhuset-vastra-ingelstad","gym"],["badhuset-vastra-ingelstad","cafe"],["badhuset-vastra-ingelstad","relaxArea"],["bjorkangsbadet","divingTower"],["bjorkangsbadet","hotTub"],["bjorkangsbadet","gym"],["bjorkangsbadet","cafe"],["bjorkangsbadet","relaxArea"],["vendelbadet","divingTower"],["vendelbadet","gym"],["vendelbadet","relaxArea"],["vendelbadet-utomhus","gym"],["vendelbadet-utomhus","relaxArea"],["haga-slott-spa","cafe"],["hotell-hogland-wellness","cafe"],["hotell-hogland-wellness","divingTower"],["duva-pool-motion","gym"],["duva-pool-motion","cafe"],["hydrotrim-eskilstuna","gym"],["hydrotrim-eskilstuna","divingTower"],["brunflobadet","gym"],["brunflobadet","divingTower"],["brunflobadet","cafe"],["brunflobadet","relaxArea"],["litsbadet","divingTower"],["litsbadet","gym"],["litsbadet","cafe"],["litsbadet","relaxArea"],["ostbergsbadet","divingTower"],["ostbergsbadet","hotTub"],["ostbergsbadet","gym"],["ostbergsbadet","cafe"],["ostbergsbadet","relaxArea"],["fittjabadet","divingTower"],["fittjabadet","hotTub"],["fittjabadet","relaxArea"],["storvretsbadet","divingTower"],["storvretsbadet","hotTub"],["bredangsbadet","cafe"],["bredangsbadet","relaxArea"],["gullringens-simhall","hotTub"],["gullringens-simhall","relaxArea"],["badhuset-overkalix","divingTower"],["badhuset-overkalix","gym"],["badhuset-overkalix","cafe"],["badhuset-overkalix","relaxArea"],["haparanda-simhall","relaxArea"]];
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


test("Säter expands only exact public accordion sections with verified article and direct controls",()=>{
 const url="https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/skonviks-varmbad/";
 const names=["Vattenträning","Babybad","Badkalas","Trivsel- och säkerhetsreglar","Hyra Skönviks varmbad"];
 const proof="Babybad är vanligt bad för föräldrar med barn upp till två års ålder. En badvärd finns på plats men ingen instruktör.";
 const sections=names.map((n,i)=>`<div class="sater-miaf-accordion__section c-accordion__section"><button class="c-accordion__button" aria-controls="p${i}" aria-expanded="false">${n}</button><div class="c-accordion__content" id="p${i}" aria-hidden="true"><p>${i===1?proof:n}</p></div></div>`).join("");
 const page=`<!DOCTYPE html><html><head><title>Njut av Skönviks varmbad | Säters kommun</title><link rel="canonical" href="${url}"></head><body><main id="main-content"><h1>Skönviks varmbad</h1><div class="modularity-mod-manualinput-102776"><div class="sater-miaf-accordion">${sections}</div><p aria-hidden="true">UNRELATED SECRET PLACEHOLDER</p></div></main></body></html>`;
 const a=swedishAmenityArticle(page,url);assert.ok(a.text.includes(proof));assert.ok(!a.text.includes("UNRELATED SECRET PLACEHOLDER"));assert.notEqual(swedishAmenityArticle(page.replace("ingen instruktör","en instruktör"),url).digest,a.digest);
 for(const html of [page.replace('aria-controls="p1"','aria-controls="p2"'),page.replace('id="p2"','id="p1"'),page.replace('<h1>Skönviks varmbad</h1>','<h1>Other</h1>'),page.replace('>Babybad</button>','>Other</button>'),page.replace('aria-controls="p1"','hidden aria-controls="p1"')])assert.throws(()=>swedishAmenityArticle(html,url),/Unverified Skönviks/);
});


test("TD food service review verifies exact public inventory panels and rejects changed or unrelated reports", async()=>{
 const {swedishTdFoodReviews,readSwedishTdFoodArticle,refreshSwedishTdFood}=await import("../scripts/swedish-td-food-amenities.mjs");
 const panels=[
 ["Personlig service\nPersonlig service:\nja\nMöjlighet att möblera om:\nja\nMeny\nBild eller utställning av mat:\nnej\nInnehållsförteckning mat:\nav personal","Flyttbar kortläsare\nKännbar punkt på kortläsarens 5-knapp:\nja\nAnnat betalsätt\nAlternativt sätt att betala:\nmobil-app\nBildgalleri"],
 ["Personlig service\nPersonlig service:\nja\nMöjlighet att möblera om:\nja\nMeny\nBild eller utställning av mat:\nja\nInnehållsförteckning mat:\nav personal","Självserveringsdisk\nHöjd självserveringsdisk:\n93 cm\nBildgalleri"]];
 for(const [i,r] of swedishTdFoodReviews.entries()){
   const article=await readSwedishTdFoodArticle(r.url,"synthetic shell",async(url,html,paths)=>{assert.equal(url,r.url);assert.equal(html,"synthetic shell");assert.deepEqual(paths[0],["Servering","Personlig service och meny"]);assert.equal(paths[1][0],"Servering");return panels[i]});
   assert.equal(article.digest,r.digest);assert.ok(article.text.includes(r.proof));
   await assert.rejects(readSwedishTdFoodArticle(r.url,"",async()=>panels[1-i]),/Changed food service/);
   await assert.rejects(readSwedishTdFoodArticle(r.url,"",async()=>[""]),/Unexpected food service/);
   const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
   const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:true}},hours:[],pools:[],visit:{notes:[],links:[]},sources:{}};
   const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
   await refreshSwedishTdFood([f],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
   assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.cafe.validTo,"2027-03-31");
   delete s.amenities.cafe;assert.deepEqual(f,before);
   const altered={...structuredClone(s),address:"other"};await refreshSwedishTdFood([{...f,sections:[altered]}],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");assert.equal(altered.amenities.cafe,undefined);
 }
 await assert.rejects(readSwedishTdFoodArticle("https://www.t-d.se/other","",async()=>panels[0]),/Unreviewed food service/);
});
