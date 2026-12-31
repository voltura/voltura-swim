import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
const home="https://www.bjorkebadet.no/";
export const bjorkebadetHours=home+"informasjon/apningstider/";
const pages=new Map([
  [home+"fasiliteter/","Fasiliteter"],
  [home+"fasiliteter/varmtvannsbasseng/","Terapibasseng"],
  [home+"informasjon/reglement-2/utfyllende-reglement/","UTFYLLENDE REGLEMENT"],
  [bjorkebadetHours,"Åpningstider"]
]);
export function isBjorkebadetArticle(url){return pages.has(url);}
export function bjorkebadetArticleFingerprint(html,url){
  const $=load(html),heading=pages.get(url),titles=$("head > title"),content=$("div#main-content");
  if(!heading||titles.length!==2||titles.first().text()!=="Bjørkebadet"||titles.last().text()!==heading+" - Bjørkebadet"||
     $("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==url||
     content.length!==1||$("h1").length!==1||content.find("h1").text().trim()!==heading||
     $("meta[http-equiv=refresh i],base[href],[role=alert]").length)throw Error("Changed Bjørkebadet article identity");
  titles.first().remove();
  $("body").empty().append($("<main>").append(content.clone()));
  return nordicPageFingerprint($.html(),url);
}
