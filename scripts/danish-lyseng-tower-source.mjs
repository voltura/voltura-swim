import {load} from "cheerio";
import {createHash} from "node:crypto";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const lysengTowerOwner="https://vigirbyenpuls.dk/svoemmehaller/lyseng-svoemmebad/";
export const lysengTowerPublisher="https://www.visitaarhus.dk/aarhusregionen/planlaeg-ferien/lyseng-svoemmebad-gdk1078126";
const ownerDigest="a291d99936b41f7ce6a901a0030dbecd1bf5050550dc9943801cd35b4a373a20";
const publisherDigest="2c533629811826328ace15dee7a2dd3948df099e9d609915e5bc184c371ea400";
const ownerPhoto="/media/gv4cp32l/lyseng-svoemmebad-springbassin.jpg?width=800&height=250&format=jpg&quality=100&bgcolor=fff&v=1d85fba63d4b5f0";
export const lysengTower={field:"divingTower",url:"https://files.guidedanmark.org/files/484/161555_Lyseng-Svmmebad-3-Aarhus-Kommunes-Idrtcentre.jpg",
 digest:"e13d804c109b824b2a2ea4a3b582e5a8e150dceb551c9a52f6abce5bb93a38b9",bytes:712463,
 unknownPrior:{url:"https://vigirbyenpuls.dk/svoemmehaller/lyseng-svoemmebad/bassiner-sauna-omklaedning-og-opholdsrum",checkedAt:"2026-12-30T08:40:10.287Z"},
 proof:"Aarhus Kommunes aktuelle billeder af Lyseng Svømmebads runde springbassin viser et fast udspringstårn med stiv platform, rækværk og stige, særskilt fra de fleksible vipper."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

function visible($,n){
 return !$(n).closest(hidden).length&&!$(n).parents().addBack().toArray().some(x=>
  /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""));
}

// The owner's cropped image has the same scene as the owner-credited,
// uncropped VisitAarhus photo. Only the latter establishes the full rigid
// launch platform above distinct springboards. The source supplies no
// platform-specific operating status, opening-hours or height claim.
export function inspectLysengTowerPages(owner,publisher,url){
 if(url!==lysengTower.url)throw Error("Wrong Lyseng tower photo URL");
 const a=nordicPageFingerprint(owner,lysengTowerOwner),b=nordicPageFingerprint(publisher,lysengTowerPublisher);
 const $=load(owner),d=load(publisher);
 const cropped=$("main .image img.lazyload[data-src]").filter((_,n)=>$(n).attr("data-src")===ownerPhoto&&visible($,n));
 const wide=d(".relative.labelled .hero-gradient--bottom img[src]").filter((_,n)=>d(n).attr("src")===url&&
   d(n).attr("alt")==="Lyseng svømmebad har aktiviteter for hele familien i Aarhus"&&visible(d,n));
 if(a.canonical!==lysengTowerOwner.slice(0,-1)||a.title!=="Lyseng Svømmebad"||a.headings.length!==1||a.headings[0]!=="Lyseng Svømmebad"||
  b.canonical!==lysengTowerPublisher||b.title!=="Lyseng Svømmebad | VisitAarhus"||b.headings.length!==1||b.headings[0]!=="Lyseng Svømmebad"||
  !b.text.includes("Aarhus Kommunes Idtrætscentre")||!b.text.includes("rundt springbassin")||!b.text.includes("Lysengvej 4 8270 Højbjerg")||
  $("base,head meta[http-equiv=refresh i]").length||d("base,head meta[http-equiv=refresh i]").length||cropped.length!==1||wide.length!==1)
   throw Error("Changed Lyseng tower venue or photo attribution");
 return [a.digest,b.digest];
}

export async function readLysengTower(url,fetchImpl=fetch){
 if(url!==lysengTower.url)throw Error("Wrong Lyseng tower photo URL");
 const [owner,publisher]=await Promise.all([fetchNordicSource(lysengTowerOwner,{fetchImpl,retries:0}),fetchNordicSource(lysengTowerPublisher,{fetchImpl,retries:0})]);
 const [a,b]=inspectLysengTowerPages(owner,publisher,url);
 if(a!==ownerDigest||b!==publisherDigest)throw Error("Changed Lyseng tower articles");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Lyseng tower photo unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Lyseng tower photo");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>lysengTower.bytes){await reader.cancel();throw Error("Changed Lyseng tower photo size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==lysengTower.bytes)throw Error("Changed Lyseng tower photo size");
 const bytes=Buffer.concat(chunks,total);
 if(createHash("sha256").update(bytes).digest("hex")!==lysengTower.digest)throw Error("Changed Lyseng tower photo");
 return bytes;
}
