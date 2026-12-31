import {createHash} from "node:crypto";
import {load} from "cheerio";
export const slotsoebadetPriceUrl="https://akturum.dk/slotssobadet/priser/";
const plain=s=>s.replace(/\s+/gu," ").trim(),hidden="[hidden],[inert],[aria-hidden=true i],s,del,strike,template,script,style";
export function slotsoebadetTariffFingerprint(html){
 const $=load(html),article=$("article.main_article"),blocks=article.children(".subpage_hero, .subpage_article_first, .subpage_article_second");
 const names=["subpage_hero","subpage_article_first","subpage_article_second","subpage_article_first","subpage_article_second"];
 if($("head title").length!==1||plain($("head title").text())!=="Priser - Slotssøbadet - Akturum"||
   $("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==slotsoebadetPriceUrl||
   article.length!==1||blocks.length!==5||$("head meta[http-equiv=refresh i]").length||
   blocks.toArray().some((n,i)=>!$(n).hasClass(names[i])||$(n).closest(hidden).length||$(n).find(hidden).length||
      [$(n),...$(n).parents().toArray().map(e=>$(e))].some(x=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(x.attr("style")??"")))||
   plain(blocks.eq(0).find("h1").text())!=="Priser"||
   !plain(blocks.eq(1).text()).startsWith("Voksne Voksen 15+")||
   !plain(blocks.eq(2).text()).startsWith("12 – turskort")||
   !plain(blocks.eq(3).text()).startsWith("Saunagus og infrarød")||
   !plain(blocks.eq(4).text()).startsWith("Ledsagerordning i svømmehallen")||
   plain(article.children(".events").find("h2").first().text())!=="Aktuelle events")
      throw Error("Slotssøbadet reviewed tariff article structure changed");
 // Upcoming events are in a separate named list; tariff paragraphs and
 // visitor conditions are all retained, not just their numeric fields.
 const text=blocks.map((_,n)=>plain($(n).text())).get().join("\n");
 return {text,digest:createHash("sha256").update(text).digest("hex")};
}
