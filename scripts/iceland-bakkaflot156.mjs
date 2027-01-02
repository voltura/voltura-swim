import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://bakkaflot.is/gisting/",directory="https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/bakkaflot-travel-service";
export const bakkaflot156={
 sectionId:"is-bakkaflot",website,directory,destination:["Sundlaugin á Bakkaflöt","Ferðaþjónustan Bakkaflöt","5716","Sundlaugin á Bakkaflöt","Bakkaflöt, 560 Varmahlíð","outdoor",false],
 url:"https://www.visiticeland.com/things-to-do/bakkaflot-travel-service/",checkedAt:"2027-01-02T12:06:37.130Z",digest:"d8e2d0e26f1e26d5a598845c7d3c75e3c63176a73a058eeff7f2dd9f10575fbd",
 owner:{url:website,checkedAt:"2027-01-02T12:03:00.054Z",digest:"fb704a45eb4669b7d6ce65afab98e6c5e3289b03ae40cbe04bb236fdd8edc0a3"},
 image:{url:"https://res.cloudinary.com/itb-database/image/upload/s--sCgmQCob--/c_limit,f_auto,q_auto:eco,w_2560/v1/ServiceProviders/Bakkaflot_Visit_Iceland_original_photos",sha256:"ce7e54c310279d7f004e83a279479494f93f3af58d0517b86cc326ef7ead9b33",scope:"Actual fenced pool deck with dedicated chairs beside the outdoor hot tubs, lower right photograph."},
 guidance:"Mynd af afmörkuðu sundlaugarsvæði Bakkaflatar á vef Visit Iceland sýnir sérstaka stóla á útisvæðinu við sundlaugina og heita pottana. Þetta er útihvíldaraðstaða á gististaðnum, ekki staðfest sérstakt hvíldarherbergi eða tryggð laus sæti. Gististaðurinn er lokaður til 14. mars 2027; staðfestið opnun og aðgang að sundlaugarsvæðinu fyrir heimsókn."
};
const pin=s=>s.poolCount===undefined&&same(s.location,[65.46368611111112,-19.345368055555554])&&s.sources?.visit?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Lítil útisundlaug","leisure",null]])&&s.amenities.hotTub?.available===true&&s.amenities.hotTub.source?.url===website;
const unknown=a=>a===undefined||same(a,{available:null});
export function applyBakkaflot156(market,f,s,entry,time){
 const r=bakkaflot156,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.relaxArea)||!unknown(entry.section.amenities.relaxArea))return false;
 s.amenities.relaxArea={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};return true;
}
