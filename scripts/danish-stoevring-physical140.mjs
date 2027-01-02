import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current operator complete pool inventory and independently interviewed
// venue manager in the 2025 community periodical agree on all three.
const row={
 sectionId:"dk-stoevring-svoemmehal",
 website:"https://www.xn--stvringmultihus-6tb.dk/",
 destination:["Støvring Svømmehal","","840","Støvring Svømmehal","Kr. Østergårdsvej 4, 9530 Støvring","indoor",false],
 poolNames:["25 m bassin","Varmtvandsbassin","Soppebassin"],
 url:"https://derudad.dk/wp-content/uploads/derudad_Nr_2_2025_FINALE_2_med_klimalogo_web.pdf",
 checkedAt:"2027-01-02T04:50:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://www.xn--stvringmultihus-6tb.dk/hallen/faciliteter/","db8651fb498e832efb198cd4969cdcfefd8b1c0db424ce4b606f9a08c660cb57"]
 ],
 pdf:["https://derudad.dk/wp-content/uploads/derudad_Nr_2_2025_FINALE_2_med_klimalogo_web.pdf",7531990,"4cf9484d18fad64aea9c460975b84008188b3afd72365d20305cc07fe51f06fc"],
 amenities:{hotTub:"Støvring Multihus' aktuelle komplette facilitetsoversigt og lokalbladets jubilæumsartikel (2025, s. 5) beskriver samme tre bassiner. Massagedyserne er i varmtvandsbassinet."},
 amenityGuidance:{hotTub:"Den almindelige svømmehal ved Kr. Østergårdsvej 4 har tre dokumenterede bassiner: sport, varmt vand og soppebassin. Der er massagedyser i varmtvandsbassinet; der er ikke et særskilt varmt spabad i denne dokumenterede bassinoversigt."},
 absent:["hotTub"]
};
export const scopedStoevring140Tuples={[row.sectionId]:[...row.pages.map(p=>p[1]),row.pdf[2]]};
export const danishStoevring140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedStoevring140Tuples[row.sectionId])),danishStoevring140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishStoevring140(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 const b=await readNordicVisitorDocument(row.pdf[0],fetchImpl);
 if(b.length!==row.pdf[1]||hash(b)!==row.pdf[2])throw Error("Changed exact physical PDF");
 d.push(row.pdf[2]);
 return Buffer.from(JSON.stringify(d));
}
export const danishStoevring140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishStoevring140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedStoevring140(section,review,source){
 const r=danishStoevring140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishStoevring140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
