import {load} from "cheerio";
import {createHash} from "node:crypto";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const hillerodTowerOwner="https://hillerodsvommehal.dk/om-svommehallen/";
export const hillerodTowerPublisher="https://www.visitnordsjaelland.dk/nordsjaelland/det-sker/hilleroed-svoemmehal-svoemning-og-velvaere-i-hjertet-af-nordsjaelland-gdk620553";
const ownerDigest="61cc7d871fe0d08a731a1eac48df56600dbf701a151e80c270fc90d38f25e273";
const publisherDigest="edb3716ca49c5a0a007b1c75898fea2174f5ad0f77c93a2d761a66a820e6149b";
const publisherTitle="Hillerød Svømmehal | Svømning og velvære i hjertet af Nordsjælland";
export const hillerodTower={field:"divingTower",url:"https://files.guidedanmark.org/files/408/207838_Hilsvom5.jpg",
 digest:"54dc87ee918eceb3907ead7f94de4397b07c5c3d2c7971971df13a86b4bbc13f",bytes:602118,
 proof:"FrederiksborgCentrets billede i VisitNordsjællands aktuelle galleri viser en fast udspringsplatform med bærende konstruktion og rækværk ved springbassinet, særskilt fra vipperne."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

function visible($,n){
 return !$(n).closest(hidden).length&&!$(n).parents().addBack().toArray().some(x=>
  /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""));
}

// The exact current owner article describes the spring basin and vipper;
// the owner-credited linked gallery supplements it with physical evidence
// of a rigid tower platform. No height or operating status is derived.
export function inspectHillerodTowerPages(owner,publisher,url){
 if(url!==hillerodTower.url)throw Error("Wrong Hillerod tower photo URL");
 const a=nordicPageFingerprint(owner,hillerodTowerOwner),b=nordicPageFingerprint(publisher,hillerodTowerPublisher);
 const $=load(owner),d=load(publisher);
 const photo=d(".swiper-slide picture img[src]").filter((_,n)=>d(n).attr("src")===url&&
   d(n).attr("alt")===publisherTitle&&visible(d,n)&&
   d(n).closest(".swiper-slide").text().replace(/\s+/gu," ").includes("© FrederiksborgCentretFoto: VisitNordsjælland"));
 if(a.canonical!=="http://hillerodsvommehal.dk/om-svommehallen/"||a.title!=="Om svømmehallen - Hillerød Svømmehal"||
  a.headings.length!==1||a.headings[0]!=="Om svømmehallen"||!a.text.includes("Springbassin med en vanddybde på 4 m.")||
  !a.text.includes("tre vipper på henholdsvis 1, 3 og 5 meter")||
  b.canonical!==hillerodTowerPublisher||b.title!==publisherTitle||b.headings.length!==1||b.headings[0]!==publisherTitle||
  !b.text.includes("Milnersvej 37 3400 Hillerød")||
  $("base,head meta[http-equiv=refresh i]").length||d("base,head meta[http-equiv=refresh i]").length||photo.length!==1)
   throw Error("Changed Hillerod tower venue or photo attribution");
 return [a.digest,b.digest];
}

export async function readHillerodTower(url,fetchImpl=fetch){
 if(url!==hillerodTower.url)throw Error("Wrong Hillerod tower photo URL");
 const [owner,publisher]=await Promise.all([fetchNordicSource(hillerodTowerOwner,{fetchImpl,retries:0}),fetchNordicSource(hillerodTowerPublisher,{fetchImpl,retries:0})]);
 const [a,b]=inspectHillerodTowerPages(owner,publisher,url);
 if(a!==ownerDigest||b!==publisherDigest)throw Error("Changed Hillerod tower articles");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Hillerod tower photo unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Hillerod tower photo");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>hillerodTower.bytes){await reader.cancel();throw Error("Changed Hillerod tower photo size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==hillerodTower.bytes)throw Error("Changed Hillerod tower photo size");
 const bytes=Buffer.concat(chunks,total);
 if(createHash("sha256").update(bytes).digest("hex")!==hillerodTower.digest)throw Error("Changed Hillerod tower photo");
 return bytes;
}
