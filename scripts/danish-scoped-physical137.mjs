import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
// Current complete municipal ordinary facilities, matched to the tenant's
// independently authored complete physical layout and actual 2024 installation.
// The club's layout predates opening; the current operator describes the same
// three bodies and partitioned 50 m pool, and the post-opening manager interview
// (28 May 2025, Aars.dk, digest 7849d42f5c31641da8a0c43e5f7bc4a1f9e11d7c6f57f424ee7cb272a13ab098)
// explicitly identifies the built child and therapy pools and limited repair works.
// Architect's project listing labels the diving area, not another current water body.
const row={
 sectionId:"dk-aars-svoemmehal",
 website:"https://www.svommecenter.vesthimmerland.dk/aabningstider-og-priser",
 destination:["Svømmecenter Vesthimmerland","Vesthimmerlands Kommune","820","Svømmecenter Vesthimmerland","Løgstørvej 65, 9600 Aars","indoor",false],
 poolNames:["Varmtvandsbassin","Svømmebassin (ofte delt i 23 og 25 m)","Børnebassin"],
 url:"https://aars-svommeklub.dk/svoemmecenter-vesthimmerland",
 checkedAt:"2027-01-02T03:30:00Z",
 validTo:"2027-04-30",
 pages:[
 ["https://www.svommecenter.vesthimmerland.dk/bassiner-og-faciliteter","c5fe88dcd9f294abed73703934167e9f62617075ad6f177f98d2fe75f1e5c576"],
 ["https://aars-svommeklub.dk/svoemmecenter-vesthimmerland","cc4a9215fba52ad5fcc0ad6c2d6862e6367e081488e0ff090fd51896bf74c24d"],
 ["https://www.jst.dk/cases","ed38dc890f67affa9b44832a64f63c16355a43e7a4583584ae46973bc3523506"]
 ],
 amenities:{hotTub:"Den aktuelle kommunale facilitetsoversigt gennemgår et opdelt 50-meterbassin, børnebassin og terapibassin samt saunaer. Svømmeklubbens uafhængige detaljerede oversigt over samme anlæg identificerer netop disse bassiner og en boblebænk ved varmtvandsbassinet. Den installerende vandbehandlingsleverandør dokumenterer det gennemførte anlæg i 2024. Efter åbningen blev børnebassinet og terapibassinet udtrykkeligt omtalt af centerlederen."},
 amenityGuidance:{hotTub:"I de dokumenterede almindelige indendørs badefaciliteter i Svømmecenter Vesthimmerland er der ikke et særskilt varmt spabad. Svømmeklubben beskriver en relaxbænk med bobler ved varmtvandsbassinet; det er ikke det samme som et særskilt spabad. Dette gælder de beskrevne bassiner i Aars, ikke fremtidige anlæg eller aktuelle driftsforhold."},
 absent:["hotTub"]
};
export const scopedPhysical137Tuples={[row.sectionId]:row.pages.map(p=>p[1])};
export const danishScopedPhysical137Reviews=[{sectionId:row.sectionId,website:row.website,destination:row.destination,poolNames:row.poolNames,url:row.url,absent:row.absent,amenities:row.amenities,amenityGuidance:row.amenityGuidance,checkedAt:row.checkedAt,digest:hash(JSON.stringify(scopedPhysical137Tuples[row.sectionId])),danishScopedPhysical137ValidTo:row.validTo,until:row.validTo+"T22:00:00Z"}];
export async function readDanishPhysical137(sectionId,url,fetchImpl=fetch){
 if(sectionId!==row.sectionId||url!==row.url)throw Error("Wrong physical source");
 const d=[];for(const [page,digest] of row.pages){
  if(nordicPageFingerprint(await fetchNordicSource(page,{fetchImpl,retries:0}),page).digest!==digest)throw Error("Changed exact physical source "+page);
  d.push(digest);
 }
 return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical137Readers=new Map([[row.sectionId,(url,fetchImpl)=>readDanishPhysical137(row.sectionId,url,fetchImpl)]]);
export function recordDanishScopedPhysical137(section,review,source){
 const r=danishScopedPhysical137Reviews[0];
 if(section.id!==r.sectionId||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 const current=section.amenities.hotTub;
 if(current?.source||current?.available!=null)return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical137ValidTo,guidance:r.amenityGuidance.hotTub};return true;
}
