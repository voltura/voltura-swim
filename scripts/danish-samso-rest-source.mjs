import {load}from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const samsoRestArticle="https://feriecentersamso.dk/aktiviteter/gratis-aktiviteter/";
export const samsoRestPhoto="https://feriecentersamso.dk/wp-content/uploads/2025/04/dsc00293-beskaaret_72_2903-768x460.jpg";
export const samsoRestDigest="9a02e69bbe11b51a40f65e62566741a4b868cf4eb9c09bde8f565769e7222447";
export const samsoRestProof="En stor terrasse omkranser poolen.";
const articleDigest="2055e0ca3d1ca1e14f7b4c8de2477ec992b250cf0fd1509360ff37ca4b933f6c";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

// The existing text review at the owner article URL must keep its own HTML
// digest. This separate image observation binds the exact linked pool photo
// in the same public section, without storing image bytes.
export function inspectSamsoRestGallery(html){
 const p=nordicPageFingerprint(html,samsoRestArticle),$=load(html);
 const section=$(".elementor-element-79f431cc[data-id='79f431cc']");
 const heading=section.find("h2").filter((_,x)=>$(x).text().trim()==="Swimmingpool");
 const photo=section.find("img.wp-image-9835[data-lazy-srcset]");
 const links=(photo.attr("data-lazy-srcset")??"").split(",").map(s=>s.trim());
 if(p.canonical!==samsoRestArticle||p.title!=="Gratis aktiviteter | Camping og Feriecenter på Samsø"||
    p.headings.length!==1||p.headings[0]!=="Gratis aktiviteter"||$("base").length||
    section.length!==1||heading.length!==1||photo.length!==1||
    section.attr("data-settings")!=='{"animation":"fadeInLeft"}'||
    $("img.wp-image-9835[data-lazy-srcset]").length!==1||
    links.filter(s=>s===samsoRestPhoto+" 768w").length!==1||
    photo.closest(hidden).length||heading.closest(hidden).length||
    photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""))||
    !section.text().includes(samsoRestProof)||!p.text.includes("Poolen er gratis at benytte når indgangsprisen er betalt samt når man overnatter på Feriecenter Samsø."))throw Error("Changed Samsø public pool gallery");
 return p.digest;
}
export async function readSamsoRest(url,fetchImpl=fetch){
 if(url!==samsoRestPhoto)throw Error("Wrong Samsø pool gallery image URL");
 if(inspectSamsoRestGallery(await fetchNordicSource(samsoRestArticle,{fetchImpl,retries:0}))!==articleDigest)throw Error("Changed Samsø pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Samsø pool image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Samsø pool image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>37713){await reader.cancel();throw Error("Changed Samsø pool image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==37713)throw Error("Changed Samsø pool image size");
 return Buffer.concat(chunks,total);
}
