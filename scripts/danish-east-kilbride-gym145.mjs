import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current same municipal operator connects the dedicated outdoor fitness
// site to East Kilbride Badet's ticket office. Installer confirms permanent
// public strength equipment opened December 2025, not a generic playground.
const row={
 sectionId:"dk-east-kilbride-badet",
 website:"https://www.eastkilbride.dk/",
 destination:["East Kilbride Badet","","151","East Kilbride Badet","Ballerup Idrætsby 32, 2750 Ballerup","indoor",false],
 poolNames:["50 m bassin","Varmtvandsbassin"],
 url:"https://ballerupidraetsby.dk/faciliteter/udendoers-traening-og-aktiviteter/",
 checkedAt:"2027-01-02T07:09:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://ballerupidraetsby.dk/faciliteter/udendoers-traening-og-aktiviteter/","a5ce6ce19bd1f3c79033eae12e532028df4c721105da294d8cdd9d691cdbf8e5"],
 ["https://outdoorgym.dk/ballerup-idraetspark-danmark/","20f367b3cade7d90c29147803d6bd69cda40309ba312e80bb275678cf2abb7d1"],
 ["https://ballerupidraetsby.dk/faciliteter/east-kilbride-badet/om-east-kilbride-badet/","a75903bf3979ca5f79bfb946aa69b4ad5cb6c4aafcbf75835017a53fcb50be8c"]
 ],
 amenities:{gym:"Ballerup Idrætsby beskriver det særskilte udendørs fitnessområde mellem Topdanmark Hallen og East Kilbride Badet og henviser til badets billetkontor for adgang til udstyrsskuret. Leverandøren dokumenterer et offentligt, gratis anlæg med faste styrketræningsmaskiner åbnet december 2025."},
 amenityGuidance:{gym:"Udendørs fitnessområde ved East Kilbride Badet, mellem badet og Topdanmark Hallen. De faste styrketræningsmaskiner er offentlige og gratis; den særskilte udstyrshytte kræver adgangsbrik, og aktuelle 2027-vilkår skal afklares med badets billetkontor. Det er ikke et indendørs motionscenter eller en ydelse inkluderet i svømmebilletten."},
 absent:[]
};
export const scopedEastKilbride145Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishEastKilbride145Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedEastKilbride145Tuples[row.sectionId])),danishEastKilbride145ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishEastKilbride145(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishEastKilbride145Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishEastKilbride145(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedEastKilbride145(section,review,source){
 const r=danishEastKilbride145Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.gym;
 if(current?.source||current?.available!=null)return false;
 section.amenities.gym={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishEastKilbride145ValidTo,guidance:r.amenityGuidance.gym};return true;
}
