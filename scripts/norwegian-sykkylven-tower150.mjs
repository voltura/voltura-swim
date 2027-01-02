import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.sykkylven.kommune.no/tenester/kultur-idrett-og-friluftsliv/idrett-og-friluftsliv/idrettsanlegg/sykkylven-symjehall/";
export const sykkylvenTower150={
 sectionId:"no-sykkylven-svommehall",website,directory:"https://svom.no/svommehaller",
 destination:["Sykkylven Svømmehall","Sykkylven kommune","1528","Sykkylven Svømmehall","Kyrkjevegen 2","indoor",false],
 url:"https://www.sykkylven.kommune.no/_f/p1/i084cc6fc-0d3e-4901-84a0-fdb7725a9961/idrettsplan-2027-2032.pdf",
 checkedAt:"2027-01-02T09:32:40.970Z",articleCheckedAt:"2027-01-02T09:32:40.747Z",digest:"ccaeb53efb977fffff765d84d81e1fe44cc64c51c742d8b06077b8642a96695c",
 proof:"2026 workshop: Stupetårn is listed among missing activities; a proposed new pool with tower is separate from the operating 1969 hall.",
 operator:{url:website,checkedAt:"2027-01-02T09:32:40.970Z",digest:"85f1cfced05e05fa771ccd0d11de2bc67c9e12fbdfa4fd47c790080d887c1a42"},
 swimmingClub:{url:"https://silsymjing.no/bilder/",checkedAt:"2027-01-02T09:32:40.555Z",digest:"aa827b4f6f5db81f052d6544fc4fd3c5fae0ae2355c644e8a38f443bcec8b057",
 gallery:"Symjekurs i sykkylven symjehall",photos:[
 {url:"https://silsymjing.no/Userfiles/Upload/_thumbs/images/Modules/Gallery/2_D2C33B5D-AE0B-43E4-B734-8DD113990B05.JPG",bytes:17679,sha256:"059f2f4615517786e010fa8e511c95468bb26ab3c761a87ae5ccbbc6a6c749b0"},
 {url:"https://silsymjing.no/Userfiles/Upload/_thumbs/images/Modules/Gallery/2_D3A4EE82-B2EF-417B-8A79-F6CD9B5C7BA2.JPG",bytes:15567,sha256:"80f583a00cbd4cecbee870f35d0d4d66bc2959676e0d7c849b52e67f894a6464"},
 {url:"https://silsymjing.no/Userfiles/Upload/_thumbs/images/Modules/Gallery/2_IMG_0007.JPG",bytes:21219,sha256:"9b964e7611a2c748f7d783dce6f2b6d10dad4370b05eb1cfc926e66540bb3e4b"}
 ]},
 guidance:"Kommunens idrettsplan for 2027–2032 omtaler stupetårn som eit manglande tilbod i 2026 og viser til forslag om ny hall med tårn. Dagens symjehall frå 1969 er eit eige anlegg. Symjeklubben sine foto av bassenget understøttar at den eksisterande hallen ikkje har fast stupetårn. Dette seier ikkje noko om løyve til hopping eller stup frå bassengkanten. Ny kontroll seinast 30. juni 2027."
};
const unknown=v=>v===undefined||same(v,{available:null});
function exact(s){return same(s.location,[62.3941429,6.5883644])&&s.pools?.length<=1;}
export function applySykkylvenTower150(market,f,s,entry,time){
 const r=sykkylvenTower150,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||
 !exact(s)||!exact(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
