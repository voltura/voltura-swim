import { isDeepStrictEqual } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

export const sandvikenId="no-sandviken-sjobad",skuretId="no-skuret-sauna";
const operator="AdO arena Drift AS",name="Sandviken Sjøbad",saunaName="Skuret Sauna",address="Elsesro 56, 5042 Bergen",pin=[60.41735635259741,5.309213788265284];
const directory="https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/";
const location="https://ws.geonorge.no/adresser/v1/sok?sok=Elsesro%2056&kommunenummer=4601&treffPerSide=10";
export const sandvikenSources={
 site:{url:"https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/sandviken-sjobad",checkedAt:"2027-01-01T21:43:39.559Z",digest:"94238c59df122bff171197a4f7122d034d8d798fb3c27c3dd3971b4d99d3293b",through:"2027-03-31"},
 overview:{url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller/",checkedAt:"2027-01-01T21:42:32.915Z",digest:"56ba8d9034849ae4b7d53f9a06777c83c6d2a9a8c6af6b45d01ead88a000a9cb",through:"2027-03-31"},
 free:{url:"https://www.visitbergen.com/ting-a-gjore/sandviken-sjobad-p1009983",checkedAt:"2027-01-01T21:43:17.907Z",digest:"2cd0b3dabf18305f8b2004c150427fe220f2ac03a1313cabf2be2f850d9008b4",through:"2027-03-31"},
 shared:{url:directory+"skuret-sauna-felles-booking/",checkedAt:"2027-01-01T21:43:04.896Z",digest:"68a7e0ebcdb8e217b3f08759120584f119add4204b27b203f476d2dfdbed0fa1",through:"2027-01-31"},
 private:{url:directory+"skuret-sauna-privat-booking/",checkedAt:"2027-01-01T21:42:52.202Z",digest:"577df9a30b5d53968129f4b3bafab2745d2c3811361ffb4848bc82db64e516d3",through:"2027-03-31"}
};
const receipt=(key,at=sandvikenSources[key].checkedAt)=>({url:sandvikenSources[key].url,checkedAt:at});
const outdoorNote="Offentlig sjøbad med brygge, liten badestrand, stupebrett, stupetårn, flytebrygge, klatrevegg og grillplass. AdO driver anlegget. Skuret Sauna bestilles og betales separat.";
const yearNote="Kommunen oppgir sjøbadet åpent hele året, med bemanning fra 15. juni; daglige klokkeslett og sluttdato for bemanning ikke oppgitt. Begrenset parkering; adkomst ved Gamle Bergen Museum.";
const sharedNote="Skuret Sauna ved Sandviken Sjøbad. Fellesbadstue og fellesbadstue med Aufguss bestilles som separate økter; se aktuell kalender og sikkerhetsvilkår. Ingen åpen drop-in eller ledige plasser garantert.";
const privateNote="Separat privat badstue i 90 minutter for maksimalt åtte personer. Sjekk tilgjengelige datoer og bookingvilkår direkte.";
const offers={
 free:{title:"Offentlig sjøbad",scope:"Kun ordinær utendørs sjøbading",prices:["Gratis inngang"],terms:["Separat bestilt Skuret Sauna er ikke inkludert."]},
 shared:{title:"Felles sauna",scope:"Bestilt fellesøkt i Skuret Sauna",prices:["Felles sauna 149 kr","Felles sauna med Aufguss 249 kr"],terms:["Dager, tider og plasser avhenger av aktuell bestilling."]},
 private:{title:"Privat booking (90 min)",scope:"Separat privat bestilt badstue for maksimalt åtte personer",prices:["Privat booking 2 000 kr","Tillegg Aufguss 550 kr"],terms:["Tilgjengelighet må bekreftes ved bestilling."]}
};
const ticket=(key,at)=>({...receipt(key,at),...structuredClone(offers[key])});
const amenity=(key,at)=>({available:true,source:receipt(key,at)});
const blank=()=>Object.fromEntries(["sauna","hotTub","gym","classes","divingTower","cafe","babysim","accessible","relaxArea"].map(k=>[k,{available:null}]));
function base(id,sectionName,environment,website,key){
 const facts=receipt(key);
 return {id,name:sectionName,environment,website,address,location:[...pin],hours:[],holidays:[],exceptions:[],notices:[],pools:[],amenities:blank(),schedules:[],booking:[],
  sources:{facts,directory:{url:directory,checkedAt:"2027-01-01T21:42:59.349Z"},location:{url:location,checkedAt:"2027-01-01T21:42:45.067Z"},hours:{url:website,checkedAt:""},visit:facts}};
}
export function sandvikenReviewedSeed(){
 const outdoor=base(sandvikenId,name,"outdoor",sandvikenSources.site.url,"site");
 outdoor.outdoorStatusRequired=true;
 outdoor.amenities.divingTower=amenity("site");
 outdoor.admission=[ticket("free")];
 outdoor.visit={notes:[outdoorNote,yearNote],links:[{title:"Kommunens sjøbad",url:sandvikenSources.site.url},{title:"Kommunens driftsinformasjon",url:sandvikenSources.overview.url},{title:"Gratis adgang til sjøbadet",url:sandvikenSources.free.url},{title:"Separat Skuret Sauna",url:directory}]};
 const sauna=base(skuretId,saunaName,"indoor",sandvikenSources.shared.url,"shared");
 sauna.reservationOnly=true;sauna.spaName=saunaName;sauna.spaSource=sandvikenSources.shared.url;
 sauna.amenities.sauna=amenity("shared");
 sauna.booking=[{title:"Bestill felles sauna",url:sandvikenSources.shared.url},{title:"Bestill privat sauna",url:sandvikenSources.private.url}];
 sauna.admission=[ticket("shared"),ticket("private")];
 sauna.visit={notes:[sharedNote,privateNote],links:[{title:"Felles sauna",url:sandvikenSources.shared.url},{title:"Privat sauna",url:sandvikenSources.private.url},{title:"AdO Sandviken Sjøbad",url:directory}]};
 return {id:sandvikenId,name,operator,municipality:"Bergen",municipalityCode:"4601",directory,sections:[outdoor,sauna]};
}
export function sandvikenVenue(market,f){
 if(market!=="no"||f?.id!==sandvikenId||f.name!==name||f.operator!==operator||f.municipality!=="Bergen"||f.municipalityCode!=="4601"||f.directory!==directory||f.sections?.length!==2)return false;
 const [a,b]=f.sections,r=sandvikenReviewedSeed();
 return f.sections.every((s,i)=>s.id===r.sections[i].id&&s.name===r.sections[i].name&&s.website===r.sections[i].website&&s.environment===r.sections[i].environment&&s.address===address&&isDeepStrictEqual(s.location,pin))
  &&a.reservationOnly===undefined&&a.outdoorStatusRequired===true&&b.reservationOnly===true&&b.spaName===saunaName&&b.spaSource===sandvikenSources.shared.url;
}
export function sandvikenDue(key,at){
 const r=sandvikenSources[key];
 return r&&Date.parse(at)>=Date.parse(r.checkedAt)&&at.slice(0,10)<=r.through;
}
export function verifySandviken(key,html){
 const r=sandvikenSources[key];
 const digest=r&&reviewedArticleFingerprint(html,r.url).digest;
 return Boolean(r&&(digest===r.digest||key==="shared"&&digest==="ea1f5a76818b3a8fa10478725dd547a058683f2c0e671af2ba4ca6ddff1fa5ed"));
}
// Renew only exact unmodified, source-owned receipts. Independent later
// evidence survives; no clock, capacity, temperature or new pool is inferred.
export function applySandvikenReceipt(f,key,at,html){
 if(!sandvikenVenue("no",f)||!sandvikenDue(key,at)||!verifySandviken(key,html))return false;
 const [a,b]=f.sections,s=["site","overview","free"].includes(key)?a:b;
 let changed=false;
 if(offers[key]){
  const list=s.admission??[],same=list.filter(x=>x.url===sandvikenSources[key].url&&x.title===offers[key].title);
  if(same.length===1&&Date.parse(same[0].checkedAt)<=Date.parse(at)&&isDeepStrictEqual(same[0],ticket(key,same[0].checkedAt))){
   s.admission=list.map(x=>x===same[0]?ticket(key,at):x);changed=true;
  }
 }
 if(key==="site"||key==="shared"){
  const k=key==="site"?"divingTower":"sauna",old=s.amenities?.[k];
  if(old?.source&&Date.parse(old.source.checkedAt)<=Date.parse(at)&&isDeepStrictEqual(old,amenity(key,old.source.checkedAt))){
   s.amenities[k]=amenity(key,at);changed=true;
  }
 }
 // Visitor prose combines two independent pages; don't restamp it merely
 // because one source remains current. Same reason for the facts stamp.
 return changed;
}
