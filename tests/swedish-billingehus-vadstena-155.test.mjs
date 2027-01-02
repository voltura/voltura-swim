import assert from "node:assert/strict";
import test from "node:test";
import {billingehus155 as b,vadstenaEntrance155 as v,refreshBillingehus155,refreshVadstenaEntrance155,
 billingehusGeometryRoute155,vadstenaEntranceRoute155,verifyBillingehus155,verifyVadstenaEntrance155} from "../scripts/swedish-billingehus-vadstena-155.mjs";
const now="2027-01-02T13:00:00Z",later="2027-01-10T13:00:00Z",expired="2028-01-01T13:00:00Z";
const doc=(u,title,h,content)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+content+'</main></body></html>';
const para=(...x)=>x.map(p=>'<p>'+p+'</p>').join("");
const card=values=>'<div class="grid">'+["Pool types","Water surface","Construction","Dimensions","Year of completion","Construction time"].map((k,i)=>'<div class="border"><span>'+k+'</span><span>'+(values[i]??"- Month(s)")+'</span></div>').join("")+'</div>';
const project=doc(b.builder,"Skövde Billingehus | Berndorf Bäderbau","Skövde Billingehus",
 '<p>., 54133, Skövde, Schweden</p><p>Client</p><p>Enviroprocess Sweden AB</p><p>Total water surface</p><p>103,5 m²</p><section>'+
 card(["Ausschimmbecken","63,9 m²","New construction","14,59 x 4,38 m","2024"])+
 card(["Ausschimmbecken","39,6 m²","New construction","12 x 3,3 m","2023"])+'</section>');
const delivery=doc(b.contractor,"Vi ses på Spadagarna 2025 - EnviroProcess","Vi ses på Spadagarna 2025",para(
 "Billingehus, som är en del av Lotus Hotel Group, är en ikonisk destination som nu presenterar sitt nyrenoverade spa – Earth Spa och Elevation Spa.",
 "På Billingehus har vi bidragit med: Två stålpooler utomhus med automatiska bassängtäcken."));
const current=doc(b.current,"Elevation spa | Billingehus | Du hör hemma på toppen","Elevation Spa",para(
 "310 meter över havet väntar Elevation Spa, med en infinity pool som har utsikt över vidderna, uteterrasser, samt två utomhuspooler med utsikt över skog och land.",
 "På Elevation Spa finns två utomhusbad, där temperaturen skiftar efter säsong.",
 "Efter en grundande stund på Earth Spa fortsätter du två våningar upp till Elevation Spa"));
const vMain=doc(v.website,"Spa i Vadstena, Östergötland | KlosterSPA vid Vättern","Spa i Vadstena vid Vättern",para(
 "Hitta hit: Ingången till KlosterSPA ligger i vår egen byggnad på Torggatan 5, på gatan upp mot Stora torget.",
 "Du parkerar vid hotellet, bredvid Munkklostret. Parkeringsbiljett krävs, och den hämtar du i spareceptionen eller i hotellreceptionen."));
const vGuide=doc(v.guide,"Spadag i Vadstena: dagspa på KlosterSPA vid Vättern","Spadag i Vadstena: så blir ditt dagspa på KlosterSPA vid Vättern",para("KlosterSPA ligger på Torggatan 5 i Vadstena, vid Vättern i Östergötland."));
const vInd=doc(v.independent,"Vadstena Klosterhotel & KlosterSPA – åldersgräns 18 år","Vadstena Klosterhotel & KlosterSPA",para("Spaavdelningen heter KlosterSPA och har sin ingång på Torggatan 5, i en egen byggnad en kort bit från hotellet."));
const htmls=new Map([[b.builder,project],[b.contractor,delivery],[b.current,current],[v.website,vMain],[v.guide,vGuide],[v.independent,vInd]]);
const fetch=async u=>{assert.ok(htmls.has(u));return htmls.get(u);};
const no=async()=>{throw Error("offline")};
const attempt=async(_u,read)=>{try{return await read()}catch{return undefined}};
const fixture=r=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[
 {id:r.id,name:r.name,address:r.address,website:r.website,environment:r.environment,reservationOnly:r===b,
  pools:r===b?[{name:"Infinitypool inomhus",kind:"leisure"},{name:"Utomhuspooler",kind:"leisure",quantity:2}]:[{name:"Saltvattenpool",kind:"leisure",length:10}],
  amenities:{sauna:{available:true}},hours:[],sources:{facts:{url:r.website,checkedAt:now}},
  visit:{notes:["Annan uppgift"],links:[{title:"Besöksida",url:r.website}]}}]});
