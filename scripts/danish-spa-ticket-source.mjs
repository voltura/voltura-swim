import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const plain=s=>s.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template";
const visible=($,e)=>e.length===1&&!e.closest(hidden).length&&
  ![e,...e.parents().toArray().map(n=>$(n))].some(x=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(x.attr("style")??""));
export const manonSpaTariffUrl="https://guldsmedenhotels.com/spa-day-pass-at-manon-les-suites/";
export function manonSpaTariffFingerprint(html,url=manonSpaTariffUrl){
 const $=load(html),article=$("article"),canon=$('head link[rel=canonical]');
 if(url!==manonSpaTariffUrl||canon.length!==1||canon.attr("href")!==url||
    $("head title").length!==1||plain($("head title").text())!=="Spa Day Pass at Manon Les Suites | JungleFish Pool & Spa"||
    !visible($,article)||$("base,head meta[http-equiv=refresh i]").length||
    !["Spa Day Pass","Experience Bali in Copenhagen","Spa Day Pass Packages"].every(label=>
      article.find("h1").filter((_,n)=>plain($(n).text())===label).length===1))
   throw Error("Manon venue tariff article changed");
 // Keep the full venue article, not the unrelated hotel's date picker.
 const main=$("<main>").append(article.clone());
 $("body").empty().append(main);
 return nordicPageFingerprint($.html(),url);
}

export const sauna85TariffUrl="https://www.sauna85.dk/billetter-klippekort/";
const sauna85CssPath="/wp-content/uploads/elementor/css/post-2068.css";
const cphOld=["8ac9154","5573594","d16bcdf"],cphCurrent=["bacba15","90e7697","f78ce32"];
const values=["1000 DKK","2000 DKK","10000 DKK","800 DKK","1500 DKK","7000 DKK"];

function sauna85TariffArticle(html){
 const $=load(html),canon=$('head link[rel=canonical]'),url=sauna85TariffUrl;
 if($("head title").length!==1||plain($("head title").text())!=="Billetter og klippekort - Sauna85"||
   canon.length!==1||canon.attr("href")!==url||$("base,head meta[http-equiv=refresh i]").length)
   throw Error("Sauna85 tariff identity changed");
 const cssLink=$("head link[rel=stylesheet]").toArray().map(n=>$(n).attr("href")).filter(href=>{
   try {const u=new URL(href,url);return !u.username&&!u.password&&!u.hash&&u.origin===new URL(url).origin&&u.pathname===sauna85CssPath&&
      [...u.searchParams].every(([k,v])=>k==="ver"&&/^\d+(?:\.\d+)*$/u.test(v));}catch{return false;}
 });
 if(cssLink.length!==1)throw Error("Missing Sauna85 tariff stylesheet");
 for(const [i,id] of [...cphOld,...cphCurrent].entries()){
   const e=$(".elementor-element-"+id);
   if(!visible($,e)||plain(e.text())!==values[i])throw Error("Sauna85 Copenhagen fare widget changed");
 }
 const article=nordicPageFingerprint(html,url),text=article.text;
 const prefix=text.indexOf("Køb et klippekort");
 const copenhagen=text.indexOf("5 Tickets København");
 const bornholm=text.indexOf("5 Tickets Bornholm");
 const events=text.indexOf("Special events billetter");
 const eventEnd=text.indexOf("PRIVATE EVENTS",events);
 if(prefix<0||copenhagen<=prefix||bornholm<=copenhagen||events<=bornholm||eventEnd<=events)
   throw Error("Sauna85 tariff groups changed");
 const cph=text.slice(copenhagen,bornholm)
  .replace("IntrotilbudSaunagus på Bornholm 100 kr. · til og med 31. december · Læs mere","").trim();
 return {cssUrl:new URL(cssLink[0],url).href,content:[article.title,article.canonical,
   text.slice(prefix,copenhagen).trim(),cph,text.slice(events,eventEnd).trim()]};
}

export function sauna85TariffDocument(html,css){
 const {content}=sauna85TariffArticle(html);
 // The former Copenhagen amounts are struck through by linked CSS, not HTML.
 // Never deduce the actual rate from their order or from the smaller amount.
 for(const id of [...cphOld,...cphCurrent]){
   const declarations=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].filter(m=>
     new RegExp("\\.elementor-element-"+id+"(?![0-9a-f])","u").test(m[1])).flatMap(m=>
       [...m[2].matchAll(/(?:^|;)\s*text-decoration(?:-line)?\s*:\s*([^;}]+)/gu)].map(x=>x[1].trim()));
   if(cphOld.includes(id)? !declarations.length||declarations.some(s=>s!=="line-through"):
      declarations.some(s=>/\bline-through\b/u.test(s)))throw Error("Sauna85 current/struck-through price role changed");
 }
 return Buffer.from(JSON.stringify([...content,"Copenhagen former prices crossed out by the active tariff stylesheet"]),"utf8");
}
export async function readSauna85Tariff(url,fetchImpl){
 if(url!==sauna85TariffUrl)throw Error("Wrong Sauna85 tariff URL");
 const html=await fetchNordicSource(url,{fetchImpl});
 const {cssUrl}=sauna85TariffArticle(html);
 return sauna85TariffDocument(html,await fetchNordicSource(cssUrl,{fetchImpl}));
}
