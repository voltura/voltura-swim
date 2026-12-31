import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
export const roedbyTariffUrl="https://www.xn--rdbysvmmehal-vjbf.dk/images/Fastsideindhold/Aabningstider_Openinghours/2026.12.10%20Roedby%20Svoemmehal%20aabningstider%20og%20priser.pdf";
export const roedbyTariffIndex="https://www.xn--rdbysvmmehal-vjbf.dk/index.php/abningstider-opening-hours";
const identity="Åbningstider - opening hours";
const label="Se og/eller download komplet PDF-dokument med åbningstider og prisliste.";
const tidy=s=>s.replace(/\s+/gu," ").trim();
// An old tariff PDF may remain reachable after the operator replaces
// its public link. Never renew the sticker price from an orphan document.
export async function readRoedbyTariffDocument(url,fetchImpl){
  if(url!==roedbyTariffUrl)throw Error("Wrong Rødby tariff document");
  const response=await fetchSourceResponse(roedbyTariffIndex,{signal:AbortSignal.timeout(10000),headers:{accept:"text/html"}},fetchImpl);
  if(response.status!==200||response.url!==roedbyTariffIndex||response.headers.has("refresh")||
      !/^text\/html\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Rødby tariff index not verified");
  }
  const $=load(await readSourceResponse(response,"html"));
  const links=$("main .com-content-article__body > h5 a[href]").filter((_,n)=>{
    const link=$(n);
    try{return tidy(link.text())===label&&new URL(link.attr("href"),roedbyTariffIndex).href===url&&
      !link.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
      !link.parents().addBack().filter("[style]").toArray().some(e=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")));}catch{return false;}
  });
  if($("head > title").length!==1||tidy($("head > title").text())!==identity||
      $("main h1").length!==1||tidy($("main h1").text())!==identity||links.length!==1||
      $("meta[http-equiv=refresh i]").length)throw Error("Rødby current tariff link changed");
  return readNordicVisitorDocument(url,fetchImpl);
}
