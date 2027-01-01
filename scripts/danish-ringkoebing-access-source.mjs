import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// The 2018 commissioned LOA/NIRAS audit (p57) explicitly described adapted
// pool-entry stairs. The owner reopening article shows these physical steps
// after the 2024–25 renovation. The exact July 2025 image was reviewed in
// memory on 1 January 2027; no image retained. No lift or ramp is claimed.
export const ringkoebingAccessUrl="https://www.ringkobingsvommehal.dk/nyheder/svoemmehallen-genaabner";
const photoPath="/app/webroot/_resized/uploads/nyheder/artikler/genabning/svommehal-juli-2025-025eaf5257f83c3204e9792c362783a1.jpg";
export const ringkoebingAccessPhoto=new URL(photoPath,ringkoebingAccessUrl).href;
export const ringkoebingAccessDigest="20fe18ba26715fafb7bb7a49f120cc82da025800d556e6672503c92422ed9589";
export const ringkoebingAccessProof="Efter en omfattende renovering er Ringkøbing Svømmehal nu klar til at slå dørene op igen.";
const title="Ringkøbing Svømmehal genåbner onsdag den 9. juli";
const articleDigest="bb9b21128d0f5bc68471b066a83a518a509765776a2a51dd7899a9bfc03c89d7";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
export function inspectRingkoebingAccessGallery(html){
  const page=nordicPageFingerprint(html,ringkoebingAccessUrl),$=load(html);
  const article=$(".container.article__item");
  const photo=article.find(".row > .col-xs-12.col-sm-8 img[src]").filter((_,e)=>$(e).attr("src")===photoPath);
  if(page.canonical!==""||page.title!==title||page.headings.length!==1||page.headings[0]!==title||
      $("base").length||article.length!==1||photo.length!==1||
      $("img[src]").filter((_,e)=>$(e).attr("src")===photoPath).length!==1||
      photo.closest(hidden).length||photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(n).attr("style")??""))||
      !page.text.includes(ringkoebingAccessProof)||!page.text.includes("Genåbningen finder sted onsdag den 9. juli"))throw Error("Changed Ringkøbing reopening gallery");
  return page.digest;
}
export async function readRingkoebingAccess(url,fetchImpl=fetch){
  if(url!==ringkoebingAccessUrl)throw Error("Wrong Ringkøbing reopening evidence URL");
  if(inspectRingkoebingAccessGallery(await fetchNordicSource(url,{fetchImpl,retries:0}))!==articleDigest)throw Error("Changed Ringkøbing reopening article");
  const r=await fetchSourceResponse(ringkoebingAccessPhoto,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.url!==ringkoebingAccessPhoto||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Ringkøbing access photo unavailable");
  }
  const reader=r.body?.getReader(),chunks=[];let total=0;
  if(!reader)throw Error("Missing Ringkøbing access photo");
  try{for(let item=await reader.read();!item.done;item=await reader.read()){
    total+=item.value.byteLength;
    if(total>153114){await reader.cancel();throw Error("Changed Ringkøbing access photo size");}
    chunks.push(item.value);
  }}finally{reader.releaseLock();}
  if(total!==153114)throw Error("Changed Ringkøbing access photo size");
  return Buffer.concat(chunks,total);
}