test("exact native-shaped completed sources establish two separate outdoor pools, no temperature association",()=>{
 assert.equal(verifyBillingehus155(project,delivery,current),true);
 assert.throws(()=>verifyBillingehus155(project.replace("2024","2026"),delivery,current));
 assert.throws(()=>verifyBillingehus155(project.replace("Enviroprocess Sweden AB","Other supplier"),delivery,current));
 assert.throws(()=>verifyBillingehus155(project.replace("14,59 x 4,38","15,59 x 4,38"),delivery,current));
 assert.throws(()=>verifyBillingehus155(project.replace("</section>",card(["Ausschimmbecken","63,9 m²","New construction","14,59 x 4,38 m","2024"])+"</section>"),delivery,current));
 assert.throws(()=>verifyBillingehus155(project,delivery.replace("Två stålpooler utomhus","Två inomhuspooler"),current));
 assert.throws(()=>verifyBillingehus155(project,delivery,current.replace("På Elevation Spa finns två","På Elevation Spa finns en")));
});
test("exact geometry refresh preserves count, unrelated facts, current/previous independent measurements and date",async()=>{
 const f=fixture(b),s=f.sections[0],before=structuredClone(f);
 assert.equal(billingehusGeometryRoute155(f,s,"2027-01-02"),b.builder);
 assert.equal(await refreshBillingehus155([f],new Map(),no,attempt,now,"2027-01-02"),true);
 assert.deepEqual(s.pools,[
  before.sections[0].pools[0],{name:"Större utomhuspool",kind:"leisure",length:14.59,width:4.38},{name:"Mindre utomhuspool",kind:"leisure",length:12,width:3.3}
 ]);
 assert.equal(s.pools.reduce((n,p)=>n+(p.quantity??1),0),3);
 assert.deepEqual(s.sources.poolMeasurements,{url:b.builder,checkedAt:b.checkedAt});
 assert.equal(s.pools.some(p=>p.temperature!==undefined),false);
 assert.equal(s.visit.notes.includes(b.note),true);
 assert.deepEqual(s.amenities,before.sections[0].amenities);
 const snapshot=structuredClone(f);
 await refreshBillingehus155([f],new Map(),no,attempt,now,"2027-01-02");assert.deepEqual(f,snapshot);
 await refreshBillingehus155([f],new Map(),no,attempt,later,"2027-01-10");assert.deepEqual(f,snapshot);
 const fresh=fixture(b);await refreshBillingehus155([fresh],new Map([[b.id,snapshot.sections[0]]]),no,attempt,later,"2027-01-10");assert.deepEqual(fresh,snapshot);
 await refreshBillingehus155([f],new Map(),fetch,attempt,later,"2027-01-10");
 assert.equal(s.sources.poolMeasurements.checkedAt,later);
 const changed=async u=>u===b.current?current.replace("På Elevation Spa finns två","På Elevation Spa finns en"):fetch(u);
 const afterLater="2027-01-18T13:00:00Z";
 await refreshBillingehus155([f],new Map(),changed,attempt,afterLater,"2027-01-18");assert.deepEqual(f,before);
 await refreshBillingehus155([snapshot],new Map(),no,attempt,expired,"2028-01-01");assert.deepEqual(snapshot,before);
});
test("wrong exact section, altered group, independent measurements and future source never overwritten",async()=>{
 for(const patch of [f=>f.name="Wrong",f=>f.sections[0].address="Other",f=>f.sections.push({id:"other"}),f=>f.sections[0].pools[1].quantity=3,
  f=>f.sections[0].sources.poolMeasurements={url:"https://example.test/other",checkedAt:now},
  f=>f.sections[0].pools[1].temperature=[35,38]]){
   const f=fixture(b);patch(f);const before=structuredClone(f);
   await refreshBillingehus155([f],new Map(),assert.fail,attempt,now,"2027-01-02");assert.deepEqual(f,before);
 }
 const f=fixture(b);await refreshBillingehus155([f],new Map(),no,attempt,now,"2027-01-02");
 f.sections[0].pools[1].temperature=[33,34];const independent=structuredClone(f);
 await refreshBillingehus155([f],new Map(),no,attempt,expired,"2028-01-01");assert.deepEqual(f,independent);
 const before=fixture(b);assert.equal(await refreshBillingehus155([before],new Map(),assert.fail,attempt,"2027-01-01T00:00:00Z","2027-01-01"),false);
});
test("current exact Vadstena entrance is independent visitor guidance, not a relocation",async()=>{
 assert.equal(verifyVadstenaEntrance155(vMain,vGuide,vInd),true);
 assert.throws(()=>verifyVadstenaEntrance155(vMain.replace("Torggatan 5","Lasarettsgatan 5"),vGuide,vInd));
 assert.throws(()=>verifyVadstenaEntrance155(vMain,vGuide.replace("<p>","<p hidden>"),vInd));
 assert.throws(()=>verifyVadstenaEntrance155(vMain,vGuide,vInd.replace("Torggatan 5","Other")));
 const f=fixture(v),s=f.sections[0],before=structuredClone(f);
 assert.equal(vadstenaEntranceRoute155(f,s,"2027-01-02"),v.guide);
 assert.equal(await refreshVadstenaEntrance155([f],new Map(),no,attempt,now,"2027-01-02"),true);
 assert.equal(s.address,before.sections[0].address);assert.deepEqual(s.pools,before.sections[0].pools);
 assert.ok(s.visit.notes.includes(v.note));assert.deepEqual(s.sources.visit,{url:v.guide,checkedAt:v.checkedAt});
 const snapshot=structuredClone(f);
 await refreshVadstenaEntrance155([f],new Map(),no,attempt,later,"2027-01-10");assert.deepEqual(f,snapshot);
 await refreshVadstenaEntrance155([f],new Map(),fetch,attempt,later,"2027-01-10");assert.equal(s.sources.visit.checkedAt,later);
 const changed=async u=>u===v.website?vMain.replace("Torggatan 5","Changed address"):fetch(u);
 await refreshVadstenaEntrance155([f],new Map(),changed,attempt,"2027-01-18T13:00:00Z","2027-01-18");assert.deepEqual(f,before);
 const other=fixture(v);other.sections[0].sources.visit={url:"https://example.test/other",checkedAt:now};
 await refreshVadstenaEntrance155([other],new Map(),no,attempt,now,"2027-01-02");
 assert.equal(other.sections[0].sources.visit.url,"https://example.test/other");
});
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
test("Elevation verified physical filters never borrow the neighboring Earth Spa",async()=>{
 const rows=swedishAmenityReviews.filter(r=>r.sectionId===b.id&&["divingTower","hotTub"].includes(r.key));
 assert.equal(rows.length,2);
 const a=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities"),f=fixture(b),s=f.sections[0];
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
 assert.equal(s.amenities.divingTower.available,false);
 assert.equal(s.amenities.hotTub.available,false);
 const wrong=fixture(b);wrong.sections[0].name="Earth Spa";
 await a.refreshSweden([wrong],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
 assert.equal(wrong.sections[0].amenities.hotTub,undefined);
});

import {lillhardal155 as l,verifyLillhardal155,refreshLillhardal155,lillhardalGeometryRoute155} from "../scripts/swedish-billingehus-vadstena-155.mjs";
const lOwner=doc(l.website,"Simhall Lillhärdal - Härjedalens kommun","Simhallen i Lillhärdal",para("Simhallen ligger vid skolan i Lillhärdal."));
const lLocal=doc(l.local,"Aktiviteter - Lillhärdals Camping","Aktiviteter",para("Vintertid rekommenderas ett besök i Lillhärdals badhus med 16 meters-bassäng och bastu.","Eller så njuter du i campingens relaxavdelning med bastu och två badtunnor med härliga bubblor."));
const lOther=doc("https://www.stugnet.se/objekt.asp?id=16986","Fint semesterhus i Härjedalen · Lillhärdal, Härjedalen · Stugnet.se","Fint semesterhus i Härjedalen · Lillhärdal, Härjedalen",para("Lillhärdal är en av de få byar som har badhus i Härjedalen.","Bassängen är 16 meter lång och 8 meter bred."));
const lFetch=async u=>{assert.ok([l.website,l.local,l.corroborating].includes(u));return u===l.website?lOwner:u===l.local?lLocal:lOther;};
test("local Lillhärdal length requires both exact reports and the current municipal facility, never the campground",async()=>{
 assert.ok(verifyLillhardal155(lOwner,lLocal,lOther));
 assert.throws(()=>verifyLillhardal155(lOwner,lLocal.replace("16 meters","15 meters"),lOther));
 assert.throws(()=>verifyLillhardal155(lOwner,lLocal,lOther.replace("16 meter","17 meter")));
 assert.throws(()=>verifyLillhardal155(lOwner.replace("vid skolan","vid campingen"),lLocal,lOther));
 const f=fixture(l),s=f.sections[0];s.pools=[{name:"Simbassäng",temperature:[28,28]}];
 const original=structuredClone(f);
 assert.equal(lillhardalGeometryRoute155(f,s,"2027-01-02"),l.local);
 await refreshLillhardal155([f],new Map(),assert.fail,attempt,now,"2027-01-02");
 assert.deepEqual(s.pools,[{name:"Simbassäng",temperature:[28,28],length:16}]);
 assert.equal(s.pools[0].width,undefined);assert.equal(s.sources.poolMeasurements.checkedAt,l.checkedAt);
 assert.ok(s.visit.notes.includes(l.note));
 const saved=structuredClone(f);
 await refreshLillhardal155([f],new Map(),no,attempt,later,"2027-01-10");assert.deepEqual(f,saved);
 await refreshLillhardal155([f],new Map(),lFetch,attempt,later,"2027-01-10");assert.equal(s.sources.poolMeasurements.checkedAt,later);
 const changed=async u=>u===l.local?lLocal.replace("16 meters","15 meters"):lFetch(u);
 await refreshLillhardal155([f],new Map(),changed,attempt,"2027-01-18T13:00:00Z","2027-01-18");assert.deepEqual(f,original);
 await refreshLillhardal155([saved],new Map(),no,attempt,expired,"2028-01-01");assert.deepEqual(saved,original);
 const protectedFixture=structuredClone(original);protectedFixture.sections[0].pools[0].length=17;
 const protectedOriginal=structuredClone(protectedFixture);
 assert.equal(await refreshLillhardal155([protectedFixture],new Map(),assert.fail,attempt,now,"2027-01-02"),false);
 assert.deepEqual(protectedFixture,protectedOriginal);
});
test("Tibro bath and Storfors completed shallow basin stay within exact visitor and physical scope",async()=>{
 const selected=swedishAmenityReviews.filter(r=>r.sectionId==="tibro-badhus"&&["cafe","hotTub"].includes(r.key)||r.sectionId==="storfors-simbassang"&&r.key==="divingTower");
 assert.equal(selected.length,3);
 const a=reviewedFilterArticles(selected,swedishAmenityArticle,"swedishAmenities");
 const mk=r=>{const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  return {id:r.facilityId,name,operator,municipalityCode,sections:[{id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true}},visit:{notes:[],links:[]}}]};};
 const tibro=mk(selected[0]),storfors=mk(selected.find(r=>r.sectionId==="storfors-simbassang"));
 await a.refreshSweden([tibro,storfors],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
 assert.equal(tibro.sections[0].amenities.cafe.available,false);
 assert.equal(tibro.sections[0].amenities.hotTub.available,false);
 assert.equal(storfors.sections[0].amenities.divingTower.available,false);
 assert.deepEqual(tibro.sections[0].amenities.sauna,{available:true});
 const wrong=mk(selected[0]);wrong.sections[0].address="Fredsgatan 38";
 await a.refreshSweden([wrong],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
 assert.equal(wrong.sections[0].amenities.cafe,undefined);
 const changed=mk(selected.find(r=>r.sectionId==="storfors-simbassang"));changed.sections[0].name="Other";
 await a.refreshSweden([changed],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
 assert.equal(changed.sections[0].amenities.divingTower,undefined);
});
