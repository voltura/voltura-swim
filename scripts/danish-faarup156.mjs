import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const host="https://www.faarupsommerland.dk/",website=host+"billetter-og-priser/",aquapark=host+"planlaeg/aquaparken/";
export const faarup156={
 sectionId:"dk-faarup-sommerland",website,destination:["Fårup Sommerland Aquapark","Fårup Sommerland","849","Fårup Sommerland Aquapark","Pirupvejen 147, 9492 Blokhus","outdoor",false],
 url:aquapark,checkedAt:"2027-01-02T12:15:48.767Z",digest:"d04e16ee0a48dabad62077220833b7560a2e458b069044cf58524ff6353b4952",verifiedAt:"2027-01-02T12:17:30Z",
 map:{url:host+"planlaeg/oversigtskort/",checkedAt:"2027-01-02T12:15:48.676Z",digest:"6c12a6977f734351e0feb89b76fe106ca7c1d110713575115031ac2c05401d2a",imagePath:host+"media/q0sjambq/kort2025.png",derivativeWidth:1900,sha256:"997af1893d29a90436bd600066d9d151804a993a36bf61dd56c218471bad1a86"},
 gallery:[
 {url:host+"media/m3yjy4eb/aquaparken_drone_1_2026.jpg",bytes:4818336,sha256:"e038379235c5c39df2aff5ffd486b05e7091487e674a1a8c5c48be5d7e38b8f2"},
 {url:host+"media/113hucbz/aquaparken_drone_2_2026.jpg",bytes:4882526,sha256:"b18f86bd7a52e0d822d9412e9d4d43d7a9f2e7dba27b441875a694468c29e383"}
 ],
 guidance:"Fårup Sommerlands egen komplette Aquapark-oversigt, oversigtskort og to luftfotos fra 2026 viser alle de dokumenterede vandattraktioner. De høje platforme hører til vandrutsjebaner; der er ikke et særskilt fast udspringstårn. Oplysningen gælder Aquaparken, ikke andre forlystelser i parken, og er ikke tilladelse til at hoppe eller dykke."
};
const pin=s=>s.location===undefined&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(same(s.pools,[])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Bølgebassinet","leisure",null]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applyFaarup156(market,f,s,entry,time){
 const r=faarup156,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==website||entry.facility.directory!==website||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
