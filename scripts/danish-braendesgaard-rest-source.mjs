import {load} from "cheerio";
import {createHash} from "node:crypto";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const braendesgaardRestArticle="https://www.braendesgaardshaven.com/pages/vandland";
const articleDigest="cdcd4a6cd7710910fb75b2bcc78dfa3f369fe6f9ef4157ec8ff802236abddee7";
export const braendesgaardRest={field:"relaxArea",url:"https://www.braendesgaardshaven.com/cdn/shop/t/54/assets/w-terrasse.webp?v=17868247707072488151796028376&width=900&quality=70",
 digest:"686d98c8576f82c38ab5bac05dfb177a8818b91133fe88c42d4a786bf167f0cd",bytes:72742,
 proof:"Brændesgårdshavens aktuelle offentlige foto af vandlandets terrasse viser særskilt indrettede, træbeklædte liggepladser til hvile, adskilt fra kioskens borde og stole."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectBraendesgaardRest(html,url){
 if(url!==braendesgaardRest.url)throw Error("Wrong Braendesgaard pool gallery image URL");
 const p=nordicPageFingerprint(html,braendesgaardRestArticle),$=load(html);
 const visible=$(".bh-card__media img[src]").filter((_,n)=>
  $(n).attr("src")===url.slice("https:".length)&&$(n).attr("alt")==="Terrassen & kiosken"&&!$(n).closest(hidden).length&&
  !$(n).parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""))&&
  $(n).closest(".bh-card").text().replace(/\s+/gu," ").includes("Sol, skygge, is og lette retter – mens børnene plasker."));
 if(p.canonical!==braendesgaardRestArticle||p.title!=="Vandland – Brændesgårdshaven"||
    p.headings.length!==1||p.headings[0]!=="Vandland"||!p.text.includes("nyde en forfriskning på den store terrasse")||
    $("base,head meta[http-equiv=refresh i]").length||visible.length!==1)throw Error("Changed Braendesgaard public pool gallery");
 return p.digest;
}

export async function readBraendesgaardRest(url,fetchImpl=fetch){
 const observation=url===braendesgaardRest.url?braendesgaardRest:null;
 if(!observation)throw Error("Wrong Braendesgaard pool gallery image URL");
 if(inspectBraendesgaardRest(await fetchNordicSource(braendesgaardRestArticle,{fetchImpl,retries:0}),url)!==articleDigest)throw Error("Changed Braendesgaard pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Braendesgaard gallery image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Braendesgaard gallery image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>observation.bytes){await reader.cancel();throw Error("Changed Braendesgaard gallery image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==observation.bytes)throw Error("Changed Braendesgaard gallery image size");
 const bytes=Buffer.concat(chunks,total);
 if(createHash("sha256").update(bytes).digest("hex")!==braendesgaardRest.digest)throw Error("Changed Braendesgaard gallery image");
 return bytes;
}
