import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal whole aquatic rental inventory confirms both areas listed by
// the operator; the warm area's child and therapy waters have integrated bubbles.
const row={
 sectionId:"dk-svoemmecenter-terndrup",
 website:"https://www.terndrupby.dk/tic/svoemmehallen/",
 destination:["Svømmecenter Terndrup","","840","Svømmecenter Terndrup","Terndrup Halvej 5, 9575 Terndrup","indoor",false],
 poolNames:["25 m bassin","Varmtvandsbassin"],
 url:"https://rebild.dk/sites/default/files/2026-12/Tilskudsregler%20for%20de%20selvejende%20haller.pdf",
 checkedAt:"2027-01-02T04:54:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://www.terndrupby.dk/tic/svoemmehallen/","570289172519aa8e227ccaeafe53990e01c71db8f2b19f635ee038490e3c0a1d"],
 ["https://www.terndrupby.dk/tic/svoemmehallen/frietider/","75a4f13d879a091483be743ddcc93ac6d1fefa26aabe0cc7c07b702335ede3a5"],
 ["https://www.terndrupby.dk/tic/svoemmehallen/historie/","bd204f3d950920de44101142d4ce323ea1bc33e3f73d9c50448b8c830640ef17"]
 ],
 pdf:["https://rebild.dk/sites/default/files/2026-12/Tilskudsregler%20for%20de%20selvejende%20haller.pdf",87283,"923cea0c145a236739c610828c67e036544ae6e0403cddddc44186d12bd645e6"],
 amenities:{hotTub:"Terndrup Idrætscenter beskriver hele svømmetilbuddet: 25 m bassin og separat terapiområde med massage, luftbobler og børnebassin. Rebild Kommunes tilskudsregler (s. 6) bekræfter to lokalemæssigt adskilte bassinlejeområder."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige svømmehal ved Terndrup Halvej 5 har et 25 m bassin og et separat varmt terapiområde med børnebassin og integrerede luftbobler samt massage. Der er ikke et særskilt varmt spabad i denne bassinoversigt."},
 absent:["hotTub"]
};
export const scopedTerndrup140Tuples={[row.sectionId]:[...row.pages.map(p=>p[1]),row.pdf[2]]};
export const danishTerndrup140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedTerndrup140Tuples[row.sectionId])),danishTerndrup140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishTerndrup140(sectionId,url,fetchImpl=fetch){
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
export const danishTerndrup140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishTerndrup140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedTerndrup140(section,review,source){
 const r=danishTerndrup140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishTerndrup140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
