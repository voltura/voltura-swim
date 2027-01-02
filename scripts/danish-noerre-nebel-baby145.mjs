import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Swimming facility's own current club directory links Team Blaabjerg.
// The named standing 0–2 guided course and current course roster agree.
// Its public linked Conventus rendered programme was reviewed 2027-01-02:
// Haletudserne half season 2026-12-03–2027-03-18, full season
// 2026-09-10–2027-03-18. No slots, mutable prices, or ordinary
// drop-in availability is projected.
const row={
 sectionId:"dk-noerre-nebel-svoemmehal",
 website:"https://www.formogfritid.dk/",
 destination:["Nørre Nebel Svømmehal","","573","Nørre Nebel Svømmehal","Klintingvej 21, 6830 Nørre Nebel","indoor",false],
 poolNames:["25m bassin","Varmtvandsbassin","Soppebassin"],
 url:"https://www.teamblaabjerg.dk/419836466/babysv-mning",
 checkedAt:"2027-01-02T07:13:00Z",
 validTo:"2027-03-18",
 pages:[
 ["https://www.teamblaabjerg.dk/419836466/babysv-mning","6b3ba8ec9c6aaa456138a2d0ab74200a1a5d261da0703d4e6c480dd45e9bfde1"],
 ["https://www.teamblaabjerg.dk/sv-mning","d1704578913c0ff3bbb8d544238f3471a308d59d55bf6ed38ef92d9ca5ccb0d8"],
 ["https://www.formogfritid.dk/idraetsforeninger/nngu/svoemning","b23c3617186600b1c2b0e0ae3d28fe3150c268189510ffe1d68ac2d7b8b5ff5d"],
 ["https://www.teamblaabjerg.dk/421076801","d8b97ef674d14087a4507d1c7693603dfa5be7fea35b84497da6fc3662aedceb"]
 ],
 amenities:{babysim:"Form & Fritid henviser aktuelt til Team Blaabjerg Svømning. Klubbens Haletudserne beskriver organiserede, vejledte svømmeøvelser i varmtvandsbassinet for babyer og småbørn på 0–2 år med en ledsager. Den offentliggjorte 2026/27 tilmelding blev kontrolleret 2. januar 2027 og havde babyhold frem til 18. marts 2027."},
 amenityGuidance:{babysim:"Team Blaabjergs særskilt tilmeldte Haletudserne-hold er for babyer og småbørn 0–2 år med voksen i varmtvandsbassinet. Det gennemgåede 2026/27-forløb løber til 18. marts 2027; klubbens kalender angiver ingen børneundervisning i juleferien (uge 51–53) eller vinterferien (uge 7). Se klubbens aktuelle tilmelding og betingelser; ikke almindelig drop-in eller garanti for plads."},
 absent:[]
};
export const scopedNoerreNebelBaby145Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishNoerreNebelBaby145Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedNoerreNebelBaby145Tuples[row.sectionId])),danishNoerreNebelBaby145ValidTo:row.validTo,until:row.validTo+"T23:00:00Z"}];
export async function readDanishNoerreNebelBaby145(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishNoerreNebelBaby145Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishNoerreNebelBaby145(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedNoerreNebelBaby145(section,review,source){
 const r=danishNoerreNebelBaby145Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.babysim;
 if(current?.source||current?.available!=null)return false;
 section.amenities.babysim={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishNoerreNebelBaby145ValidTo,guidance:r.amenityGuidance.babysim};return true;
}
