import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current hall operator explicitly enumerates two ordinary basins;
// Lolland municipality and the independent destination also identify
// exactly those basins and the saunas. No future operation assertion.
const row={
 sectionId:"dk-maribo-svoemmehal",
 website:"https://maribohallerne.dk/svoemmehallen/",
 destination:["Maribo Svømmehal","","360","Maribo Svømmehal","Ved Stadion 4, 4930 Maribo","indoor",false],
 poolNames:["25 m bassin","Lille bassin"],
 url:"https://www.visitlolland-falster.dk/turist/planlaeg-din-ferie/maribo-svoemmehal-gdk616314",
 checkedAt:"2027-01-02T04:09:00Z",
 validTo:"2027-04-30",
 pages:[
 ["https://maribohallerne.dk/svoemmehallen/","960462990fcf8694fda1ac2ab5e64b941ace5f0e14a76f72c4d30621baf0ff99"],
 ["https://www.lolland.dk/fritid/aktivt-fritidsliv/svoemmehaller","8cf2cc10f8a40d8bfc53153a311867ba43ea4ab509d1763ec9dcc67df464f5b7"],
 ["https://www.visitlolland-falster.dk/turist/planlaeg-din-ferie/maribo-svoemmehal-gdk616314","7a12e393ea6a3e97ed55646980656c718138a971f0a33b6c9a515c570b9fe729"]
 ],
 amenities:{hotTub:"Maribo Hallernes aktuelle fulde facilitetsbeskrivelse angiver to bassiner; Lolland Kommunes oversigt og Visit Lolland-Falster beskriver de samme to bassiner ved Stadion 4 samt saunaer."},
 amenityGuidance:{hotTub:"I den dokumenterede almindelige Maribo Svømmehal er der to bassiner (25 m svømmebassin og mindre børnebassin), ikke et særskilt varmt spabad. Saunaerne og børnebassinet er særskilte eksisterende tilbud. Dette gælder den beskrevne fysiske svømmehal, ikke andre faciliteter i kommunen; tjek aktuelle åbningstider."},
 absent:["hotTub"]
};
export const scopedMaribo138Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishMaribo138Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedMaribo138Tuples[row.sectionId])),danishMaribo138ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishMaribo138(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishMaribo138Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishMaribo138(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedMaribo138(section,review,source){
 const r=danishMaribo138Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishMaribo138ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
