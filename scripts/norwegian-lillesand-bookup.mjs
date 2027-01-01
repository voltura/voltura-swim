import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

export const lillesandBookupUrl="https://www.lillesand.kommune.no/IdrettsanleggLeieOgTreningspriser.html";
export const lillesandPoolUrl="https://www.lillesand.kommune.no/svommehall.html";
const listing="https://www.bookup.no/Utleie/#___/view:list/id:4312/part:/place:/q:lillesand/cids:/people:/r:52/mod:book";
export const lillesandBookupSearch="https://www.bookup.no/api/public/list/?"+new URLSearchParams([
  ["clientId","undefined"],["configId",""],["DateFrom",""],["DateTo",""],["Config",""],["People",""],
  ["SearchWord","Møglestuhallen"],["ClientIds[]","38933"]]);
const name="Møglestuhallen svømmehall";
const tower="3 meter stupetårn.",board="1 meter sviktbrett.";
const normal=x=>x.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const invisible=style=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(style??"");

export function verifyLillesandMunicipalPages(directory,venue){
  const $=load(directory),links=$("a[href]").filter((_,e)=>$(e).attr("href")===listing&&normal($(e).text())==="nettsiden bookup.no Lenke til et annet nettsted.");
  const a=reviewedArticleFingerprint(directory,lillesandBookupUrl),b=reviewedArticleFingerprint(venue,lillesandPoolUrl);
  if(a.title!=="Idrettsanlegg leie og treningstider - LILLESAND KOMMUNE"||
    !a.text.includes("På nettsiden bookup.no")||links.length!==1||links.closest(hidden).length||
    links.parents().addBack().toArray().some(n=>invisible($(n).attr("style")))||
    $("base").length||$("head meta[http-equiv=refresh i]").length||
    b.title!=="Svømmehall - LILLESAND KOMMUNE"||
    !b.text.includes("Lillesand kommunes svømmehall er en del av Møglestuhallen.")||
    !b.text.includes("Hovedbassenget er 25m x 12,5m og holder en temperatur på ca 28 grader.")||
    !b.text.includes("Kjøp av billett gir adgang til basseng og badstu i 1 time."))
    throw Error("Missing current official Møglestu rental/pool crosswalk");
}
export function projectLillesandTower(data){
  if(data?.IsValid!==true||data.Status!=="GetListByParams"||!Array.isArray(data.RentObjects)||
    data.Count!==data.RentObjects.length||!data.RentObjects.length||data.RentObjects.length>20)throw Error("Changed public rental search");
  const matches=data.RentObjects.filter(r=>r?.Id===4312||typeof r?.Title==="string"&&normal(r.Title)===name),r=matches[0];
  if(matches.length!==1||r.Id!==4312||r.ClientId!==38933||normal(r.Title)!==name||r.IsActive!==true||r.Status!==0||
    r.PrivateListed!==false||r.DisablePublicDisplay!==false||r.Address?.StreetAddress!=="Møglestu"||
    r.Address.PostalCode!=="4790"||r.Address.PostalArea!=="LILLESAND"||typeof r.Description!=="string"||r.Description.length>12000)
    throw Error("Changed exact public Møglestu rental row");
  const $=load(r.Description);
  $("script,style,noscript,"+hidden).remove();
  $("[style]").filter((_,e)=>invisible($(e).attr("style"))).remove();
  $("p,div,br,span,li,h1,h2,h3,b,strong,dt,dd").each((_,e)=>$(e).before("\n").after("\n"));
  const lines=$("body").text().split("\n").map(normal).filter(Boolean);
  if(lines.filter(l=>l===tower).length!==1||lines.filter(l=>l===board).length!==1||
    lines.filter(l=>/stupetårn/iu.test(l)).length!==1||lines.filter(l=>/sviktbrett/iu.test(l)).length!==1)
    throw Error("Missing exact distinct 3 m tower and 1 m springboard");
  // Only public venue identity and independently named structures survive.
  return {id:4312,clientId:38933,name,address:"Møglestu, 4790 LILLESAND",tower,springboard:board};
}
export async function readLillesandBookup(url,fetchImpl=fetch){
  if(url!==lillesandBookupUrl)throw Error("Wrong municipal BookUp source");
  const read=async(u,format)=>{
    const r=await fetchSourceResponse(u,{redirect:"error",headers:{accept:format==="json"?"application/json":"text/html"},signal:AbortSignal.timeout(10000)},fetchImpl);
    if(r.status!==200||r.url!==u||r.redirected||r.headers.has("refresh")||
       !(format==="json"?/^application\/json\b/iu:/^text\/html\b/iu).test(r.headers.get("content-type")??"")){
      await r.body?.cancel();throw Error("Unverified current municipal BookUp source");
    }
    return readSourceResponse(r,format);
  };
  const [directory,venue]=await Promise.all([lillesandBookupUrl,lillesandPoolUrl].map(u=>read(u,"text")));
  verifyLillesandMunicipalPages(directory,venue);
  return new TextEncoder().encode(JSON.stringify(projectLillesandTower(await read(lillesandBookupSearch,"json"))));
}
