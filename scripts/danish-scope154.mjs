import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const k="https://kildeskovshallen.gentofte.dk/",l="https://www.lubker.com/spa-wellness/",h="https://himmerlandresort.dk/aktiviteter/";
export const dkScope154=[
{sectionId:"dk-kildeskovshallen",website:k,directory:"https://svomning.dk/haller/",destination:["Kildeskovshallen","","157","Kildeskovshallen","Adolphsvej 25, 2820 Gentofte","indoor",false],location:[55.7466624,12.5514722],pools:[[[ "25 m bassin","lap",25,6],["Børnebassin","leisure",null,null],["Springbassin","diving",null,null]]],facts:["https://svomning.dk/haller/haller_info.php?id=68&tilf=111"],url:k+"svoemmehal/borger-med-handicap-under-renovering/",checkedAt:"2027-01-02T11:19:32.474Z",digest:"6b471e6d8eb6ca55660fa3e4ff6140b3ea8f10d7f8d6d42a0ade45a9145f1e61",field:"accessible",available:false,validTo:"2027-12-31",
proof:"Denne løsning kan dog kun benyttes af personer, der er gående og kan benytte de almindelige omklædningsfaciliteter.",
changing:{url:k+"svoemmehal/omklaedningsfaciliteter-i-svoemmehallen/",checkedAt:"2027-01-02T11:19:23.330Z",digest:"cee0f77f7d9dec712a9d8a3e3b80bdfd0091d636c4afce0d644c8d39a9902c7b"},
works:{url:k+"om-kildeskovshallen/renovering-af-kildeskovshallen/",checkedAt:"2027-01-02T11:19:23.650Z",digest:"3023dafcf967b54944bfccae8c22e239523babe9da1d79d96984c5fdf4d274b1"},
guidance:"Kildeskovshallens normale handicapindgang og handicapomklædning er lukket under renoveringen frem til ultimo december 2027. Hallen bekræfter, at den midlertidige løsning kun er for gående gæster med handicapkort, som kan benytte almindelig herre- eller dameomklædning. Den almindelige tilgængelige bade-/omklædningsadgang er ikke til rådighed i perioden; der er også færre handicapparkeringspladser. Kontakt hallen om dine konkrete behov og eventuelle ændringer."},
{sectionId:"dk-lubker",website:l+"dagspa/",directory:l+"dagspa/",destination:["Lübker Spa & Wellness","Lübker Golf & Spa Resort","706","Lübker Spa & Wellness","Lübker Allé 123, 8581 Nimtofte","mixed",true],seedReservationOnly:false,location:undefined,pools:[[],[["Boblebad","leisure",null,null],["Vildmarkskar","leisure",null,null]]],facts:[l+"dagspa/"],url:l+"fitness-holdtraening/",checkedAt:"2027-01-02T11:16:25.701Z",verifiedAt:"2027-01-02T11:17:00.949Z",digest:"49531a01c7a91d093da5b9c6c7bd924aac79e098a8d094c37fda35c32ad4a34d",field:"classes",available:true,validTo:"2027-03-31",
proof:"Nye holdforløb starter i uge 3 2027",
price:{url:l+"priser-tilbud/",checkedAt:"2027-01-02T11:16:25.763Z",digest:"c5373cad8c11ceea833e906500307e7a6b4637ee1277da6d3cec0518603b3fd9"},
terms:{url:"https://www.lubker.com/handelsbetingelser/holdtraening/",checkedAt:"2027-01-02T11:17:00.949Z",digest:"79bcf7f8d224706d646a4da05f170007e2a5c170c75cc4485957a07dde701c9b"},
guidance:"Lübker Square tilbyder særskilte instruktørledede vandhold som Aqua Stabilitet. Tilmeldingen til nye otteugers holdforløb i uge 3, 2027, er åbnet. Holdene kræver særskilt online tilmelding og betaling; de er ikke inkluderet i almindelig dagspa og foregår i Squares særskilte trænings-/badeprodukt. Bekræft ledig plads og præcis bassinafdeling hos Lübker."},
{sectionId:"dk-himmerland",website:h+"spa/",directory:h+"spa/",destination:["HimmerLand Spa & Wellness","HimmerLand","820","HimmerLand Spa & Wellness","Lars Larsens Vej 1, 9640 Farsø","mixed",false],location:undefined,pools:[[]],facts:[h+"spa/"],url:"https://himmerland.halbooking.dk/newlook/proc_liste.asp?type=216",checkedAt:"2027-01-02T11:16:59.811Z",digest:"d06694bd31488bbb1ba449c497a8aa4479ab3d481cf12072c9bc385ec9ec8e10",field:"classes",available:true,validTo:"2027-03-14",
proof:"Yoga med instruktør Man 15. feb 2027 10:00 - 11:00 Multihallen: Body & Mind",
owner:{url:h+"fitness/",checkedAt:"2027-01-02T11:16:26.476Z",digest:"84432b0e6d105f485b048f06842c62498d0b2bc7e4c531011fd1ffbc7396d387"},
guidance:"HimmerLands offentlige aktivitetsbooking viser særskilt bookbare hold med yoga-instruktør og funktionel træning i Multihallen på resortet, bl.a. datoer i februar 2027. Holdene er særskilte landaktiviteter i andre lokaler, ikke vandtræning i spaen og ikke inkluderet i en almindelig spabillet. Se aktuelle hold, ledige pladser, alderskrav og betaling i aktivitetsbookingen."}
];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const unknown=a=>a===undefined||same(a,{available:null});
function exact(s,r){return s.poolCount===undefined&&same(s.location,r.location)&&r.facts.includes(s.sources?.facts?.url)&&r.pools.some(p=>same(s.pools?.map(q=>[q.name,q.kind??null,q.length??null,q.lanes??null]),p));}
export function applyDkScope154(market,f,s,entry,time){
 const r=dkScope154.find(x=>x.sectionId===s.id),at=Date.parse(time);
 const pin=r&&r.seedReservationOnly===false&&!s.reservationOnly&&!entry?.section?.reservationOnly?[...r.destination.slice(0,6),false]:r?.destination;
 if(market!=="dk"||!r||!Number.isFinite(at)||at<Date.parse(r.verifiedAt??r.checkedAt)||local.format(new Date(at))>r.validTo||!isNordicReviewDestination(market,f,s,entry,{...r,destination:pin},time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r)||!unknown(s.amenities[r.field])||!unknown(entry.section.amenities[r.field]))return false;
 s.amenities[r.field]={available:r.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance};return true;
}
