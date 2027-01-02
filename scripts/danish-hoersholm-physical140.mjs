import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Post-renovation municipal pool overview and independent onsite audit
// describe the same partitioned 50 m pool and the child/warm water facilities.
const row={
 sectionId:"dk-hoersholm-svoemmehal",
 website:"https://idraetsparken.horsholm.dk/svoemmehallen",
 destination:["Hørsholm Svømmehal","Hørsholm Kommune","223","Hørsholm Svømmehal","Stadionalle 11, 2960 Rungsted Kyst","indoor",false],
 poolNames:["25-meterbassin","50-meterbassin","Udspringsbassin","Børnebassin","Babybassin"],
 url:"https://godadgang.dk/faktaark/hoersholm-svoemmehal-10936",
 checkedAt:"2027-01-02T04:56:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://idraetsparken.horsholm.dk/svoemmehallen/svoemmebaneoversigt","82c8ae04c0c45bbd3bc9b621193826420473c84e2088ca85433b32b5aa9fe732"],
 ["https://godadgang.dk/faktaark/hoersholm-svoemmehal-10936","7c660c4f0b11dc514ce0e254bced0d6eceee1f3dcdb8f73b9587669dad5c6981"],
 ["https://godadgang.dk/faktaark/hoersholm-svoemmehal-10937","56a233d5c1ed10c25747ef685e9e9a2b146bab613a9c340c85fe94ae09f6ca4d"],
 ["https://www.horsholm.dk/nyhed/fra-renovering-til-rekreation-kom-og-oplev-genaabningen-af-din-svoemmehal","4c8c913118a2777f7b1c53164ac996f66784510f9679de375002fbb0d8dfd6de"]
 ],
 amenities:{hotTub:"Hørsholm Kommunes aktuelle bassinoversigt og God Adgangs konkrete bygningsregistrering beskriver de samme badefaciliteter med 50 m bassin, der kan opdeles i mindre afsnit, børne- og varmtvandsbassin. Kommunen har dokumenteret genåbningen efter renoveringen."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige Hørsholm Svømmehal har 50 m bassin med skiftende opdeling samt børne- og varmtvandsfaciliteter, men ikke et særskilt varmt spabad i denne bassinoversigt. Sauna og dampbad er andre tilbud; tjek kommunens aktuelle adgang."},
 absent:["hotTub"]
};
export const scopedHoersholm140Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishHoersholm140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedHoersholm140Tuples[row.sectionId])),danishHoersholm140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishHoersholm140(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishHoersholm140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishHoersholm140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedHoersholm140(section,review,source){
 const r=danishHoersholm140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishHoersholm140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
