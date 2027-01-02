import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current explicit full ordinary aquatic room and new 2027 rental inventory,
// independently corroborated by the former public operator's actual 2019
// management report (Vordingborg.in, 10 September 2019, digest
// a7ae17aab26b7eaaebd5546e25a923fb6c8716d60c1fa42d993aa7ccb0952e75)
// documenting the existing single basin and separate Japanese extension model.
// The 2026 independent tenant's current published facility overview identifies
// the same large pool; the school's separate project article still describes a wish.
const row={
 sectionId:"dk-bosei-svoemmehal",
 website:"https://www.bosei.dk/om-bosei/offentlig-svomning/",
 destination:["Bosei Svømmehal","","390","Bosei Svømmehal","Evensølundvej 5, 4720 Præstø","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://www.bosei.dk/udlejning-2/japansk-bad/",
 checkedAt:"2027-01-02T03:51:00Z",
 validTo:"2027-04-30",
 pages:[
 ["https://www.bosei.dk/om-bosei/offentlig-svomning/","426ac67ebd7d3357e402cf2bd97f998657ae398d5b1a5a13918f4bdd3992a33e"],
 ["https://www.bosei.dk/udlejning-og-events/","afeef61adbc7acc1ea786391eef27dc0ac7ed8d58df0cd4664536f48260bf521"],
 ["https://www.bosei.dk/udlejning-2/japansk-bad/","8441d564ec5bc7ce52ffdacd08dd49abc72da6d6d27ba94b9f0973f0ca704f58"],
 ["https://elstudio.dk/en/program","68b1df56d4f5ffc4b710054e3d4160603a85e38a92a3fa374823f9ff6a664f12"]
 ],
 amenities:{hotTub:"Den aktuelle offentlige svømmehalsbeskrivelse og højskolens nye udlejningsoversigt med 2027-priser identificerer et enkelt 25-meterbassin, fuldt svømmeudstyr og sauna i begge omklædningsrum. Den tidligere offentlige driftsleders konkrete 2019-beretning beskriver det særskilte japanske varmebassin som en fremtidig tilbygning; den aktuelle projektside beskriver stadig en vision. En uafhængig lejrarrangør identificerer samme store svømmebassin."},
 amenityGuidance:{hotTub:"Den almindelige dokumenterede indendørs svømmehal ved Bosei har ét 25-meterbassin og saunaer, ikke et særskilt varmt spabad. Den særskilt beskrevne japanske udvidelse er en vision og ikke et bekræftet nuværende gæstetilbud. Dette siger ikke noget om fremtidige anlæg, andre steder på højskolen eller aktuelle driftsforhold."},
 absent:["hotTub"]
};
export const scopedBosei137Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishBosei137Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedBosei137Tuples[row.sectionId])),danishBosei137ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishBosei137(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishBosei137Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishBosei137(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedBosei137(section,review,source){
 const r=danishBosei137Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishBosei137ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
