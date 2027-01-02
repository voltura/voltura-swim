import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://adoarena.no/";
export const adoPublicCanteen134={
 sectionId:"no-ado-arena",website,url:"https://www.beredt.no/kantinedrift/amalie-skram/",checkedAt:"2027-01-02T02:26:07.488Z",
 sha256:"950bfae3c80b1965e98ce5fd08e43ca08b648a167545de314475704dac484343",
 entrance:{url:"https://adoarena.no/veibeskrivelse/",checkedAt:"2027-01-02T02:26:08.039Z",sha256:"ccd43bfdd452824970a314a0cbc236a04c95627713e8f49e009f3206bdf20cd8"},
 poolRules:{url:"https://adoarena.no/en/saftey-and-rules/",checkedAt:"2027-01-02T02:26:08.183Z",sha256:"a47de8a257b1afcec0ad86a03dfdc306b51ef3b3a83bca9aebc2c1af3ccc15b2"},
 destination:["AdO arena","AdO arena","4601","AdO arena","Lungegårdskaien 40, 5015 Bergen","indoor",false],
 location:[60.385,5.338],
 guidance:"Beredt driver kantinen ved Amalie Skram videregående skole og opplyser at den er åpen for alle. AdO arena bekrefter at skolen og badeanlegget ligger i samme bygg, med felles hovedinngang. Kantinen er et separat serveringstilbud, ikke inkludert i badebilletten eller en garanti for åpning samtidig med badet. Arenaens egne husregler omtaler dessuten kioskområdet ved resepsjonen. Avklar aktuelle åpningstider; ny kontroll senest 30. juni 2027."
};
export function applyAdoPublicCanteen134(market,f,s,entry,checkedAt){
 const r=adoPublicCanteen134,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.poolRules.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!=="https://badelandene.no/badeland/"||entry.facility.directory!==f.directory||
   s.amenities.cafe!==undefined&&!isDeepStrictEqual(s.amenities.cafe,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.cafe={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const l of [{title:"Beredt – offentlig tilgjengelig kantine",url:r.url},{title:"AdO arena – felles hovedinngang",url:r.entrance.url},{title:"AdO arena – husregler og kioskområde",url:r.poolRules.url}])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
