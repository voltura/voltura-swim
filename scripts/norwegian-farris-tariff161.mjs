import {isDeepStrictEqual as same} from "node:util";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const url="https://farrisbad.no/en/day-packages";
export const farris161={
 id:"no-farris-bad",url,checkedAt:"2027-01-02T14:30:45.488Z",
 digest:"78012d81ef37a9e061ed2d79b9f6c4cd214328705821690602647baefc2d52cf",
 rawDigest:"a8851575a5ab0eb40990e3f6e3f7e300a46fd9412289f6ec0caf2f691227428a",
 destination:["Farris Bad Spa","Farris Bad","3909","Farris Bad Spa","Fritzøe Brygge 2, 3264 Larvik","indoor",true],
 location:[59.049709641063416,10.019720843104809],
 previous:{title:"Priser og billetter",scope:"Dagpakker · fra-priser per person",prices:["Evening Spa fra 595 kr · Lunch & Spa fra 895 kr · Premium Day Spa fra 995 kr"],terms:["Aldersgrensen i spaet er 16 år."]},
 offer:{title:"Priser og billetter",scope:"Dagpakker · fra-priser per person",
  prices:["Evening Spa fra 595 kr","Lunch & Spa fra 895 kr","Premium Day Spa fra 995 kr","Bachelorette Spa fra 1 045 kr","Din dag i spa fra 1 995 kr"],
  terms:["Aldersgrensen i spaet er 16 år.","Bachelorette Spa inkluderer lunsj og spa kl. 12–16.","Din dag i spa: søn–fre kl. 08–16 på forespørsel, med lunsj og valgfri 50 minutters behandling.","Prisene er annonserte fra-priser, ikke bekreftet kapasitet."]}
};
// Official English day-packages article read natively Jan 2; the still
// displayed November/December campaign is explicitly excluded. Norwegian
// owner day-package page independently lists all five standing from-prices.
export function matchFarrisOffer161(s,o){
 const a=s.admission?.[0];
 return s.id===farris161.id&&s.website===url&&s.reservationOnly===true&&same(s.location,farris161.location)&&s.admission.length===1&&
 Number.isFinite(Date.parse(a.checkedAt))&&same(a,{url,checkedAt:a.checkedAt,...o});
}
export function matchFarrisVenue161(f,s){
 return f.id===farris161.id&&f.directory===url&&f.sections.length===1&&f.sections[0]===s&&
 matchesNordicReviewPin(f,s,farris161.destination)&&[farris161.previous,farris161.offer].some(o=>matchFarrisOffer161(s,o));
}
export function applyFarris161Receipt(candidate,seed,checkedAt){
 const r=farris161,at=Date.parse(checkedAt);
 if(candidate.market!=="no"||seed?.market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at-Date.parse(r.checkedAt)>12*3600000)return false;
 const a=candidate.facilities.find(f=>f.id===r.id),b=seed.facilities.find(f=>f.id===r.id);
 if(!a||!b||!matchFarrisVenue161(a,a.sections[0])||!matchFarrisVenue161(b,b.sections[0]))return false;
 const s=a.sections[0];
 if(!matchFarrisOffer161(s,r.previous)||Date.parse(s.admission[0].checkedAt)>Date.parse(r.checkedAt))return false;
 s.admission=[{url,checkedAt:r.checkedAt,...structuredClone(r.offer)}];
 return true;
}
