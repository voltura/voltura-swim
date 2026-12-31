import{load}from"cheerio";
import{fetchNordicSource}from"./nordic-source-resilience.mjs";
import{reviewedArticleFingerprint}from"./nordic-review-article-source.mjs";
import{fetchSourceResponse,readSourceResponse}from"./source-response.mjs";

const venue="https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal.html";
const tariffPath="/sport-fritid/fritidscenter/svoemmehal/priser.html";
export const vorbasseTariffUrl=new URL(tariffPath,venue).href;
const imagePath="/fileadmin/_processed_/e/0/csm_Prisliste_svoemmehal_01012025_548046a2a7.png";
export const vorbasseTariffImage=new URL(imagePath,venue).href;
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
const visible=($,n)=>n.length===1&&!n.closest(hidden).length&&
 !n.parents().addBack().toArray().some(e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(e).attr("style")??""));

export function vorbasseTariffLink(html,url){
 const $=load(html),p=reviewedArticleFingerprint(html,url);
 if($("base").length!==1||$("head base").attr("href")!=="https://vorbasse.dk"||$("head meta[http-equiv=refresh i]").length)throw Error("Vorbasse tariff redirect");
 if(url===venue){
   const link=$("a[href]").filter((_,e)=>$(e).attr("href")===tariffPath&&$(e).text().trim()==="Priser");
   if(p.title!=="Svømmehal"||p.digest!=="756d0a26175efbd09abe31156774075a349986598bde62a6a0a77e5509673489"||!visible($,link))
       throw Error("Vorbasse venue tariff link changed");
 }else if(url===vorbasseTariffUrl){
   const img=$("#c4578 figure img").filter((_,e)=>$(e).attr("src")===imagePath);
   if(p.title!=="Priser"||p.digest!=="0f95fc25595e1702a06623ea0d1c9e8b0ec798201bc2d9247471bab0f49ddc72"||
     !visible($,img)||img.is("[srcset],[data-src],[data-srcset]"))
      throw Error("Vorbasse price poster link changed");
 }else throw Error("Wrong Vorbasse tariff destination");
 return true;
}
export async function readVorbasseTariff(url,fetchImpl=fetch){
 if(url!==vorbasseTariffUrl)throw Error("Wrong Vorbasse tariff URL");
 vorbasseTariffLink(await fetchNordicSource(venue,{fetchImpl}),venue);
 vorbasseTariffLink(await fetchNordicSource(url,{fetchImpl}),url);
 const r=await fetchSourceResponse(vorbasseTariffImage,{redirect:"error",headers:{accept:"image/png"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==vorbasseTariffImage||r.headers.has("refresh")||!/^image\/png(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Vorbasse tariff image unavailable");
 }
 return readSourceResponse(r,"bytes");
}
