import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal January 2026 complete association booking handbook names
// one 25m pool and both changing rooms with saunas. The current public
// operator independently identifies the same facility and season;
// a contemporary independent account of the prior repair confirms the
// physical single-basin hall.
const row={
 sectionId:"dk-naeshoejskolens-svoemmehal",
 website:"https://harlev-ik.dk/forside/svomning/",
 destination:["Næshøjskolens Svømmehal","Harlev Idræts Klub","751","Næshøjskolens Svømmehal","Gl. Stillingvej 424, 8462 Harlev J","indoor",false],
 poolNames:["Svømmebassin"],
 url:"https://www.galtenfolkeblad.dk/lokalnyt/strejke-torlaegger-harlev-svommehal",
 checkedAt:"2027-01-02T04:35:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://harlev-ik.dk/forside/svomning/","77592123e76687e8e8364e44f565a6f0f83401628b26825d5e244a2e000818e7"],
 ["https://www.galtenfolkeblad.dk/lokalnyt/strejke-torlaegger-harlev-svommehal","59bd7788ff0f335a2c5e22421ff88aa07117ba37f907b45034ea7cfe6b6f61c1"]
 ],
 pdf:["https://aarhus.dk/media/mouphfcp/booking-af-kommunale-svoemmefaciliteter-i-aarhus.pdf",190497,"6700b70daa4b96451f557b5cfaaec48044a16e363b18ff2d4959b55fa60a6b86"],
 amenities:{hotTub:"Aarhus Kommunes bookinghåndbog januar 2026 (s. 2) angiver ét 25 m bassin i Næshøjskolens svømmehal, med sauna i de to omklædningsrum. Harlev IK beskriver den aktuelle sæson og offentlig adgang til samme hal; Galten Folkeblads tidligere reportage fra den fysiske bassinrenovering bekræfter et enkelt bassin."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige Næshøjskolens svømmehal har et 25 m svømmebassin, ikke et særskilt varmt spabad i denne hal. Saunaerne i omklædningen er andre faciliteter. Dette gælder ikke andre lokaler i idræts- og skoleanlægget. Tjek klubbens aktuelle adgangstider."},
 absent:["hotTub"]
};
export const scopedNaeshoej139Tuples={[row.sectionId]:[...row.pages.map(p=>p[1]),row.pdf[2]]};
export const danishNaeshoej139Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedNaeshoej139Tuples[row.sectionId])),danishNaeshoej139ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishNaeshoej139(sectionId,url,fetchImpl=fetch){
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
export const danishNaeshoej139Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishNaeshoej139(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedNaeshoej139(section,review,source){
 const r=danishNaeshoej139Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishNaeshoej139ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
