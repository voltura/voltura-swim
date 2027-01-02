import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const tariff="https://prod01.elementscloud.no/publikum/Documents/ShowDocument/4240c684-b214-40bc-b906-5b9b6056b7bc/81514/127208";
const protocol="https://prod01.elementscloud.no/publikum/Documents/ShowMeetingDocument/4240c684-b214-40bc-b906-5b9b6056b7bc/601/MP/2934";
const venues="https://www.hasvik.kommune.no/tjenester/idrett-og-friluft/idrettsanlegg";
const website="https://www.hasvik.kommune.no/nyheter/2026-12-11-bassenget-er-na-i-orden-og-har-apnet-igjen";
export const breivikRental130Receipts=[
 [tariff,265518,"45e517298e254998dbb6a1087d9c747b06b691bb34eefec880bab5cb75c5be93"],
 [protocol,207325,"1d59c1d5dea92fa78b77b2a0a4cf44633e51c982d968fea82a0c0f0371f6d256"]
];
const inventoryDigest="238a167a2812aae5516bb56aae2652efaf3efdefd2260f9f15b41d548fb7fbf7";
export const breivikRental130Tuple=[...breivikRental130Receipts.map(x=>x[2]),inventoryDigest];
const note="Hasvik kommunestyre vedtok leieprisene for 2027 den 17. desember 2026 (PS 81/26): sesongleie for privatpersoner, lag og grupper 2 020 kr per ukentlig booket bassengtime, medio september–medio mai; enkelttime 380 kr. Dette gjelder leie, ikke ordinær folkebadbillett eller tilgjengelighet.";
export const breivikRental130Links=[{title:"Vedtatt kommunalt gebyrregulativ 2027 (bassengleie)",url:tariff},{title:"Kommunestyrets vedtak 17. desember 2026 (PS 81/26)",url:protocol}];
export const norwegianBreivikRental130Review={
 sectionId:"no-breivikbotn-folkebad",website,destination:["Breivikbotn folkebad","Hasvik kommune","5616","Breivikbotn folkebad","Fjellveien 6, 9593 Breivikbotn","indoor",false],
 url:tariff,checkedAt:"2027-01-02T00:34:30Z",until:"2027-12-31T23:00:00Z",digest:hash(JSON.stringify(breivikRental130Tuple)),
 norwegianBreivikRental130:true,nota:note,amenities:{}
};
export async function readNorwegianBreivikRental130(url,fetchImpl=fetch){
 if(url!==tariff)throw Error("Wrong exact Hasvik adopted tariff");
 const tuple=[];
 for(const [address,size,digest] of breivikRental130Receipts){
   const response=await fetchSourceResponse(address,{signal:AbortSignal.timeout(16000)},(destination,options)=>fetchImpl(destination.href,options));
   if(!response.ok||!/^application\/pdf\b/iu.test(response.headers.get("content-type")??"")){await response.body?.cancel();throw Error("Unexpected Hasvik tariff PDF");}
   const bytes=Buffer.from(await readSourceResponse(response,"bytes"));
   if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed Hasvik adopted tariff or protocol");
   tuple.push(digest);
 }
 const html=await fetchNordicSource(venues,{fetchImpl,retries:0});
 if(reviewedArticleFingerprint(html,venues).digest!==inventoryDigest)throw Error("Changed Hasvik pool identity inventory");
 tuple.push(inventoryDigest);return Buffer.from(JSON.stringify(tuple));
}
export function recordNorwegianBreivikRental130(s,r,source,evaluatedAt=source.checkedAt){
 if(!isDeepStrictEqual(r,norwegianBreivikRental130Review)||s.id!==r.sectionId||s.name!==r.destination[3]||s.address!==r.destination[4]||s.website!==website||s.environment!=="indoor"||Boolean(s.reservationOnly)||source.url!==r.url||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||!(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||s.sources.visit?.url!==website||!Array.isArray(s.visit?.notes)||!Array.isArray(s.visit.links)||!s.visit.notes.some(x=>x.startsWith("Bassenget ligger ved Breivikbotn skole.")))return false;
 if(s.visit.notes.includes(note))return false;
 if(s.visit.notes.some(x=>/bassengleie|sesongleie|ukentlig booket bassengtime/iu.test(x)))return false;
 s.visit.notes=[...s.visit.notes,note];
 s.visit.links=[...s.visit.links,...breivikRental130Links.filter(x=>!s.visit.links.some(y=>y.url===x.url))];
 return true;
}
