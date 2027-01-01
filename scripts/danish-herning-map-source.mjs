import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const herningMapUrl="https://herningbad.dk/kort-over-svoemmehallen";
const imagePath="/sites/default/files/inline-images/Kort_over_hele_HS_UDK%C3%98RSEL2.jpg";
const pdfPath="/sites/default/files/inline-files/Kort_over_Herning_Sv%C3%B8mmehal_0.pdf";
export const herningMapImage=new URL(imagePath,herningMapUrl).href;
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");

export function herningMapArticle(html){
  const $=load(html),p=reviewedArticleFingerprint(html,herningMapUrl);
  const image=$("main article img").filter((_,e)=>$(e).attr("src")===imagePath);
  if(p.title!=="Kort over svømmehallen | Herning Bad og Svømmehal - Vand i lange baner"||p.canonical!==herningMapUrl||
    $("base,head meta[http-equiv=refresh i]").length||$("main").length!==1||
    !p.text.includes("Tryk på billedet for at se stort kort")||image.length!==1||
    image.attr("srcset")!==undefined||image.is("[data-src],[data-srcset]")||image.closest("a").attr("href")!==pdfPath||
    image.closest(hidden).length||image.parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(e).attr("style")??"")))
    throw Error("Herning map article or linked image changed");
  return p.digest;
}
export async function readHerningMap(url,fetchImpl=fetch){
  if(url!==herningMapUrl)throw Error("Wrong Herning map source");
  const article=herningMapArticle(await fetchNordicSource(url,{fetchImpl,attempts:1}));
  const r=await fetchSourceResponse(herningMapImage,{redirect:"error",headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
  const cap=5*1024*1024;
  if(r.status!==200||r.redirected||r.url!==herningMapImage||r.headers.has("refresh")||
    !/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")||Number(r.headers.get("content-length"))>cap||!r.body){
    await r.body?.cancel();throw Error("Herning map image unavailable");
  }
  const reader=r.body.getReader(),chunks=[];
  let total=0;
  try{
    for(let result=await reader.read();!result.done;result=await reader.read()){
      total+=result.value.byteLength;
      if(total>cap){await reader.cancel();throw Error("Herning map image exceeds size limit");}
      chunks.push(result.value);
    }
  }finally{reader.releaseLock();}
  return Buffer.from(JSON.stringify([article,hash(Buffer.concat(chunks,total))]));
}
