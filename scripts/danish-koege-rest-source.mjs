import {load} from "cheerio";
import {createHash} from "node:crypto";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const koegeRestOwner="https://svoemmeland.dk/morskabsbassin.6524.aspx";
export const koegeRestPublisher="https://www.visitdenmark.dk/danmark/explore/koege-svoemmeland-gdk619875";
const ownerDigest="1404f35a9775725f08a40f146822baf2140b4b6a71313751274bf5ab67dddd94";
const publisherDigest="42a3040915be174a53c7a61e44f4291ecb6bafa60cae3357404556302ec5718d";
const publisherTitle="Køge Svømmeland|badeland|Køge|sjov|hygge|børn";
export const koegeRest={field:"relaxArea",url:"https://files.guidedanmark.org/files/473/199927_Svmmeland---Panorama.jpg",
 digest:"614b64acf744aa853dee2e821ecb9ca9e61136b42a837946a8f092306e8b5057",bytes:135084,
 proof:"Det produktkrediterede panoramabillede i VisitKøges aktuelle galleri viser en række liggestole på det tørre område ved badelandets bassiner."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

function visible($,n){
 return !$(n).closest(hidden).length&&!$(n).parents().addBack().toArray().some(x=>
  /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""));
}

// Current owner leisure-pool identity and directly bound official
// destination gallery, product-owner credit. The image shows a distinct
// row of reclining loungers; no claims about guaranteed furniture,
// ordinary admission, spa, or current opening are derived.
export function inspectKoegeRestPages(owner,publisher,url){
 if(url!==koegeRest.url)throw Error("Wrong Koege rest photo URL");
 const a=nordicPageFingerprint(owner,koegeRestOwner),b=nordicPageFingerprint(publisher,koegeRestPublisher);
 const $=load(owner),d=load(publisher);
 const photo=d(".swiper-slide picture img[src]").filter((_,n)=>d(n).attr("src")===url&&
   d(n).attr("alt")==="Køge Svømmeland"&&visible(d,n)&&
   d(n).closest(".swiper-slide").text().replace(/\s+/gu," ").includes("Foto: Produktejer"));
 if(a.canonical!==koegeRestOwner||a.title!=="Morskabsbassin"||a.headings.length!==0||
  !a.text.includes("vores 30 grader varme legebassin")||!a.text.includes("en vandkanon, en modstrømskanal")||
  b.canonical!=="https://www.visitkoege.dk/koege/planlaeg-din-tur/koege-svoemmeland-gdk619875"||
  b.title!==publisherTitle||b.headings.length!==1||b.headings[0]!=="Køge Svømmeland"||
  !b.text.includes("Ølbycenter 104, 4600 Køge")||
  $("base,head meta[http-equiv=refresh i]").length||d("base,head meta[http-equiv=refresh i]").length||photo.length!==1)
   throw Error("Changed Koege rest venue or photo attribution");
 return [a.digest,b.digest];
}

export async function readKoegeRest(url,fetchImpl=fetch){
 if(url!==koegeRest.url)throw Error("Wrong Koege rest photo URL");
 const [owner,publisher]=await Promise.all([fetchNordicSource(koegeRestOwner,{fetchImpl,retries:0}),fetchNordicSource(koegeRestPublisher,{fetchImpl,retries:0})]);
 const [a,b]=inspectKoegeRestPages(owner,publisher,url);
 if(a!==ownerDigest||b!==publisherDigest)throw Error("Changed Koege rest articles");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Koege rest photo unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Koege rest photo");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>koegeRest.bytes){await reader.cancel();throw Error("Changed Koege rest photo size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==koegeRest.bytes)throw Error("Changed Koege rest photo size");
 const bytes=Buffer.concat(chunks,total);
 if(createHash("sha256").update(bytes).digest("hex")!==koegeRest.digest)throw Error("Changed Koege rest photo");
 return bytes;
}
