import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse,readSourceResponse } from "./source-response.mjs";

const id="dk-dgi-huset-vordingborg",site="https://dgihusetvordingborg.dk/";
const url=site+"priser-gaeldende-fra-1-januar-2027/";
const pdf=site+"wp-content/uploads/Prisoversigt-til-receptionen-fra-1.-januar-2027.pdf";
const pin=["DGI Huset Vordingborg","","390","DGI Huset Vordingborg","Solbakkevej 42-56, 4760 Vordingborg","indoor",false];
const start=Date.parse("2026-12-31T23:00:00Z");
const end=Date.parse("2027-12-30T23:00:00Z"); // 24-hour price freshness must not extend past the reviewed year.
const halfDay=12*60*60_000;
const digest="4e35c1cd60f71fdf3d847b2376cf9fd075e70d5af07c5c7fb7064ccfc3c8d525";
const offer={url:pdf,title:"Entré",scope:"Enkeltbillet til Vandhuset fra 1. januar 2027",
  prices:["Voksen 25–66 år 70 kr.","Ung 15–24 år, 67+ år eller førtidspensionist 60 kr.","Barn 4–14 år 40 kr.","Barn 0–3 år gratis"],
  terms:["Enkeltbilletter købes i receptionens åbningstid."]};
function eligible(section,checkedAt,planning){
  const time=Date.parse(checkedAt);
  if(section.id!==id||section.website!==site||!(time>=start&&time<end))return false;
  const previous=section.admission??[];
  if(!previous.length)return true;
  if(previous.length!==1)return false;
  const old=previous[0],age=time-Date.parse(old.checkedAt);
  return same(old,{...offer,checkedAt:old.checkedAt})&&age>=0&&(planning||age>=halfDay);
}
async function document(target,fetchImpl,canStartSource){
  if(target!==url)throw Error("Wrong Vordingborg ticket page");
  const html=await fetchNordicSource(url,{fetchImpl,retries:0});
  const proof=reviewedArticleFingerprint(html,url);
  const $=load(html);
  if(proof.title!=="Priser gældende fra 1. januar 2027 | DGI Huset Vordingborg"||proof.canonical!==url||
    proof.digest!=="3569d46b3548b4fa0575800f807888fc7342fd5e4f2a3e8858d34e79d5f61a73"||
    $("main a").filter((_,e)=>$(e).attr("href")===pdf&&$(e).text().trim()==="Printvenlig oversigt"&&
      !$(e).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
      !$(e).parents().addBack().filter("[style]").toArray().some(p=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(p).attr("style")))).length!==1)
    throw Error("Vordingborg new-year tariff page changed");
  if(!canStartSource())throw Error("Vordingborg ticket source budget reached");
  const response=await fetchSourceResponse(pdf,{signal:AbortSignal.timeout(12000)},(destination,options)=>{
    if(destination.href!==pdf)throw Error("Vordingborg tariff PDF redirected");return fetchImpl(destination.href,options);
  });
  if(!response.ok||response.url!==pdf||!/^application\/pdf\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Vordingborg tariff PDF unavailable");
  }
  return createHash("sha256").update(await readSourceResponse(response,"bytes")).digest("hex");
}
export function vordingborgTicketPage(market,facility,checkedAt,planning,canStartSource=()=>true){
  const section=facility.sections[0];
  if(market!=="dk"||facility.id!==id||facility.sections.length!==1||!matchesNordicReviewPin(facility,section,pin)||
    !eligible(section,checkedAt,planning))return;
  return {sectionId:id,url,keys:["admission"],readDocument:(target,fetchImpl)=>document(target,fetchImpl,canStartSource)};
}
export function applyVordingborgTicket(page,section,data,checkedAt){
  if(page.url!==url||page.sectionId!==id||!eligible(section,checkedAt,false)||data!==digest)
    throw Error("Vordingborg 2027 ticket edition/destination changed");
  section.admission=[{...structuredClone(offer),checkedAt}];
}
