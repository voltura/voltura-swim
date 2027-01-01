import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const vestbadTowerArticle="https://rk.dk/borger/om-kommunen/sammen-om-roedovre/magasiner-2025/vestbad-byder-vinterbadere-velkommen";
const articleDigest="ec06cc2bd0080dd29ec570776281c15b01fcb1b368b685b4fbb1d65f834fc553";
export const vestbadTower={field:"divingTower",url:"https://cdn.rk.dk/roedovrekommune/Media/639177281981005259/vestbad.jpg?width=480",
 digest:"c2099b906fc2ff678e824dc36e6db42eeffa692bd250ed37983a7a4231177185",bytes:96722,
 proof:"Rødovre Kommunes offentlige artikel om Vestbads vinterbadning fra efter genåbningen i 2025 viser et fast udspringstårn med faste platforme i to niveauer ved friluftsbadet."};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function inspectVestbadTower(html,url){
 const observation=url===vestbadTower.url?vestbadTower:null;
 if(!observation)throw Error("Wrong Vestbad pool gallery image URL");
 const p=nordicPageFingerprint(html,vestbadTowerArticle),$=load(html);
 const exactPath=url;
 const visible=$("#gb_b503e377-f1c1-4bc9-9ff0-698b66674a02.module.multi-box.bg-color-white.card .media picture source").filter((_,n)=>{
  const srcset=($(n).attr("srcset")??"").split(",").map(s=>s.trim());
  return srcset.filter(s=>s===exactPath+" 1x").length===1&&!$(n).closest(hidden).length&&
   !$(n).parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test($(x).attr("style")??""))&&
   $(n).closest("picture").find("img").toArray().some(image=>!$(image).closest(hidden).length&&
    new URL($(image).attr("src")??"",vestbadTowerArticle).pathname===new URL(url).pathname);
 });
 if(p.canonical!==vestbadTowerArticle||p.title!=="Vestbad byder vinterbadere velkommen | Rødovre Kommune"||
    p.headings.length!==1||p.headings[0]!=="Vestbad byder vinterbadere velkommen"||!p.text.includes("Det er første gang, at Vestbad holder det store friluftsbad åbent hele året")||$("base").length||visible.length!==1)throw Error("Changed Vestbad public pool gallery");
 return p.digest;
}

export async function readVestbadTower(url,fetchImpl=fetch){
 const observation=url===vestbadTower.url?vestbadTower:null;
 if(!observation)throw Error("Wrong Vestbad pool gallery image URL");
 if(inspectVestbadTower(await fetchNordicSource(vestbadTowerArticle,{fetchImpl,retries:0}),url)!==articleDigest)throw Error("Changed Vestbad pool article");
 const r=await fetchSourceResponse(url,{headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Vestbad gallery image unavailable");
 }
 const reader=r.body?.getReader(),chunks=[];let total=0;
 if(!reader)throw Error("Missing Vestbad gallery image");
 try{for(let item=await reader.read();!item.done;item=await reader.read()){
  total+=item.value.byteLength;
  if(total>observation.bytes){await reader.cancel();throw Error("Changed Vestbad gallery image size");}
  chunks.push(item.value);
 }}finally{reader.releaseLock();}
 if(total!==observation.bytes)throw Error("Changed Vestbad gallery image size");
 return Buffer.concat(chunks,total);
}
