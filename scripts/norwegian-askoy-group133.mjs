import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://askoyhallene.no/arenaer/askoy-arena/";
export const askoyGroup133={
 sectionId:"no-askoy-arena",website,url:"https://askoy.frivilligsentraler.no/hendelse?Id=2809883&svomming=",
 checkedAt:"2027-01-02T02:06:01.216Z",sha256:"65e6b0924c7e17a9af51a5c9ebc2c78d40b482157e12b1dc93912981e4979626",
 municipality:{url:"https://askoy.kommune.no/aktuelt/gratis-svomming-hver-mandag-i-askoy-arena",checkedAt:"2027-01-01T22:58:17.791Z"},
 destination:["Askøy Arena","Askøyhallene KF","4627","Askøy Arena","Søre Myrane 12, 5300 Kleppestø","indoor",false],
 location:[60.415561245378164,5.221345952287781],
 guidance:"Askøy Frivilligsentraler oppgir organisert svømmetrening i Askøy Arena på mandager kl. 13.45–15.00, med trenere tilgjengelige hele økten, i samarbeid med Origo Askøy. Første daterte 2027-økt er 4. januar. Du må være svømmedyktig; ingen svømmeopplæring. Avklar oppmøte, vilkår og neste økt med arrangøren; tilbudet er ikke ordinær publikumsbadetid. Ny kontroll senest 31. mars 2027."
};
export function applyAskoyGroup133(market,f,s,entry,checkedAt){
 const r=askoyGroup133,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse("2027-01-03T23:00:00Z")||at>=Date.parse("2027-03-31T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!=="https://askoyhallene.no/kontakt/"||entry.facility.directory!==f.directory||
   !isDeepStrictEqual(s.amenities.classes,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validFrom:"2027-01-04",validTo:"2027-03-31",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Askøy Frivilligsentraler – organisert svømmetrening",url:r.url});
 return true;
}
