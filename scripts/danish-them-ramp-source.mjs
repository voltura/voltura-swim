import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

// Completed lining project documented in September 2026. Its exact
// after-photo was reviewed in memory, and shows the warm pool ramp with
// fixed handrails on each side. The older disability-association report
// describes the installed wheelchair ramp, but no current lift is inferred.
export const themRampUrl="https://danskfolie.dk/them-svoemmehal-2025/";
const beforePhoto="https://danskfolie.dk/wp-content/uploads/2026/09/Them-Hallerne-scaled.jpg";
export const themRampPhoto="https://danskfolie.dk/wp-content/uploads/2026/09/Them-Hallerne3-scaled.jpg";
export const themRampDigest="c40d7e20b2e2d558a78fd212b4eb803ab0cb9148db823cf67a2a42e9151e17df";
export const themRampProof="Tidsplanen blev overholdt, og de daglige brugere kunne hurtigt tage varmtvandsbassinet i brug igen.";
const articleDigest="9d51dd007aa65f3705b3cfaabdedf41c24dea6f1c624a1e7ed00944c5e974e91";
const heading="Them Svømmehal – 2025";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template,s,del,strike";
export function inspectThemRampGallery(html){
  const page=nordicPageFingerprint(html,themRampUrl),$=load(html);
  const gallery=$(".elementskit-image-comparison.image-comparison-container"),photos=gallery.children("img[src]");
  if(page.canonical!==themRampUrl||page.title!=="Them Svømmehal - 2025 - Dansk Folie"||page.headings.length!==1||page.headings[0]!==heading||
     $("base").length||gallery.length!==1||photos.length!==2||
     photos.first().attr("src")!==beforePhoto||photos.last().attr("src")!==themRampPhoto||
     photos.first().attr("alt")!=="Them Hallerne"||photos.last().attr("alt")!=="Them Hallerne3"||
     $("img[src]").filter((_,e)=>$(e).attr("src")===themRampPhoto).length!==1||
     photos.toArray().some(n=>$(n).closest(hidden).length||$(n).parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(e).attr("style")??"")))||
     !page.text.includes("29. september 2026")||!page.text.includes("klargøring af varmtvandsbassin og børne/-babybassin")||
     !page.text.includes(themRampProof))throw Error("Changed Them warm pool project gallery");
  return page.digest;
}
export async function readThemRamp(url,fetchImpl=fetch){
  if(url!==themRampUrl)throw Error("Wrong Them warm pool project URL");
  if(inspectThemRampGallery(await fetchNordicSource(url,{fetchImpl,retries:0}))!==articleDigest)throw Error("Changed Them warm pool project article");
  const r=await fetchSourceResponse(themRampPhoto,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.url!==themRampPhoto||r.redirected||r.headers.has("refresh")||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Them warm pool photo unavailable");
  }
  const reader=r.body?.getReader(),chunks=[];let total=0;
  if(!reader)throw Error("Missing Them warm pool photo");
  try{for(let item=await reader.read();!item.done;item=await reader.read()){
    total+=item.value.byteLength;
    if(total>423010){await reader.cancel();throw Error("Changed Them warm pool photo size");}
    chunks.push(item.value);
  }}finally{reader.releaseLock();}
  if(total!==423010)throw Error("Changed Them warm pool photo size");
  return Buffer.concat(chunks,total);
}
