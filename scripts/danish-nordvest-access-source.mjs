import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const nordvestAccessArticle="https://nordvestbadet.silkeborg.dk/Billedgalleri";
const articleDigest="a2b4f9f3542b41b6ba150da64eeb4ed584d5761307c378cdc1d10adafaf6d710";
export const nordvestAccess={field:"accessible",url:"https://cdn.moliri.dk/image/moliri-public/silkeborgkommune/thumbnail?filename=varmt+bassin.jpg&folderPath=Subsites%2fNordvestbadet%2fnordvestbadet+billeder&width=800",
 digest:"4de5c4fe26667276dd4e6d9eda218d51ee0239a406f666292263778e888ef8d4",bytes:63096,
 proof:"Silkeborg Kommunes offentlige billedgalleri viser i Svømmecenter Nordvests varmtvandsbassin brede trin med lange faste gelændere og badestole med hjul."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectNordvestAccess(html,url){
 const observation=url===nordvestAccess.url?nordvestAccess:null;
 if(!observation)throw Error("Wrong Nordvest pool gallery image URL");
 const p=nordicPageFingerprint(html,nordvestAccessArticle),$=load(html);
 const visible=$("#sektion-billedsliderbilledgalleri217 .swiper-slide figure img").filter((_,n)=>
  $(n).attr("src")===url&&$(n).attr("alt")==="Varmtvandsbassin"&&!$(n).closest(hidden).length&&
  !$(n).parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??"")));
 if(p.canonical!=="https://nordvestbadet.silkeborg.dk/billedgalleri"||p.title!=="Billedgalleri"||
    p.headings.length!==1||p.headings[0]!=="Billedgalleri"||$("base").length!==1||$("base").attr("href")!=="https://nordvestbadet.silkeborg.dk/"||$("base").attr("target")!==undefined||visible.length!==1)throw Error("Changed Nordvest public pool gallery");
 return p.digest;
}

export async function readNordvestAccess(url,fetchImpl=fetch){
 const observation=url===nordvestAccess.url?nordvestAccess:null;
 if(!observation)throw Error("Wrong Nordvest pool gallery image URL");
 if(inspectNordvestAccess(await fetchNordicSource(nordvestAccessArticle,{fetchImpl,retries:0}),url)!==articleDigest)throw Error("Changed Nordvest pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Nordvest gallery image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Nordvest gallery image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>observation.bytes){await reader.cancel();throw Error("Changed Nordvest gallery image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==observation.bytes)throw Error("Changed Nordvest gallery image size");
 return Buffer.concat(chunks,total);
}
