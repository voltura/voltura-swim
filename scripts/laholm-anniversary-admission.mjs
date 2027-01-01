import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const laholmAnniversaryUrl = "https://laholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall";
const eventDate = "2027-01-16";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
export function isLaholmAnniversaryRule(facility,section,rule) {
  return facility==="folkhalsocentrum-laholm" && section===facility &&
    rule.format==="laholmAnniversary2027" && rule.url===laholmAnniversaryUrl &&
    rule.title==="Jubileumsfirande 16 januari 2027 – fri entré" &&
    rule.caption==="Folkhälsocentrums 50-årsjubileum" &&
    rule.validFrom==="2027-01-01" && rule.validTo===eventDate;
}
export function parseLaholmAnniversary(html,rule,today) {
  if(!isLaholmAnniversaryRule("folkhalsocentrum-laholm","folkhalsocentrum-laholm",rule)||
      today<rule.validFrom||today>rule.validTo) throw Error("Unexpected Laholm anniversary offer");
  const $=load(html);
  const c=$("head link[rel=canonical]").attr("href");
  if($("head link[rel=canonical]").length!==1||!c||!URL.canParse(c,rule.url)||new URL(c,rule.url).href!==rule.url||
     $("base,meta[http-equiv=refresh i]").length)throw Error("Unexpected Laholm anniversary page");
  $(hidden).remove();
  const heading=$("main h2#h-Vifyller50ar");
  const body=heading.parent();
  if($("main h1").length!==1||normal($("main h1").text())!=="Simhall"||
     heading.length!==1||normal(heading.text())!=="Vi fyller 50 år!"||
     !body.is(".sv-text-portlet-content"))throw Error("Missing Laholm anniversary heading");
  const p=body.children("p").toArray().map(e=>{
    const clone=$(e).clone();clone.find("br").replaceWith("|");return normal(clone.text());
  });
  const expected=[
    "50 år av badglädje, simtag, skratt, träning och härliga minnen! Det vill vi självklart fira tillsammans med er!",
    "Lördagen den 16 januari 2027|Klockan 10.30–15.30|Folkhälsocentrum, Laholm",
    "Boka in datumet redan nu och gör er redo för en härlig dag tillsammans med oss!",
    "Mer information och program kommer längre fram – håll utkik på våra sociala medier!",
    "50 år av badglädje – det är värt att fira!",
  ];
  const entries=body.children("ul").children("li").toArray().map(e=>normal($(e).text()));
  if(body.children("ul").length!==1||JSON.stringify(p)!==JSON.stringify(expected)||
     JSON.stringify(entries)!==JSON.stringify(["Gratis inträde","Vi bjuder på fika","Jubileumsfirande för stora och små"]))
      throw Error("Missing exact Laholm anniversary offer");
  return {prices:["Entré till jubileumsfirandet 16 januari 2027 – Gratis"],terms:[
    "Jubileumsfirande på Folkhälsocentrum 10.30–15.30. Fika ingår.",
    "Kommunen anger att programmet kommer senare. Bassängernas och gymmets öppettider under firandet är inte bekräftade."
  ]};
}
