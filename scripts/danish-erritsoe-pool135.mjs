import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const website="https://eic.dk/svoemmehal-generelt/";
const alternate="https://eic.dk/svoemmehal-2/";
const url="https://www.billundhansen.dk/projekt/erritso-idraetscenter";
const destination=["Erritsø Idrætscenter","","607","Erritsø Idrætscenter","Krogsagervej 40, 7000 Fredericia","indoor",false];
const image="https://eic.dk/wp-content/uploads/elementor/thumbs/Sv%C3%B8mmehal-ny-lille-orhgyjcj4aykvc990ye50ye9ua94scbpdtxjbi7wzc.png";
const imageDigest="6cf34657902811320d24a9324e94c07cea896156583574a7c089d864c38135b1";
const pages=[
 [website,"65838471ff8b15b5c9f8e354a712a8ab08099df355e380714bef0fd29145d384"],
 [alternate,"576fc8e56fcaf2c52bd0f02e0e2c1734d3d06ebc843fd47143b1896454c8bd34"],
 ["https://www.defendereurope.com/en/references.aspx","797db07ac1cccbc2f69c5aea7aa4389d88db183454ece46dfdc390c48e63daf1"],
 [url,"068e6a8c40cc4af2b655060eba8059315526ce1ffd0d5498559082c32d8e7dee"]
];
// Both current operator articles describe the same 10×25 m basin and
// changing saunas. The ticket article explicitly enumerates guest access.
// Installed 2017 filter and complete later architect's expansion confirm
// the pool scope; current linked hall photo reviewed in memory (no raw
// image saved). Preserve the historical temperature conflict.
export const erritsoePool135Tuple=[...pages.map(x=>x[1]),imageDigest];
export const erritsoePool135Review={
 sectionId:"dk-erritsoe-idraetscenter",website,destination,url,checkedAt:"2027-01-02T02:50:00Z",
 digest:hash(JSON.stringify(erritsoePool135Tuple)),erritsoePool135:true,
 validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["hotTub"],
 amenities:{hotTub:"De to aktuelle operatørsider beskriver samme 10 × 25 meter bassin og saunaerne. Den almindelige svømmebillet giver adgang til bassinet og saunaerne. Operatørens aktuelle foto viser bassinrummet. Den installerende leverandør dokumenterer et system fra 2017, og arkitektens færdige senere ombygning dokumenterer en ny fælles ankomst med foyer og café samt tennis- og padelhaller, ikke en ny bassinbygning."},
 amenityGuidance:{hotTub:"Erritsø Idrætscenters dokumenterede almindelige svømmehal har 25-meterbassin og saunaer, men ikke et særskilt varmt spabad i det almindelige bassin- og badeområde. Andre afdelinger af idrætscentret er ikke omfattet; dette siger ikke noget om integrerede dyser eller driften på besøgsdagen."}
};
export async function readErritsoePool135(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Erritsø physical proof");
 const values=[];
 for(const [address,digest] of pages){
  const html=await fetchNordicSource(address,{fetchImpl,retries:0});
  if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed exact Erritsø visitor scope");
  if(address===alternate){
   const q=load(html);
   const hits=q("img[src]").filter((_,e)=>new URL(q(e).attr("src"),address).href===image&&!q(e).closest("[hidden],[aria-hidden=true i],template").length);
   if(hits.length!==1)throw Error("Changed exact Erritsø photo binding");
  }
  values.push(digest);
 }
 const response=await fetchSourceResponse(image,{headers:{accept:"image/png"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(response.status!==200||response.url!==image||response.redirected||response.headers.has("refresh")||(response.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!=="image/png"){await response.body?.cancel();throw Error("Unverified exact Erritsø pool image");}
 const bytes=await readSourceResponse(response,"bytes");
 if(bytes.length!==268602||hash(bytes)!==imageDigest)throw Error("Changed exact Erritsø pool image");
 return Buffer.from(JSON.stringify([...values,imageDigest]));
}
export function recordErritsoePool135(section,review,source,evaluatedAt=source.checkedAt){
 const r=erritsoePool135Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 if(section.poolCount!==undefined&&section.poolCount!==1)return false;
 if(!isDeepStrictEqual(section.pools?.map(p=>p.name),["25 m bassin"])||section.pools[0].length!==25)return false;
 if(!isDeepStrictEqual(section.amenities.hotTub,{available:null}))return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.hotTub};
 return true;
}
