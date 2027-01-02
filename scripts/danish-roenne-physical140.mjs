import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Whole-hall owner rental and exact 2027 municipality facility fee table
// independently enumerate all three ordinary pools.
const row={
 sectionId:"dk-roenne-svoemmehal",
 website:"https://ronnesvommehal.dk/",
 destination:["Rønne Svømmehal","","400","Rønne Svømmehal","Højvangen 1, 3700 Rønne","indoor",false],
 poolNames:["25 m bassin","Springbassin","Børnebassin"],
 url:"https://bornholm.dk/service-og-selvbetjening/kultur-og-fritid/foreningsliv/folkeoplysende-foreninger-og-aftenskoler",
 checkedAt:"2027-01-02T04:57:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://ronnesvommehal.dk/priser.html","c606ceacc18dadf3a446b73542a5805e0fd5e796627da790f1fe833562a53b99"],
 ["https://ronnesvommehal.dk/omos/faciliteter.html","f3573f9d011ec32f16c3cc5c64f14497fc4fe46ba4b98bb02c6d97d6c552f6f4"],
 ["https://bornholm.dk/service-og-selvbetjening/kultur-og-fritid/foreningsliv/folkeoplysende-foreninger-og-aftenskoler","696cd3d2f782f2a1a9af1cf710597f30dac2ef3fca0164bb80619fdcc2285bdb"]
 ],
 amenities:{hotTub:"Rønne Svømmehal beskriver udlejning af hele hallen med tre bassiner og den komplette facilitetsoversigt. Bornholms Regionskommunes 2027-gebyroversigt for foreninger bekræfter alle tre: 25 m-, børne- og udspringsbassin."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige Rønne Svømmehal ved Højvangen 1 har et 25 m svømmebassin, børnebassin og udspringsbassin, ikke et særskilt varmt spabad i denne bassinoversigt. Saunaerne og andre faciliteter er særskilte tilbud; tjek aktuelle åbningstider."},
 absent:["hotTub"]
};
export const scopedRoenne140Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishRoenne140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedRoenne140Tuples[row.sectionId])),danishRoenne140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishRoenne140(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishRoenne140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishRoenne140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedRoenne140(section,review,source){
 const r=danishRoenne140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishRoenne140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
