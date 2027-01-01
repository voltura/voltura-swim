import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";

const lines=["Rullestoltilpassede fellesarealer","Rullestoltilpassede toaletter","Tilrettelagt parkering","Rullestoltilpasset inngang","Rullestoltilpasset heis"];
const validTo="2027-06-30",until="2027-07-01T00:00:00+02:00";
// Reviewed public hotel UI, unique visible Tilgjengelighet / Les mer and the
// individually visible named lines. Only normalized observation retained.
// Current ordinary day guest guidance from each separate direct bath owner
// identifies the shared hotel reception/lobby. These are NOT wet access.
const rows=[
 {sectionId:"no-norefjell-boseter-bad-trening",facilityId:"no-norefjell-velvaere-spa",
  destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Bøseter Bad & Trening","Bøseterveien 155, 3536 Noresund","indoor",false],
  website:"https://www.norefjellskiogspa.no/aktiviteter/badogtrening/",url:"https://www.norefjellskiogspa.no/aktiviteter/badogtrening/",
  checkedAt:"2027-01-01T22:26:56.528Z",ownerCheckedAt:"2027-01-01T22:26:14.665Z",digest:"f66b96a066d90ca1af4cafa13a6e98cb3a811f7f4c915a5c5a52d63fa6542442",
  observation:{url:"https://www.strawberry.no/hotell/norge/norefjell/norefjell-ski-spa/",title:"Norefjell Ski & Spa | Norefjell | Strawberry",checkedAt:"2027-01-01T22:26:56.528Z",digest:"25a66641a3ea28707dd736beabbf2a7bcabcec1ac9c42ae9dfe2eb3aae1586ca"},
  ownerProof:"I hotellets 3. etasje finner du Bøseter Bad & Trening. · gjester som ikke bor på hotellet kan kjøpe inngang i resepsjonen.",
  guidance:"Hotellet oppgir rullestoltilpasset fellesinngang, fellesarealer, toalett og heis samt tilrettelagt parkering. Eksterne gjester kjøper adgang til Bøseter Bad & Trening i hotellets resepsjon; anlegget ligger i 3. etasje. Dette gjelder hotellets fellesarealer, ikke bekreftet adkomst inne i badeanlegget, garderoben eller ned i vannet. Avklar behov og heisdrift direkte.",
 },
 {sectionId:"no-riviera-pool-wellness",
  destination:["Riviera Pool & Wellness","Hotel Riviera","3103","Riviera Pool & Wellness","Bernt Ankers gate 2, 1534 Moss","mixed",true],
  website:"https://hotelriviera.no/en/day-spa",url:"https://hotelriviera.no/velvaere-spa/",
  checkedAt:"2027-01-01T22:27:43.395Z",ownerCheckedAt:"2027-01-01T22:27:43.395Z",digest:"917f39bf1c0ae0bc1bf97d2b5c2d6dd10a82bf32f1b8e8903c9202f30bfe0465",
  observation:{url:"https://www.strawberry.no/hotell/norge/moss/hotel-riviera/",title:"Hotel Riviera | Moss | Strawberry",checkedAt:"2027-01-01T22:27:35.455Z",digest:"a89cf17ed6f78fe3c7b73011de04d671f52e84e3180b4cd1c2e4471ce11badbf"},
  ownerProof:"Øverst i hotellet venter Riviera Pool & Wellness · Dagspagjester som ankommer før bemannet åpningstid, får utlevert spa-utstyr som håndklær og badekåpe i lobbyen.",
  guidance:"Hotellet oppgir rullestoltilpasset fellesinngang, fellesarealer, toalett og heis samt tilrettelagt parkering. Dagspagjester som kommer før bemannet spa-åpningstid, henter spa-utstyr i hotellobbyen. Dette gjelder hotellets fellesarealer; adkomst videre til taketasjens spa, garderoben eller ned i vannet er ikke bekreftet. Avklar behov og heisdrift direkte.",
 }
];
export const norwegianHotelAccess126Reviews=rows.map(r=>({...r,norwegianHotelAccess126:true,until,amenities:{accessible:true},amenityGuidance:{accessible:r.guidance},note:r.guidance,visitProof:r.ownerProof,
 visitLinkTitle:"Hotellets tilrettelagte fellesarealer",observation:{...r.observation,lines:[...lines]}}));
export function verifyNorwegianHotelObservation(review){
 const exact=norwegianHotelAccess126Reviews.find(r=>r.sectionId===review?.sectionId);
 if(!exact||!isDeepStrictEqual(review,exact))return false;
 const a=review.observation;
 return a.lines.every((v,i)=>v===lines[i])&&a.lines.length===lines.length&&
  createHash("sha256").update(JSON.stringify({url:a.url,lines:a.lines})).digest("hex")===a.digest&&Date.parse(a.checkedAt)<=Date.parse(review.checkedAt)&&Date.parse(review.ownerCheckedAt)<=Date.parse(review.checkedAt);
}
const links=r=>[{title:r.visitLinkTitle,url:r.observation.url},{title:"Adgang til det aktuelle badeanlegget",url:r.url}];
const known=r=>({available:true,source:{url:r.observation.url,checkedAt:r.observation.checkedAt},validTo,guidance:r.guidance});
export function recordNorwegianHotelAccess126(s,review,source,evaluatedAt=source.checkedAt){
 if(!verifyNorwegianHotelObservation(review))return false;
 const r=review,old=s.amenities?.accessible;
 if(s.id!==r.sectionId||s.name!==r.destination[3]||s.address!==r.destination[4]||s.environment!==r.destination[5]||Boolean(s.reservationOnly)!==r.destination[6]||s.website!==r.website||
  source.url!==r.url||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt)))return false;
 const own=isDeepStrictEqual(old,known(r));
 if(!(Date.parse(evaluatedAt)<Date.parse(until))){
  if(!own)return false;
  s.amenities.accessible={available:null};if(s.visit?.notes)s.visit.notes=s.visit.notes.filter(n=>n!==r.guidance);
  // Only remove the exact hotel-declaration link, never an independently
  // used ordinary day-access source.
  if(s.visit?.links)s.visit.links=s.visit.links.filter(l=>!(l.url===r.observation.url&&l.title===r.visitLinkTitle));
  return true;
 }
 if(!own&&(typeof old?.available==="boolean"||old?.source))return false;
 let changed=false;
 if(!own){s.amenities.accessible=known(r);changed=true;}
 if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.guidance)){s.visit.notes.push(r.guidance);changed=true;}
 if(Array.isArray(s.visit?.links))for(const l of links(r))if(!s.visit.links.some(x=>x.url===l.url)){s.visit.links.push(l);changed=true;}
 return changed;
}
