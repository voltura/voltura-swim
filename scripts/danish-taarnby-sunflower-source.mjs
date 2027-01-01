import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const taarnbySunflowerUrl="https://www.taarnby.dk/kultur-og-fritid/kultur-og-oplevelser/solsikkeprogrammet/";
export const taarnbySunflowerLaunch="https://www.taarnby.dk/nyheder/2024/solsikkesnoren/";
const editions={
  [taarnbySunflowerUrl]:["Solsikkeprogrammet","Solsikkeprogrammet",16128],
  [taarnbySunflowerLaunch]:["Solsikkesnor på idrætsanlæg og kulturinstitutioner","Solsikkesnoren",16627],
};
// The public municipal Vue component renders MainContent on each exact
// article. Do not rely on the hidden search-index copy or any other model
// properties. No model or raw document is persisted.
export function taarnbySunflowerFingerprint(html,url){
  const edition=editions[url];
  if(!edition||typeof html!=="string"||html.length>2_000_000)throw Error("Wrong Tårnby Sunflower article");
  const [title,crumb,id]=edition,$=load(html);
  const component=$("main .js-gridcontentpage[data-model]");
  if(component.length!==1||$("head title").length!==1||$("head title").text().trim()!==title||
    component.closest("[hidden],[inert],[aria-hidden=true i],template").length||
    [component,...component.parents().toArray().map(e=>$(e))].some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(n.attr("style")??""))||
    $("head meta[http-equiv=refresh i],head base").length)throw Error("Changed Tårnby Sunflower public page");
  const m=JSON.parse(component.attr("data-model")),path=new URL(url).pathname,last=m.Breadcrumb?.at(-1);
  if(m.Headline!==title||last?.Name!==crumb||last?.Id!==id||last?.Url!==path||typeof m.MainContent!=="string")
    throw Error("Changed Tårnby Sunflower model identity");
  const projected=load("<html><head><title></title></head><body><main><h1></h1></main></body></html>");
  projected("title,h1").text(title);
  projected("main").append(m.MainContent);
  const article=nordicPageFingerprint(projected.html(),url);
  const text=article.text;
  if(!text.includes("Solsikkesnoren udleveres gratis")||
     !text.includes("Kastrup Svømmehal")||!text.includes("Vestamager Svømmehal")||
     !text.includes("Alle, der har behov for Solsikken, kan få udleveret snoren uden spørgsmål.")||
     url===taarnbySunflowerLaunch&&!text.includes("medarbejderne bliver trænet"))
    throw Error("Changed Tårnby Sunflower named venue programme");
  return article;
}
