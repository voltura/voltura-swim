import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Municipal owner currently enumerates all ordinary aquatic facilities;
// the independent destination describes the same complete three basins.
// Nordborg's other warm pool is explicitly a separate location.
const row={
 sectionId:"dk-humlehoej-svoemmehal",
 website:"https://sonderborg.dk/kultur/svoemmehal/",
 destination:["Humlehøj Svømmehal","Sønderborg Kommune","540","Humlehøj Svømmehal","Stråbjergvej 1, 6400 Sønderborg","indoor",false],
 poolNames:["25 m bassin"],
 url:"https://www.sks-svoem.dk/lokationer",
 checkedAt:"2027-01-02T04:23:00Z",
 validTo:"2027-06-30",
 pages:[
 ["https://sonderborg.dk/kultur/svoemmehal/","0aaaba22ae2153c428d930a03424ab7e5a67cbf5cdd0c60e23e438517f4aaddf"],
 ["https://www.visitsonderjylland.dk/turist/planlaeg-din-ferie/humlehoej-hallen-gdk611222","34c075a15f7ce033e139e324fe10a9779df805e62fd818a7406dbbfd82ad0896"],
 ["https://www.sks-svoem.dk/lokationer","fcf5f36787e4b446bc62e4416c2256f2121f648e80f3efe219716dc28756e2ef"]
 ],
 amenities:{hotTub:"Sønderborgs aktuelle facilitetsoversigt og Destination Sønderjylland beskriver de samme tre bassiner i Humlehøj Svømmehal, samt sauna og handicaplift. Svømmeklubben Sønderborg viser aktuelt svømme- og undervisningsbassinerne på samme adresse."},
 amenityGuidance:{hotTub:"Den dokumenterede almindelige Humlehøj Svømmehal ved Stråbjergvej 1 har svømmebassin, varmtvandsbassin og børnebassin, ikke et særskilt varmt spabad. Varmtvandsbassinet og saunaerne er eksisterende særskilte tilbud. Nordborgs varmtvandsbassin ligger et andet sted. Tjek den aktuelle åbningstid."},
 absent:["hotTub"]
};
export const scopedHumlehoej139Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishHumlehoej139Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedHumlehoej139Tuples[row.sectionId])),danishHumlehoej139ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishHumlehoej139(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishHumlehoej139Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishHumlehoej139(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedHumlehoej139(section,review,source){
 const r=danishHumlehoej139Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishHumlehoej139ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
