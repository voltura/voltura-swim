import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current full operator inventory and independent December council
// reporting distinguish the proposed new wellness from the existing bath.
const row={
 sectionId:"dk-frederiksvaerk-svoemmehal",
 website:"https://halsnaes.dk/fritid/idraetshaller/svoemmehal",
 destination:["Frederiksværk Svømmehal","","260","Frederiksværk Svømmehal","Sportsvej 5C, 3300 Frederiksværk","indoor",false],
 poolNames:["25 m bassin","Undervisningsbassin","Varmtvandsbassin","Babybassin"],
 url:"https://halsnaesdagblad.dk/article/frederiksvaerk-svommehal-faar-wellness-for-87-millioner-kr-74862",
 checkedAt:"2027-01-02T04:53:00Z",
 validTo:"2027-03-31",
 pages:[
 ["https://svoemmehal.halsnaes.dk/om-svoemmehallen","f3a0d45ed7e2763c2b3481b0ab4d6469d2cd119d6217c701628e34b27e113639"],
 ["https://halsnaesdagblad.dk/article/frederiksvaerk-svommehal-kan-faa-wellnessomraade-for-87-millioner-kr-i-stedet-for-rutsjebane-66191","cefde9ca3df75625736fcf32d899e34dc88fab76c5323788654003a5ca8e8d69"],
 ["https://halsnaesdagblad.dk/article/frederiksvaerk-svommehal-faar-wellness-for-87-millioner-kr-74862","cbe271673cbdd3d763a61f1380f426103aab4d60ab1607c58db4dd086cb364dc"]
 ],
 amenities:{hotTub:"Kommunens aktuelle facilitetsoversigt og lokalavisens december 2026 rapportering om det særskilte renoveringsprojekt beskriver samme eksisterende bassinindretning med massagedyser i varmtvandsbassinet. Det nye wellnessområde er et besluttet fremtidigt projekt, ikke det nuværende tilbud."},
 amenityGuidance:{hotTub:"Den dokumenterede nuværende svømmehal ved Sportsvej 5C har svømme-, undervisnings-, varmtvands- og babybassin. Varmtvandsbassinet har integrerede massagedyser, men der er ikke et særskilt varmt spabad i denne bassinoversigt. Nyt wellnessområde er planlagt i forbindelse med renovering; tjek kommunens aktuelle driftsstatus."},
 absent:["hotTub"]
};
export const scopedFrederiksvaerk140Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishFrederiksvaerk140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedFrederiksvaerk140Tuples[row.sectionId])),danishFrederiksvaerk140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishFrederiksvaerk140(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishFrederiksvaerk140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishFrederiksvaerk140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedFrederiksvaerk140(section,review,source){
 const r=danishFrederiksvaerk140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishFrederiksvaerk140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
