import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const owner="https://nordnessjobad.no/";
const installer="https://www.sandvikplay.no/referanser/referanserdetail/10292";
const pages=[
 [installer,"43b46aac0d439f166046ea2d494c2978ed51b07ae81c384f375640c13d1ca9f6"],
 ["https://www.visitbergen.com/ting-a-gjore/nordnes-sjobad-p5669873","4c88d6736a0c87e8425e8f0ec6c3888677518aa0030cd8a0ecb8a0f567003332"],
 ["https://nordnessjobad.no/nyheter/vinterbading/","4af7772e25a1b852cf62d3f1af137be9d9fdd37e6693a29c76df3fd23865c87e"]
];
export const nordnesGym131Tuple=pages.map(x=>x[1]);
const validTo="2027-06-30";
const guidance="Utendørs treningsområde med egenvekts- og treningsapparater, omtalt som Pletten i sjøbadets tidligere egen informasjon. Installatøren beskriver leveransen til Nordnes Sjøbad; Visit Bergen oppgir fortsatt utetreningsområde. Avklar aktuell bruk, tilgang og vilkår med sjøbadet. Ikke innendørs treningssenter eller bekreftet inkludert i badebilletten.";
export const nordnesGym131Review={
 sectionId:"no-nordnes-sjobad",website:owner,destination:["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],
 url:installer,checkedAt:"2027-01-02T00:51:00Z",until:"2027-06-30T22:00:00Z",digest:hash(JSON.stringify(nordnesGym131Tuple)),
 nordnesGym131:true,validTo,amenities:{gym:"Sandvik Play dokumenterer leverte egenvekts- og treningsapparater til Nordnes Sjøbad. Visit Bergen oppgir utetreningsområde i den nåværende oppføringen; sjøbadets egen historiske vinterinformasjon navngir eget område Pletten."},
 amenityGuidance:{gym:guidance}
};
export async function readNordnesGym131(url,fetchImpl=fetch){
 if(url!==installer)throw Error("Wrong exact Nordnes exercise project");
 const tuple=[];
 for(const [address,digest] of pages){
   const html=await fetchNordicSource(address,{fetchImpl,retries:0});
   if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed Nordnes exercise source");
   tuple.push(digest);
 }
 return Buffer.from(JSON.stringify(tuple));
}
export function recordNordnesGym131(s,r,source,evaluatedAt=source.checkedAt){
 if(!isDeepStrictEqual(r,nordnesGym131Review)||s.id!==r.sectionId||s.name!==r.destination[3]||s.address!==r.destination[4]||s.website!==owner||s.environment!=="outdoor"||!s.outdoorStatusRequired||Boolean(s.reservationOnly)||s.nonPublicAccess||source.url!==r.url||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||!(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||s.amenities.gym?.available!=null||s.amenities.gym?.source)return false;
 s.amenities.gym={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo,guidance};return true;
}
