import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const nyborgRestArticle="https://ni-f.dk/svoemme-og-badeland/";
const articleDigest="bca5d3a10f65b1fc1cdda2cbdb25237f8fc480bc351d92e26fba8b98c07585a2";
export const nyborgRest={field:"relaxArea",url:"https://ni-f.dk/wp-content/uploads/2025/04/Badeland-2-1024x768.jpg",
 digest:"30e846a028856e6f7e66fa517a4432d11466f0aeae6c030e26033bade6536489",bytes:158030,
 proof:"Nyborg Idræts- og Fritidscenters aktuelle offentlige billedgalleri for Svømme- og Badeland viser liggestole på det tørre område ved bassinet og den store gule vandrutsjebane."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectNyborgRest(html,url){
 if(url!==nyborgRest.url)throw Error("Wrong Nyborg pool gallery image URL");
 const p=nordicPageFingerprint(html,nyborgRestArticle),$=load(html);
 const visible=$(".elementor-element-c0f9d62 .elementor-widget-image img.wp-image-672").filter((_,n)=>
  $(n).attr("src")===url&&!$(n).closest(hidden).length&&
  !$(n).parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??"")));
 if(p.canonical!==nyborgRestArticle||p.title!=="Svømme- og Badeland i Nyborg | Sjov for hele familien"||
    p.headings.length!==1||p.headings[0]!=="Svømme- og Badeland"||!p.text.includes("Nyborg Idræts- og Fritidscenter")||
    $("base").length||visible.length!==1)throw Error("Changed Nyborg public pool gallery");
 return p.digest;
}

export async function readNyborgRest(url,fetchImpl=fetch){
 const observation=url===nyborgRest.url?nyborgRest:null;
 if(!observation)throw Error("Wrong Nyborg pool gallery image URL");
 if(inspectNyborgRest(await fetchNordicSource(nyborgRestArticle,{fetchImpl,retries:0}),url)!==articleDigest)throw Error("Changed Nyborg pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Nyborg gallery image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Nyborg gallery image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>observation.bytes){await reader.cancel();throw Error("Changed Nyborg gallery image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==observation.bytes)throw Error("Changed Nyborg gallery image size");
 return Buffer.concat(chunks,total);
}
