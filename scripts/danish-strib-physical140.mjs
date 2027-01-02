import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Whole current owner activity and rental inventory, same two pools in
// tourism description and independent actual existing hall renovation.
const row={
 sectionId:"dk-strib-svoemme-og-motionscenter",
 website:"https://lsok.dk/",
 destination:["Strib Svømme- og Motionscenter","","410","Strib Svømme- og Motionscenter","Øster Alle 4, 5500 Middelfart","indoor",false],
 poolNames:["25 m bassin","Varmtvandsbassin"],
 url:"https://sydavisen.dk/strib-svoemmehal-klar-til-genaabning-efter-omfattende-renovering",
 checkedAt:"2027-01-02T05:00:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://lsok.dk/lsok-sport-kultur/sport/svoemmehal/","dc6efc1e930e2dc0eba54ed3198d06204a20c8ee87c5458a34fb6f1c5534d439"],
 ["https://lsok.dk/lsok-sport-kultur/sport/svoemmehal/svom-praktisk/","a17b04a76c9349f3f256dcaeef80d9448c24e66166ffa468601ea0221919a7cd"],
 ["https://www.visitfyn.dk/fyn/oplevelser/strib-svoemme-og-motionscenter-gdk1103072","b81a17bc080772f1c394144aa58f268478abcc685365c9af57545f1d71e79716"],
 ["https://sydavisen.dk/strib-svoemmehal-klar-til-genaabning-efter-omfattende-renovering","a843b82f1e3caafe5da9be46a15e079ee090f4a73b6b2560797c5a8144b1efeb"]
 ],
 amenities:{hotTub:"Lillebælt Sport og Kulturs aktuelle svømme- og lejeoversigt beskriver det store 25 m bassin og det lille varmtvandsbassin. VisitMiddelfarts oversigt bekræfter begge, og den uafhængige artikel om 2025-renoveringen beskriver fornyelsen af det eksisterende anlæg uden nye aktiviteter."},
 amenityGuidance:{hotTub:"Stribs dokumenterede almindelige svømmehal ved Øster Alle 4 har et 25 m svømmebassin og et lille varmtvandsbassin til bl.a. undervisning, ikke et særskilt varmt spabad i denne bassinoversigt. Sauna og motionscenter er andre tilbud; tjek aktuelle adgangsvilkår."},
 absent:["hotTub"]
};
export const scopedStrib140Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishStrib140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedStrib140Tuples[row.sectionId])),danishStrib140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishStrib140(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishStrib140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishStrib140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedStrib140(section,review,source){
 const r=danishStrib140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishStrib140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
