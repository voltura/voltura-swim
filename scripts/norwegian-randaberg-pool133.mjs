import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const website="https://randaberghallen.no/";
const owner="https://randaberghallen.no/publikumsbading/";
const url="https://www.se-arkitektur.no/prosjekter/rehabilitering-svommebasseng";
const destination=["Randaberghallen","Randaberghallen","1127","Randaberghallen","Torvmyrveien 13, 4096 Randaberg","indoor",false];
// The architect's finished 2014 whole-hall project identifies the two
// existing basins and entire rehabilitation scope. Current public bath
// description identifies the same principal and child basins. No claim
// about integrated jets, other sports hall spaces or current operations.
export const randabergPool133Tuple=[
 "55c71f5a6728e17ef00cb348c5eb24d48d097c5f69c99b1c47b64570a5e022f6",
 "71b2e3444e96d99e094a4522a6bc534794159c2acffebdff4e08ebee33c821e9"
];
export const randabergPool133Review={
 sectionId:"no-randaberghallen",website,destination,url,checkedAt:"2027-01-02T02:11:00Z",
 digest:hash(JSON.stringify(randabergPool133Tuple)),randabergPool133:true,
 validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["hotTub"],
 amenities:{hotTub:"Randaberghallens aktuelle publikumsbeskrivelse omfatter hovedbassenget på 25 meter og barnebassenget. Se arkitekturs fullførte rehabilitering av den samme svømmehallen dokumenterer 25- og 10-metersbassengene og stupefasilitetene."},
 amenityGuidance:{hotTub:"I det dokumenterte ordinære publikumsbadet i Randaberghallen er det hovedbasseng og barnebasseng, men ikke et separat varmt boblekar. Opplysningen gjelder svømmehallen, ikke andre avdelinger eller eventuelle integrerte dyser. Ingen garanti for drift på besøksdagen."}
};
export async function readRandabergPool133(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Randaberg physical proof");
 const values=[];
 for(const [address,digest] of [[owner,randabergPool133Tuple[0]],[url,randabergPool133Tuple[1]]]){
   const html=await fetchNordicSource(address,{fetchImpl,retries:0});
   if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed exact Randaberg pool scope");
   values.push(digest);
 }
 return Buffer.from(JSON.stringify(values));
}
export function recordRandabergPool133(section,review,source,evaluatedAt=source.checkedAt){
 const r=randabergPool133Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 if(section.poolCount!==undefined&&!([2].includes(section.poolCount)))return false;
 if(section.pools?.length&&(!isDeepStrictEqual(section.pools.map(p=>p.name),["Hovedbasseng","Barnebasseng"])||section.pools[0].length!==25))return false;
 const a=section.amenities.hotTub;
 if(!isDeepStrictEqual(a,{available:null}))return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.hotTub};
 return true;
}
