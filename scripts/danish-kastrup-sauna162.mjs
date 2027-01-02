import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const site="https://www.taarnby.dk/oplevelser-havnen/",operator="https://taarnby.gomember.com/om-saunaen";
export const kastrupSauna162={sectionId:"dk-kastrup-lystbadehavns-sauna",website:site,url:operator,directory:site,
 destination:["Kastrup Lystbådehavns Sauna","Tårnby Kommune","185","Kastrup Lystbådehavns Sauna","Kastrup Lystbådehavn, 2770 Kastrup","mixed",true],
 checkedAt:"2027-01-02T14:37:18.907Z",digest:"41cc809eed97406e4411d261530e965c8f3844243ea53be0692c9268338efc8c",verifiedAt:"2027-01-02T14:42:00Z",
 articleFingerprint:"7c6056bb24831b23351e97eb5814aaad69465f6df2a063a9e282e946fa2a9091",
 municipal:{url:site,checkedAt:"2027-01-02T14:37:18.555Z",digest:"30e10184e88c039936ada112beb234a0bdd9ca6e3fdf17af1244647692a3837d"},
 opening:{url:"https://www.taarnbybladet.dk/i-dag-aabner-ny-sauna-paa-kastrup-lystbaadehavn/",published:"2026-11-03",checkedAt:"2027-01-02T14:37:18.585Z",digest:"9aa6f63d852475f41bbac14144db9571b727a4b5a730158108d36abfe3bacd3e"},
 photo:{url:"https://www-static.taarnbybladet.dk/wp-content/uploads/2026/11/sauna-indvendig-1.webp",sha256:"649d0d7746e2d07562d8982ca674a912bdad93de667ef2fd199c76efe3fd29a2",scope:"Opening municipal press-release photo depicts actual single cedar sauna room, stove, bench seating."},
 guidance:{gym:"Kommunens betalte tilbud på Kastrup Lystbådehavn er den afgrænsede sauna til 20 personer med bænke og opbevaring; der er en separat badebro ca. 15 m derfra. Der er ikke et motionscenter med træningsmaskiner i selve den bookede sauna. Dette siger ikke noget om andre faciliteter ved havnen.",hotTub:"Kommunens betalte tilbud på Kastrup Lystbådehavn er saunaen til 20 personer. Afkøling sker ved den særskilte badebro ud i Øresund, ca. 15 m væk. Et varmt spabad er ikke en del af den beskrevne saunakabine; havnen og andre tilbud i området er ikke omfattet."}};
const unknown=a=>a===undefined||same(a,{available:null});
function pin(s){return s.poolCount===undefined&&same(s.pools,[])&&s.sources?.facts?.url===site;}
export function applyKastrupSauna162(market,f,s,entry,time){
 const r=kastrupSauna162,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-04-30T22:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==site||entry.facility.directory!==site||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,guidance] of Object.entries(r.guidance))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-04-30",guidance};changed=true;}
 return changed;
}
