import {createHash} from "node:crypto";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const herningPage="https://herningbad.dk/priser-i-2027";
const dir="/sites/default/files/inline-images/";
const files=["A5_h%C3%B8j_Prisliste_august_2026.jpg","Prisliste_2027_Grafik_til_www.jpg"];
export const herningPricePosters=files.map(f=>new URL(dir+f,herningPage).href);
export const ishoejPrice="https://ishojsvommehal.dk/priser/";
const plain=s=>s.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
const visible=($,n)=>n.length===1&&!n.closest(hidden).length&&!n.find(hidden).length&&
 ![n,...n.parents().toArray().map(x=>$(x))].some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(x.attr("style")??""));
export function herningTariffLink(html,url){
 const i=herningPricePosters.indexOf(url);if(i<0)throw Error("Wrong Herning tariff image");
 const $=load(html),f=files[i],image=$("main article img").filter((_,n)=>$(n).attr("src")===dir+f),picture=image.parent("picture");
 if($("head title").length!==1||plain($("head title").text())!=="Priser i 2027 | Herning Bad og Svømmehal - Vand i lange baner"||
   $("h1").length!==1||plain($("h1").text())!=="Priser i 2027"||$("link[rel=canonical]").length!==1||
   $("link[rel=canonical]").attr("href")!==herningPage||$("base,head meta[http-equiv=refresh i]").length||
   !visible($,image)||picture.length!==1||picture.children("img").length!==1||image.is("[srcset]")||
   nordicPageFingerprint(html,herningPage).digest!=="9e926567317dc84f25a88c6e12e0e9f3ba25c3159788f28a90aa5496a430bfaf")
      throw Error("Herning current price article or image link changed");
 // Drupal's responsive image derivatives must be generated from this exact
 // original asset, not an old/different poster selected at a viewport.
 const expected=["xl","lg","md","sm","xs"],media=["1200","992","768","576","0"];
 const sources=picture.children("source");
 if(sources.length!==10||!sources.toArray().every((n,j)=>{
   const s=$(n),ext=j<5?"webp":"jpg",k=j%5,src=s.attr("srcset")??"";
   const [path,descriptor,...rest]=src.trim().split(/\s+/u);
   try{
    const absolute=new URL(path,herningPage);
    return !rest.length&&(!descriptor||/^\d+(?:w|x)$/u.test(descriptor))&&absolute.origin===new URL(herningPage).origin&&
      absolute.pathname==="/sites/default/files/styles/"+expected[k]+"/public/inline-images/"+f.replace(/\.jpg$/u,"."+ext)&&
      s.attr("type")===(j<5?"image/webp":"image/jpeg")&&s.attr("media")==="(min-width: "+media[k]+"px)"&&
      !s.is("[hidden],[inert],[aria-hidden=true i]");
   }catch{return false;}
 }))throw Error("Herning responsive price asset changed");
 return true;
}
export async function readHerningTariffPoster(url,fetchImpl){
 herningTariffLink(await fetchNordicSource(herningPage,{fetchImpl}),url);
 const r=await fetchSourceResponse(url,{redirect:"error",signal:AbortSignal.timeout(12000),headers:{accept:"image/jpeg"}},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||!/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
    await r.body?.cancel();throw Error("Herning tariff image unavailable");
 }
 return readSourceResponse(r,"bytes");
}
export function ishoejTariffFingerprint(html){
 const $=load(html),heading=$("h3").filter((_,n)=>plain($(n).text())==="Enkelt entré 2026"),
   wrap=heading.closest(".entry-content-wrapper"),intro=$(".avia_textblock").filter((_,n)=>plain($(n).text()).startsWith("Her finder du de opdaterede priser. I prisoversigten står priser for Ishøj-borgere først"));
 if($("head title").length!==1||plain($("head title").text())!=="Priser på billetter og månedskort | Ishøj Svømmehal"||
   $("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==ishoejPrice||
   heading.length!==1||!visible($,wrap)||!visible($,intro)||$("head meta[http-equiv=refresh i]").length||
   !plain(wrap.text()).startsWith("Enkelt entré 2026 Ishøj borgere / gæster fra andre kommuner")||
   wrap.closest(".container.av-section-cont-open").length!==1)throw Error("Ishøj current single-ticket tariff changed");
 const text=plain(intro.text())+"\n"+plain(wrap.text());
 return {text,digest:createHash("sha256").update(text).digest("hex")};
}
