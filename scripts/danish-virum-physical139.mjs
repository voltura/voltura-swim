import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal owner currently identifies the club/subscription hall and
// the independent spring 2027 club inventory names its one lap basin.
// The engineer responsible for the hall maintenance independently
// confirms the actual single-basin structure, unlike the Lyngby site.
const row={
 sectionId:"dk-virum-svoemmehal",
 website:"https://www.virumsvoemmehal.ltk.dk/",
 destination:["Virum Svømmehal","","173","Virum Svømmehal","Askevænget 10, 2830 Virum","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://www.magasinetbeton.dk/arkivmappe/nyhedsarkiv---magasinet-beton/2022/2022---1/af-betonskade-bliver-man-klog/",
 checkedAt:"2027-01-02T04:30:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://www.virumsvoemmehal.ltk.dk/","c07182252956c4c62f7bc0b2ba00ef094a250a0465c83d3e85ce269cad56a3ad"],
 ["https://lsk.dk/page/praktisk-information","831bb63eec15b802e8c3958845091f99245b2fad5a83a2eecc8a3fc2acc2341b"],
 ["https://www.magasinetbeton.dk/arkivmappe/nyhedsarkiv---magasinet-beton/2022/2022---1/af-betonskade-bliver-man-klog/","d316db9344e3d7300d3c1d0c9ac04125f3084158504325d398ef9a96cf48928a"]
 ],
 amenities:{hotTub:"Lyngby Svømmeklub angiver det samme 25 m bassin ved Askevænget som den ansvarlige COWI-ingeniørs beskrivelse af hallens eksisterende, vedligeholdte bygning. Kommunens aktuelle sæsonoplysninger bekræfter Virum Svømmehal som særskilt tilbud."},
 amenityGuidance:{hotTub:"Virum Svømmehal på Askevænget 10 har ét dokumenteret 25 m svømmebassin, ikke et særskilt varmt spabad i denne hal. Baunehøj varmtvandsbassin og Lyngby Svømmehal ligger andre steder. Hallen benyttes blandt andet med abonnement og af foreninger; tjek kommunens aktuelle sæson- og adgangsvilkår."},
 absent:["hotTub"]
};
export const scopedVirum139Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishVirum139Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedVirum139Tuples[row.sectionId])),danishVirum139ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishVirum139(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishVirum139Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishVirum139(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedVirum139(section,review,source){
 const r=danishVirum139Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishVirum139ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
