import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.heydalur.is/";
export const heydalur156={
 sectionId:"is-heydalur",website,destination:["Heydalur","","4803","Heydalur","Mjóafirði, 401 Ísafirði (dreifbýli)","mixed",false],
 url:"https://www.heydalur.is/en/restaurant",checkedAt:"2027-01-02T12:02:59.477Z",digest:"88e3fa0b8f5b0ae7e8b1cbe491e1c2e9ea1d987441d8fb8c671c4e48214d76e8",
 pool:{url:"https://www.heydalur.is/en/activities",checkedAt:"2027-01-02T12:02:59.170Z",digest:"103b4253b88a902361edce210abb4c811ec7f9a8a560f1ebe4305ed23bead22d"},
 accommodation:{url:"https://www.heydalur.is/en/accommodation",checkedAt:"2027-01-02T12:02:58.871Z",digest:"b2d1c1e0684c8e4a33a53c27e6d6809dd0792a91ac33959ec4f0cb20f0363f26"},
 guidance:"Heydalur rekur veitingastað í gamla hlöðuhúsinu, nærri tjaldsvæðinu og á sama gististaðarsvæði og sundlaugin. Gisti- og tjaldgestir sem hafa aðgang að baðaðstöðu geta einnig keypt veitingar. Eigandi birtir matmálstíma 12:00–14:30 og 19:00–21:00. Veitingar eru aðskilin þjónusta, ekki innifaldar í baðaðgangi. Staðfestið opnun og bókun; ekki er staðfestur aðgangur almennra dagsgesta að sundlauginni."
};
const pin=s=>s.poolCount===undefined&&same(s.location,[65.8439566,-22.6800456])&&["https://heydalur.is/is/activities","https://laug.is/laug/heydalur"].includes(s.sources?.facts?.url)&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Sundlaug í gróðurhúsi","leisure",null],["Galtarhryggslaug (náttúrulaug)","leisure",null]]);
const unknown=a=>a===undefined||same(a,{available:null});
export function applyHeydalur156(market,f,s,entry,time){
 const r=heydalur156,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!=="https://laug.is/allar"||entry.facility.directory!==f.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.cafe)||!unknown(entry.section.amenities.cafe))return false;
 s.amenities.cafe={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
