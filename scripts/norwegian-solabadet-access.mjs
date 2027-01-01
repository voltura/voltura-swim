import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

export const solabadetAccessUrl="https://alexcoppo.com/portfolio/architecture-interior/solabadet";
export const solabadetMunicipalUrl="https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/solabadet/";
export const solabadetOpenedUrl="https://www.sola.kommune.no/aktuelt/solabadet-offisielt-opna.66990.aspx";
export const solabadetRampPhoto="https://images.squarespace-cdn.com/content/v1/68e5871d1ee26546b6eeb129/07813d58-425d-444d-9247-39158b183c12/Solabad_Microshade-alexcoppo-hi_res-0013_1600px.webp";
export const solabadetRampDigest="550e28e3bae7c6d98a3fa57f7413460985b8714b0cdbfa1b4f1c9c0ce299de05";

// Post-construction photograph commissioned by the glazing supplier, not
// a design rendering. One basin visibly has a descending ramp with paired
// handrails extending into water. The current municipal venue and 2026
// official opening independently establish identity; no separate basin
// name, transfer equipment, or guarantee of independent use is inferred.
export function verifySolabadetRampPages(photoPage,municipal,opened){
  if([photoPage,municipal,opened].some(h=>typeof h!=="string"||h.length>600_000))throw Error("Missing Solabadet source");
  const $=load(photoPage),photo=$(".gallery-grid-item img[src]").filter((_,e)=>$(e).attr("src")===solabadetRampPhoto);
  const a=reviewedArticleFingerprint(photoPage,solabadetAccessUrl);
  const m=reviewedArticleFingerprint(municipal,solabadetMunicipalUrl);
  const o=reviewedArticleFingerprint(opened,solabadetOpenedUrl);
  if($("head meta[http-equiv=refresh i]").length||$("base").length>1||
    $("base").toArray().some(n=>Object.keys(n.attribs).length!==1||n.attribs.href!=="")||photo.length!==1||
    photo.attr("alt")!=="Solabad_Microshade-alexcoppo-hi_res-0013_1600px.webp"||
    photo.attr("data-src")!==solabadetRampPhoto||photo.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||
    photo.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))||
    a.canonical!==solabadetAccessUrl||JSON.stringify(a.headings)!==JSON.stringify(["Solabadet · Sola, Rogaland"])||
    !a.text.includes("Architecture and interior photography of Solabadet. A new three-pool public swimming facility designed by NUNO Arkitektur, documented for MicroShade A/S")||
    !a.text.includes("Project: Solabadet Location: Sola, Rogaland, Norway Type: Public swimming facility (competition, training and therapy pools) Photographed for: MicroShade A/S")||
    m.title!=="Solabadet - Sola kommune"||!m.text.includes("Besøksadresse Kornbergvegen 24, 4055")||
    !m.text.includes("Billetter kjøpes i resepsjonen.")||
    o.title!=="Solabadet offisielt opna - Sola kommune"||
    !o.text.includes("Endeleg kunne vi erklære flotte Solabadet for opna."))throw Error("Changed Solabadet pool photograph or municipal venue identity");
}
async function document(url,fetchImpl){
  const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
  if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Unverified Solabadet source");
  }
  return readSourceResponse(r,"text");
}
export async function readSolabadetRamp(url,fetchImpl=globalThis.fetch){
  if(url!==solabadetAccessUrl)throw Error("Unexpected Solabadet photo publisher");
  const [photoPage,municipal,opened]=await Promise.all([url,solabadetMunicipalUrl,solabadetOpenedUrl].map(u=>document(u,fetchImpl)));
  verifySolabadetRampPages(photoPage,municipal,opened);
  const r=await fetchSourceResponse(solabadetRampPhoto,{redirect:"error",headers:{accept:"image/webp"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(r.status!==200||r.redirected||r.url!==solabadetRampPhoto||r.headers.has("refresh")||!/^image\/webp(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Solabadet photograph unavailable");
  }
  const bytes=await readSourceResponse(r,"bytes");
  if(bytes.length!==271866)throw Error("Solabadet photograph changed");
  return bytes;
}
