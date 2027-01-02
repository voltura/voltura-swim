import {booking157At,norefjellBookingItem,isNorefjellSlot157,reviewedNorefjellSlots157,collectNorefjellSlots157} from "./norwegian-norefjell-booking157.mjs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { winterDocument } from "./nordic-winter-document.mjs";
import { staleMs } from "../src/availability.ts";

const facilityId="no-norefjell-velvaere-spa";
export const boseterId="no-norefjell-boseter-bad-trening";
const mainUrl="https://www.norefjellskiogspa.no/apningstider/";
const bathUrl="https://www.norefjellskiogspa.no/aktiviteter/badogtrening/";
const address="Bøseterveien 155, 3536 Noresund";
const point=[60.22710041388627,9.520071554929995];
const validFrom="2026-12-31", validTo="2027-01-31";
const checked="2026-12-31T12:51:49.391Z";
const factsAt="2026-12-31T12:51:49.225Z";
const loc={url:"https://ws.geonorge.no/adresser/v1/sok?sok=B%C3%B8seterveien%20155&kommunenummer=3318&treffPerSide=10",checkedAt:"2026-12-31T12:51:49.466Z"};
const pin={bath:"1e7a4faef9d8953dce0578ffd412a59f10bd9c942c968aa6f42e2870056777a4",hours:"546d34075f859796900fc2fc0acb2b0b2d041e3b28e971df73d647f82e146043"};
// Both market and app display verified hours for three hours. Begin a
// new bounded check half an hour before that limit, not every heartbeat.
// Other Bøseter fact dates retain the former 12-hour cadence.
const hoursRefreshMs=staleMs-30*60_000, factsRefreshMs=12*60*60_000;
const reviewedHourDigests=new Set([pin.hours,
  // Two direct reads 2026-12-31 confirm the same holiday and ordinary
  // Bøseter and Velvære rows, youth booking and Jan 3 boundary.
  "34950d4f375e2657bd2756329575ca4a7f99ce5c04c1e8eb7426f39abf34db3f",
]);
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
function mainIdentity(f,s) {
  return f?.id===facilityId&&f.name==="Norefjell Velvære Spa"&&f.operator==="Norefjell Ski & Spa"&&
    f.municipalityCode==="3318"&&f.municipality==="Krødsherad"&&s?.id===facilityId&&s.name===f.name&&
    s.website===mainUrl&&s.address===address&&s.environment==="indoor"&&s.reservationOnly===true;
}
function bathIdentity(s) {
  return s?.id===boseterId&&s.name==="Bøseter Bad & Trening"&&s.website===bathUrl&&s.address===address&&
    s.environment==="indoor"&&!s.reservationOnly&&!s.nonPublicAccess&&same(s.location,point);
}
export function isNorefjellBathPair(f) {
  return f?.sections.length===2&&mainIdentity(f,f.sections[0])&&bathIdentity(f.sections[1]);
}
const factSource={url:bathUrl,checkedAt:factsAt};
export function reviewedBoseterSection() {
  const hours={url:bathUrl,checkedAt:checked};
  return {
    id:boseterId,name:"Bøseter Bad & Trening",website:bathUrl,environment:"indoor",address,location:[...point],
    hours:[{kind:"swim",label:"Bøseter Bad & Trening",facilityOnly:true,week:Array.from({length:7},()=>[{start:360,end:1260}]),validFrom,validTo,
      notes:["Bøseter Bad & Trening i hotellets tredje etasje. Siste innslipp eller separat sluttid i vannet er ikke oppgitt."],source:hours}],
    holidays:[],exceptions:[],notices:[],
    pools:[{name:"Svømmebasseng",length:12.5,depth:[1.4,1.4]}],
    amenities:{sauna:{available:true,source:factSource},hotTub:{available:true,source:factSource},
      gym:{available:true,source:factSource,guidance:"Aldersgrense i treningsrommet er 16 år."},classes:{available:null},
      divingTower:{available:null},cafe:{available:null},babysim:{available:null}},
    schedules:[],booking:[],
    sources:{facts:factSource,location:loc,hours,hoursSupplement:{url:mainUrl,checkedAt:checked},poolMeasurements:factSource,visit:factSource},
    visit:{notes:["Bøseter Bad & Trening er ikke en del av Velvære Spa. Hotellets gjester har adgang inkludert. Eksterne gjester kan kjøpe inngang i resepsjonen. Ingen aldersgrense i bassengområdet; treningsrommet har 16-årsgrense."],
      links:[{title:"Bøseter Bad & Trening – adgang, fasiliteter og priser",url:bathUrl},{title:"Hotellets åpningstider",url:mainUrl}]},
    admission:[{url:bathUrl,checkedAt:factsAt,title:"Priser",scope:"Bøseter Bad & Trening for eksterne gjester",prices:["Voksne 150 kr","Barn 75 kr","Håndkle 25 kr"],
      terms:["Inngang kjøpes i resepsjonen. Inngang inkludert for hotellgjester. Dette gjelder ikke Velvære Spa."]}],
  };
}
// Add a reviewed section without replacing any pre-existing spa observation.
export function norefjellBathAddition(candidate,seed) {
  if(candidate.market!=="no"||seed.market!=="no")return;
  const current=candidate.facilities.find(f=>f.id===facilityId),reviewed=seed.facilities.find(f=>f.id===facilityId);
  if(current?.sections.length!==1||!mainIdentity(current,current.sections[0])||!isNorefjellBathPair(reviewed))return;
  const bath=reviewed.sections[1];
  if(hash(bath)!==hash(reviewedBoseterSection()))return;
  return {current,sauna:bath};
}
export function verifyBoseterPages(bath,hours) {
  if(winterDocument(bath).digest!==pin.bath||!reviewedHourDigests.has(winterDocument(hours).digest))throw Error("Bøseter public pool or access evidence changed");
}
const omitTime=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v, (k,x)=>k==="checkedAt"?undefined:x));
function ownsBath(section,now) {
  // Never overwrite extra independently reviewed conditions or facts. Only
  // timestamps on the current exact reviewed fields may move forward.
  const baseline=reviewedBoseterSection();
  const ownedFields=["hours","holidays","exceptions","pools","admission","booking"];
  const ownedSources=["hours","hoursSupplement","facts","visit","poolMeasurements"];
  const ownedAmenities=["sauna","hotTub","gym"];
  return bathIdentity(section)&&!section.closure&&same(section.notices,baseline.notices)&&
    ownedFields.every(key=>same(omitTime(section[key]),omitTime(baseline[key])))&&
    same(section.visit?.notes?.slice(0,baseline.visit.notes.length),baseline.visit.notes)&&
    same(section.visit?.links?.slice(0,baseline.visit.links.length),baseline.visit.links)&&
    ownedSources.every(key=>same(omitTime(section.sources[key]),omitTime(baseline.sources[key])))&&
    ownedAmenities.every(key=>same(omitTime(section.amenities[key]),omitTime(baseline.amenities[key])))&&
    [...ownedSources.map(key=>section.sources[key]),...section.admission,...ownedAmenities.map(key=>section.amenities[key].source)]
        .every(s=>Date.parse(s.checkedAt)<=+now);
}
export async function refreshNorefjellBoseter({candidate,reviewedSeed,checkedAt,plan,canStartSource,sharedDownload,report}) {
  if(candidate.market!=="no"||!plan&&reviewedSeed?.market!=="no"||reviewedSeed&&reviewedSeed.market!=="no")return false;
  const f=candidate.facilities.find(f=>f.id===facilityId), reviewed=reviewedSeed?.facilities.find(f=>f.id===facilityId);
  if(!isNorefjellBathPair(f)||reviewedSeed&&(!isNorefjellBathPair(reviewed)||hash(reviewed.sections[1])!==hash(reviewedBoseterSection())))return false;
  const s=f.sections[1],now=new Date(checkedAt);
  if(oslo.format(now)<validFrom||oslo.format(now)>validTo||!ownsBath(s,now))return false;
  if(plan){
    plan(s.id,"hours","norefjellBoseter",bathUrl,undefined,validTo);
    plan(s.id,"hours","norefjellBoseter",mainUrl,undefined,validTo);
    plan(s.id,"filters","norefjellBoseter",bathUrl,["admission","dimensions","visitor","sauna","hotTub","gym"],validTo);
    return false;
  }
  if(+now-Date.parse(s.sources.hours.checkedAt)<hoursRefreshMs||!canStartSource())return false;
  try {
    const bath=await sharedDownload(bathUrl);
    if(!canStartSource())return false;
    const hours=await sharedDownload(mainUrl);
    verifyBoseterPages(bath,hours);
    const next=structuredClone(s);
    for(const source of [next.hours[0].source,next.sources.hours,next.sources.hoursSupplement])source.checkedAt=checkedAt;
    for(const source of [next.sources.facts,...same(next.visit,reviewedBoseterSection().visit)?[next.sources.visit]:[],next.sources.poolMeasurements,next.admission[0],...["sauna","hotTub","gym"].map(k=>next.amenities[k].source)])
      if(+now-Date.parse(source.checkedAt)>=factsRefreshMs)source.checkedAt=checkedAt;
    f.sections[1]=next;return true;
  }catch(error){report("Bøseter Bad & Trening · hours/admission · "+bathUrl+" · "+error.message);return false;}
}

