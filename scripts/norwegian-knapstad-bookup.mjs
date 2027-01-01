import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const knapstadBookupUrl="https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/se-ledige-lokaler/";
export const knapstadFolkebadUrl="https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/kultur-og-fritidsaktiviteter/svommehaller-og-bad/folkebadet-pa-knapstad/";
const embed="https://prokomresources.prokomcdn.no/plugins/bookup/inter-v2/prod/app/app.html";
const search=new URLSearchParams([["clientId","undefined"],["configId",""],["DateFrom",""],["DateTo",""],["ClientIds[]","4822"],["SearchWord","Knapstad"],["Config",""],["People","0"]]);
export const knapstadBookupSearch="https://www.bookup.no/api/public/list/?"+search;
const normal=value=>value.normalize("NFC").replace(/\s+/gu," ").trim();
const title="Knapstad barne- og ungdomsskole - svømmehall";
const measured="Svømmehall 10 x 12,5 meter",temperature="Vannet i svømmehallen holder ca 28 grader.";
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";

export function verifyKnapstadMunicipalPages(directory,venue) {
  const $=load(directory),frames=$("iframe[src]");
  if($("title").text().trim()!=="Se ledige lokaler - Indre Østfold kommune"||frames.length!==1||
    $("base").length>1||$("base").length===1&&($("base").attr("href")!=="/"||$("base").attr("target"))||$("head meta[http-equiv=refresh i]").length||frames.closest(hidden).length||
    frames.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??"")))throw Error("Changed municipal BookUp directory");
  const frame=new URL(frames.attr("src"),knapstadBookupUrl);
  if(frame.origin+frame.pathname!==embed||frame.searchParams.getAll("cids").length!==1||frame.searchParams.get("cids")!=="4822"||
    frame.searchParams.getAll("url").length!==1||new URL(frame.searchParams.get("url")).origin!=="https://www.bookup.no")throw Error("Changed municipal rental listing identity");
  const text=reviewedArticleFingerprint(venue,knapstadFolkebadUrl).text;
  if(!text.includes("Badet ligger på Knapstad barne- og ungdomsskole. Besøksadressen til svømmehallen er Tomterveien 15, 1823 Knapstad.")||
    !text.includes("Knapstad kommunale bad eies av Indre Østfold kommune")||
    !text.includes("Reservasjon og leie gjør du i utleieprogrammet BookUp."))throw Error("Missing Knapstad pool venue corroboration");
}

export function projectKnapstadPool(data) {
  if(data?.IsValid!==true||data.Status!=="GetListByParams"||!Array.isArray(data.RentObjects)||
    data.Count!==data.RentObjects.length||!data.RentObjects.length||data.RentObjects.length>20)throw Error("Changed public rental search");
  const matches=data.RentObjects.filter(r=>r?.Id===1815||typeof r?.Title==="string"&&normal(r.Title)===title),r=matches[0];
  if(matches.length!==1||r.Id!==1815||r.ClientId!==4822||normal(r.Title)!==title||r.IsActive!==true||r.Status!==0||
    r.PrivateListed!==false||r.DisablePublicDisplay!==false||r.Address?.StreetAddress!=="Tomterveien 15/17"||
    r.Address.PostalCode!=="1823"||r.Address.PostalArea!=="KNAPSTAD"||typeof r.Description!=="string"||r.Description.length>12000)throw Error("Changed Knapstad public rental identity");
  const $=load(r.Description);
  $("script,style,noscript,"+hidden).remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style"))).remove();
  $("p,div,br,span,li,h1,h2,h3,b,strong,dt,dd").each((_,e)=>$(e).before("\n").after("\n"));
  const lines=$("body").text().split("\n").map(normal).filter(Boolean);
  if(lines.filter(l=>l===measured).length!==1||lines.filter(l=>l===temperature).length!==1||
    lines.filter(l=>/Svømmehall.*meter/iu.test(l)).length!==1||
    lines.filter(l=>/Vannet i svømmehallen holder/iu.test(l)).length!==1)throw Error("Changed exact Knapstad pool measurements");
  // Only the reviewed non-personal, public facility identity and basin
  // facts are returned. The search payload, contacts and unrelated rows
  // are neither persisted nor used as evidence.
  return {id:1815,clientId:4822,name:title,address:"Tomterveien 15/17, 1823 KNAPSTAD",length:12.5,width:10,temperatureApproximate:28};
}

export async function readKnapstadBookup(url,fetchImpl=fetch) {
  if(url!==knapstadBookupUrl)throw Error("Wrong municipal BookUp source");
  const read=async(u,format)=>{
    const response=await fetchSourceResponse(u,{redirect:"error",headers:{accept:format==="json"?"application/json":"text/html"},signal:AbortSignal.timeout(10000)},fetchImpl);
    if(response.status!==200||response.url!==u||response.redirected||response.headers.has("refresh")||
      !(format==="json"?/^application\/json\b/iu:/^text\/html\b/iu).test(response.headers.get("content-type")??"")){
      await response.body?.cancel();throw Error("Unverified current municipal BookUp source");
    }
    return readSourceResponse(response,format);
  };
  const [directory,venue]=await Promise.all([knapstadBookupUrl,knapstadFolkebadUrl].map(u=>read(u,"text")));
  verifyKnapstadMunicipalPages(directory,venue);
  return new TextEncoder().encode(JSON.stringify(projectKnapstadPool(await read(knapstadBookupSearch,"json"))));
}
