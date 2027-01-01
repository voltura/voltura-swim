import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const saebyProgrammeUrl="https://saebysvoemmebad.dk/aabningstider/";
const directory="https://www-static.saebysvoemmebad.dk/wp-content/uploads/2026/12/";
export const saebyProgrammeNames=["Aabningstider_2027_1_Normal","Aabningstider_2027_2_Sommer_og_ferier"];
const posterUrl=name=>directory+name+".png";
const srcset=name=>[ ".png 2037w","-1280x1810.png 1280w","-980x1386.png 980w","-480x679.png 480w"].map(s=>directory+name+s).join(", ");
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
export function saebyProgrammeArticle(html){
  const $=load(html),p=reviewedArticleFingerprint(html,saebyProgrammeUrl);
  if(p.title!=="Åbningstider – Sæby Svømmebad & Wellness"||p.canonical!==saebyProgrammeUrl||
    $("base,head meta[http-equiv=refresh i]").length||$("article").length!==1||
    !p.text.includes("Normale åbningstider gælder i uge 34–22. I sommerferien (uge 23–33) og i skolernes ferier gælder sommeråbningstiderne."))
    throw Error("Sæby programme article changed");
  for(const [i,name] of saebyProgrammeNames.entries()){
    const img=$("article img").filter((_,e)=>$(e).attr("src")===posterUrl(name));
    if(img.length!==1||img.attr("alt")!==name||img.attr("srcset")!==(i?srcset(name):undefined)||
      img.is("[data-src],[data-srcset]")||img.closest(hidden).length||
      img.parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(e).attr("style")??"")))
      throw Error("Sæby programme poster link changed");
  }
  return p.digest;
}
async function boundedPng(response,target){
  const cap=5*1024*1024;
  if(response.status!==200||response.redirected||response.url!==target||response.headers.has("refresh")||
    !/^image\/png(?:;|$)/iu.test(response.headers.get("content-type")??"")||Number(response.headers.get("content-length"))>cap||!response.body){
    await response.body?.cancel();throw Error("Sæby programme poster unavailable");
  }
  const reader=response.body.getReader(),chunks=[];
  let total=0;
  try{
    for(let result=await reader.read();!result.done;result=await reader.read()){
      total+=result.value.byteLength;
      if(total>cap){await reader.cancel();throw Error("Sæby programme poster exceeds size limit");}
      chunks.push(result.value);
    }
  }finally{reader.releaseLock();}
  return hash(Buffer.concat(chunks,total));
}
export async function readSaebyProgramme(url,fetchImpl=fetch){
  if(url!==saebyProgrammeUrl)throw Error("Wrong Sæby programme article");
  const article=saebyProgrammeArticle(await fetchNordicSource(url,{fetchImpl,attempts:1}));
  const hashes=[];
  for(const name of saebyProgrammeNames){
    const target=posterUrl(name);
    const response=await fetchSourceResponse(target,{redirect:"error",headers:{accept:"image/png"},signal:AbortSignal.timeout(12000)},fetchImpl);
    hashes.push(await boundedPng(response,target));
  }
  return Buffer.from(JSON.stringify([article,...hashes]));
}