// The original booked Velvære Spa has its own separate public timetable.
// The holiday youth exception does not change the tariff's adults-only scope.
const spaUrl="https://www.norefjellskiogspa.no/spa/";
const spaProof="e9297464436bfcf61929580af0de04d5cda41e0f4c2bb5d2ca849bce5e137e9e";
const spaRegularStart="2027-01-04";
const adult=(start,end)=>({start,end,restricted:true,note:"18-årsgrense. Bestill inngang på forhånd."});
const christmas=end=>[{start:600,end:960,restricted:true,note:"18-årsgrense, men i julen kan ungdom fra 14 år med foresatt bestille adgang kl. 10–16."},adult(960,end)];
export function norefjellSpaProgrammes(source){
  const base={kind:"swim",label:"Velvære Spa",facilityOnly:true,
    notes:["Velvære Spa krever forhåndsbooking. Det er ikke samme bassengområde som Bøseter Bad & Trening. Oppgitte tider gjelder spaområdet, ikke tilgjengelige bestillinger eller sist innslipp."],source};
  return [
    {...base,validFrom,validTo:"2027-01-02",week:[[],[],[],christmas(1320),christmas(1320),christmas(1320),[]]},
    {...base,validFrom:"2027-01-03",validTo:"2027-01-03",week:[[],[],[],[],[],[],christmas(1200)]},
    {...base,validFrom:spaRegularStart,validTo,
      week:[[adult(720,1260)],[adult(720,1260)],[adult(720,1260)],[adult(720,1260)],[adult(720,1320)],[adult(600,1320)],[adult(600,1200)]]},
  ];
}
export function verifyNorefjellSpaPages(hours,spa){
  if(!reviewedHourDigests.has(winterDocument(hours).digest)||winterDocument(spa).digest!==spaProof)
    throw Error("Velvære Spa timetable or reservation evidence changed");
}
function ownsSpaHours(section,now){
  if(section.closure||section.nonPublicAccess||section.memberSwimming||section.holidays.length||section.exceptions.length||section.notices.length||
     section.sources.specialHours||section.sources.hours.url!==mainUrl)return false;
  const source=section.sources.hours,supplement=section.sources.hoursSupplement;
  if(!section.hours.length&&source.checkedAt===""&&!supplement)return true;
  return Date.parse(source.checkedAt)<=+now&&supplement?.url===spaUrl&&
    Date.parse(supplement.checkedAt)<=+now&&same(section.hours.filter(g=>!isNorefjellSlot157(g)),norefjellSpaProgrammes(source))&&
    section.hours.filter(isNorefjellSlot157).every(g=>Date.parse(g.source.checkedAt)<=+now);
}
export function applyNorefjellSpaHours(section,hours,spa,checkedAt){
  const now=new Date(checkedAt);
  if(section.id!==facilityId||section.website!==mainUrl||section.address!==address||
     section.name!=="Norefjell Velvære Spa"||section.environment!=="indoor"||section.reservationOnly!==true||
     oslo.format(now)<validFrom||oslo.format(now)>validTo||!ownsSpaHours(section,now))
    throw Error("Velvære Spa destination or prior timetable changed");
  verifyNorefjellSpaPages(hours,spa);
  const next=structuredClone(section),source={url:mainUrl,checkedAt};
  next.hours=[...norefjellSpaProgrammes(source),...section.hours.filter(isNorefjellSlot157)];
  next.sources.hours=source;
  next.sources.hoursSupplement={url:spaUrl,checkedAt};
  return next;
}
export async function refreshNorefjellSpa({candidate,reviewedSeed,checkedAt,plan,canStartSource,sharedDownload,report,fetchImpl}){
  if(candidate.market!=="no"||!plan&&reviewedSeed?.market!=="no"||reviewedSeed&&reviewedSeed.market!=="no")return false;
  const f=candidate.facilities.find(f=>f.id===facilityId),reviewed=reviewedSeed?.facilities.find(f=>f.id===facilityId);
  if(!isNorefjellBathPair(f)||reviewedSeed&&!isNorefjellBathPair(reviewed))return false;
  const s=f.sections[0],now=new Date(checkedAt);
  if(oslo.format(now)<validFrom||oslo.format(now)>validTo||!ownsSpaHours(s,now))return false;
  if(plan){
    plan(s.id,"hours","norefjellSpa",mainUrl,undefined,validTo);
    plan(s.id,"hours","norefjellSpa",spaUrl,undefined,validTo);
    if(+now>=Date.parse(booking157At))plan(s.id,"hours","norefjellSpaBooking",norefjellBookingItem,undefined,validTo);
    return false;
  }
  if(+now-Date.parse(s.sources.hours.checkedAt)<hoursRefreshMs||!canStartSource())return false;
  try{
    const hours=await sharedDownload(mainUrl);
    if(!canStartSource())return false;
    const spa=await sharedDownload(spaUrl);
    const next=applyNorefjellSpaHours(s,hours,spa,checkedAt);
    if(fetchImpl&&+now>=Date.parse(booking157At)&&canStartSource()&&(!next.sources.booking||next.sources.booking.url===norefjellBookingItem))try{
      const booked=await collectNorefjellSlots157(spa,checkedAt,fetchImpl,canStartSource);
      next.hours=[...next.hours.filter(g=>!isNorefjellSlot157(g)),...booked];
      next.sources.booking={url:norefjellBookingItem,checkedAt};
    }catch(error){report("Norefjell Velvære Spa · adult booking · "+norefjellBookingItem+" · "+error.message);}
    f.sections[0]=next;return true;
  }catch(error){report("Norefjell Velvære Spa · hours · "+mainUrl+" · "+error.message);return false;}
}

