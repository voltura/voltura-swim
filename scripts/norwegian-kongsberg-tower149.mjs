import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall";
export const kongsbergTower149={
 sectionId:"no-kongsberg-svommehall",website,directory:website,
 destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],
 location:[59.6715924,9.6420318],
 url:website,checkedAt:"2027-01-02T09:12:35.305Z",articleCheckedAt:"2027-01-02T09:12:35.119Z",digest:"7537d2a9d6f4b35c5c40d8da14dafbbcf11b673702e5128b38658bee2bedcc46",
 proof:"Bassenget er på 12,5 x 25 meter.",
 operatorControl:{url:"https://prokomsaas.blob.core.windows.net/bookup/Clients/client-11120/Kongsberg%20Idretts-%20og%20sv%C3%B8mmehall%20-%20Hefte%20for%20internkontroll.%20%28feb%202024%29_3e2ef9.pdf",checkedAt:"2027-01-02T09:12:08.301Z",digest:"a716f57b83fac33f26c5dbf15ca0f8a89dc73a736be9427b8d8fab3c6e6b6162",bytes:216753},
 plan:{url:"https://livetiming.medley.no/ltdok/lt3549/Arealplan%20Kongsberg%20Idretts-%20og%20%20Sv%C3%B8mmehall.pdf",checkedAt:"2027-01-02T09:12:08.434Z",digest:"d2981582468f199743578c9335b16cbab7644b6db64c944118e97b28ea268b20",bytes:564996,pages:[2,3]},
 tourism:{url:"https://www.kongsberg.no/aktivitet/svommehallen/",checkedAt:"2027-01-02T09:12:07.995Z",digest:"6d701842fde600dd3d7b351735dbc5515ad86b7f34a2ff2fbc5b202fa04dcb4f"},
 gallery:[
  {url:"https://res.cloudinary.com/ssp/image/fetch/c_fill,w_1200,ar_16:9,g_auto:subject/c_limit,w_1200/https://aimblob.blob.core.windows.net/aimfiles/b354924b-3325-4a4e-8fc7-04702f0d34c6.jpg",bytes:288120,sha256:"4fb029bfe85c747cea618add0be84f750fd8f7c7c6deb513174717869b1bcee8"},
  {url:"https://www.kongsberg.no/wp-content/uploads/2020/01/sv%C3%B8mmehallen.jpg",bytes:355541,sha256:"1f807100e461df57a9c5780799fcab4b346d5eb53f9c34659013ffed9d7faa19"}
 ],
 guidance:"Kommunen dokumenterer eitt 12,5 x 25 m basseng ved Glabak 14. Den aktuelle kommunale bassengfotoet og den uavhengige reiselivssida viser den same låge hallen med startpallar, utan fast heva stupetårn. Svømmeklubben sin arealplan for bassenget og kommunens internkontrollfoto stadfestar bassengrommet. Startpallar er ikkje stupetårn. Dette seier ikkje kva stuping som er tillate eller om dagens drift. Ny kontroll seinast 30. juni 2027."
};
function exact(s){
 const p=s.pools?.[0];
 return s.poolCount===undefined&&s.pools?.length===1&&p.name==="Svømmebasseng"&&p.kind==="lap"&&p.length===25&&p.width===12.5&&same(s.sources?.poolMeasurements,{url:website,checkedAt:"2026-12-31T10:10:00.000Z"});
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyKongsbergTower149(market,f,s,entry,time){
 const r=kongsbergTower149,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   !exact(s)||!exact(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
