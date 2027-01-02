import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal January 2026 complete association booking handbook names
// Solbjerg's one 25m pool. The independent contractor's actual August
// and October 2026 construction/opening documents establish continuity
// of the existing aquatic hall while linking new dry sport facilities.
const row={
 sectionId:"dk-solbjerg-svoemmehal",
 website:"https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/",
 destination:["Solbjerg Svømmehal","Solbjerg IF Svømning","751","Solbjerg Svømmehal","Kærgårdsvej 4, 8355 Solbjerg","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://halbyg.dk/indgangsparti-solbjerg-idraetscenter",
 checkedAt:"2027-01-02T04:37:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/","fb09b8039e4c5a09e54e074183e6f8bedbf9ddeb74c0cfa5ec24d7a1247608b8"],
 ["https://xn--svm-1na.solbjerg-if.dk/boernehold/","2892f01612cfa89ef1c7096628083efaa2d7bf01d345cce717da476ce6c25dcb"],
 ["https://halbyg.dk/indgangsparti-solbjerg-idraetscenter","787e6f9c76c6fe51e2786c26b97ae220b3eb046c07a719bcc18660c9590b33cf"],
 ["https://halbyg.dk/solbjerg-idraetscenter-indvielse","1b34376f55f66940a4e26c8dd59700199112d3e2846ffb786ebef25d2a2e5d70"]
 ],
 pdf:["https://aarhus.dk/media/mouphfcp/booking-af-kommunale-svoemmefaciliteter-i-aarhus.pdf",190497,"6700b70daa4b96451f557b5cfaaec48044a16e363b18ff2d4959b55fa60a6b86"],
 amenities:{hotTub:"Aarhus Kommunes bookinghåndbog januar 2026 (s. 2) angiver ét 25 m bassin i Solbjergskolens svømmehal; Solbjerg IF beskriver aktuelt offentlig svømning og børnehold i hallen. Totalentreprenørens afsluttede projekt i 2026 forbinder den eksisterende svømmehal med de nye idrætsfaciliteter."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige Solbjerg Svømmehal ved Kærgårdsvej 4 har et 25 m svømmebassin, ikke et særskilt varmt spabad i denne hal. Andre faciliteter i det sammenbyggede idrætscenter er særskilte tilbud. Tjek den aktuelle adgang hos Solbjerg IF."},
 absent:["hotTub"]
};
export const scopedSolbjerg139Tuples={[row.sectionId]:[...row.pages.map(p=>p[1]),row.pdf[2]]};
export const danishSolbjerg139Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedSolbjerg139Tuples[row.sectionId])),danishSolbjerg139ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishSolbjerg139(sectionId,url,fetchImpl=fetch){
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
export const danishSolbjerg139Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishSolbjerg139(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedSolbjerg139(section,review,source){
 const r=danishSolbjerg139Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishSolbjerg139ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