// Native January 2 checked both existing operator articles and the actual
// adult public two-hour inventory. Renew only our exact prior programmes.
export function applyNorefjellBooking157Receipt(candidate,reviewedSeed,checkedAt){
  const now=new Date(checkedAt),age=+now-Date.parse(booking157At);
  if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>staleMs)return false;
  const f=candidate.facilities.find(f=>f.id===facilityId),seed=reviewedSeed.facilities.find(f=>f.id===facilityId);
  if(!isNorefjellBathPair(f)||!isNorefjellBathPair(seed)||hash(seed.sections[1])!==hash(reviewedBoseterSection()))return false;
  let changed=false;
  const spa=f.sections[0],bath=f.sections[1];
  if(ownsSpaHours(spa,now)&&Date.parse(spa.sources.hours.checkedAt||"2026-01-01")<Date.parse(booking157At)&&
     (!spa.sources.booking||spa.sources.booking.url===norefjellBookingItem&&Date.parse(spa.sources.booking.checkedAt)<Date.parse(booking157At))&&
     !spa.hours.filter(isNorefjellSlot157).some(g=>Date.parse(g.source.checkedAt)>=Date.parse(booking157At))){
    const source={url:mainUrl,checkedAt:booking157At};
    spa.hours=[...norefjellSpaProgrammes(source),...reviewedNorefjellSlots157()];
    spa.sources={...spa.sources,hours:source,hoursSupplement:{url:spaUrl,checkedAt:booking157At},booking:{url:norefjellBookingItem,checkedAt:booking157At}};
    changed=true;
  }
  if(ownsBath(bath,now)&&Date.parse(bath.sources.hours.checkedAt)<Date.parse(booking157At)){
    for(const source of [bath.hours[0].source,bath.sources.hours,bath.sources.hoursSupplement])source.checkedAt=booking157At;
    changed=true;
  }
  return changed;
}
