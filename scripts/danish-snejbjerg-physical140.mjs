import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Whole ordinary hall rental describes its single pool and equipped sauna.
const row={
 sectionId:"dk-snejbjerg-svoemmehal",
 website:"https://www.snejbjergsvoemmehal.dk/",
 destination:["Snejbjerg Svømmehal","","657","Snejbjerg Svømmehal","Skolesvinget 1, 7400 Herning","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://www.snejbjergsvoemmehal.dk/privat-arrangement/",
 checkedAt:"2027-01-02T04:46:00Z",
 validTo:"2027-04-30",
 pages:[
 ["https://www.snejbjergsvoemmehal.dk/privat-arrangement/","f27f3b13cff8525ec537cb200b6c51bb34a810a6a0244c0027bb00a072c6386b"],
 ["https://snejbjergsgi.dk/svoemning/svomning/lej-svoemmehallen/","efbe6b0c617a32c3a2789faad435cb72993f9e9c1c9074309a159bef360a1a79"],
 ["https://livredderklubmidtjylland.dk/boernelivredderstaevne-herning-7-november/","9a930104cbbbe8b97457367dbba5f471dabbe6cbe15342129ecccd9b3d492b48"],
 ["https://snejbjergsgi.dk/svoemning/category/ssgi/","914c3399841ea780dd36f81c7f3500af767133fc46860eaee832dafc4aee8ed2"]
 ],
 amenities:{hotTub:"Hallen og svømmeklubben beskriver udlejning af hele svømmehallen med ét bassin og sauna. Livredderklubbens aktuelle dokumentation bekræfter det samme 25 m bassin, og svømmeklubbens energiprojekt omhandler hallens bassindække."},
 amenityGuidance:{hotTub:"Snejbjerg Svømmehals dokumenterede almindelige badefaciliteter omfatter ét 25 m bassin og sauna, ikke et særskilt varmt spabad. Den private udlejning er midlertidigt lukket; se svømmehallens aktuelle oplysninger om offentlig adgang."},
 absent:["hotTub"]
};
export const scopedSnejbjerg140Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishSnejbjerg140Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedSnejbjerg140Tuples[row.sectionId])),danishSnejbjerg140ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishSnejbjerg140(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishSnejbjerg140Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishSnejbjerg140(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedSnejbjerg140(section,review,source){
 const r=danishSnejbjerg140Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishSnejbjerg140ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
