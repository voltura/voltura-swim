import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const hellandPriceUrl="https://hellandbadstue.no/";
const names=["Kan nå også bestilles for 1 person","Medlemskap og klippekort","Privat booking"];
const normal=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();

// The booking calendar is live inventory, separate from the operator's
// advertised price cards. Bind each complete visible card and the named
// venue, without collecting calendar entries or any checkout data.
export function hellandPriceFingerprint(html,url) {
  if(url!==hellandPriceUrl)throw Error("Wrong Helland sauna source");
  const article=nordicPageFingerprint(html,url),$=load(html);
  if(article.title!=="Hellandbadstue.no Vestnes Møre og Romsdal"||article.canonical!==url||
    $("head > title").length!==1||$("head link[rel=canonical]").length!==1||$("base").length)throw Error("Changed Helland identity");
  $("script,style,noscript,svg,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_,e)=>/display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test($(e).attr("style")??"")).remove();
  $("p,h1,h2,h3,h4,div,li,br").each((_,e)=>{$(e).before(" ").after(" ");});
  const rows=names.map(name=>{
    const h=$("h2").filter((_,e)=>normal($(e).text())===name);
    if(h.length!==1||h.parent().find("h2").length!==1)throw Error("Changed Helland price-card identity");
    return normal(h.parent().text());
  });
  if(!rows[0].includes("Velkommen til “KJØLE HÆT”")||!article.text.includes("på Hagneset"))throw Error("Changed Helland venue");
  const text=rows.join(" ");
  return {canonical:article.canonical,title:article.title,headings:names,text,
    digest:createHash("sha256").update(JSON.stringify([url,article.canonical,article.title,names,rows])).digest("hex")};
}
