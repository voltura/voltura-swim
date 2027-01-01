import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const gavleLoanUrl="https://www.gavle.se/kultur-och-fritid/lana-ett-badkort/";
export const gavleLibraryUrl="https://www.gavle.se/kultur-och-fritid/bibliotek/stadsbiblioteket/";
const hidden="[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
export function isGavleLoanRule(facility,section,rule){
  return facility==="fjarran-hojderbadet"&&section===facility&&rule.format==="gavleLibraryLoan"&&
    rule.url===gavleLoanUrl&&rule.gavleLibraryUrl===gavleLibraryUrl&&
    rule.title==="Låna gratis badkort via Stadsbiblioteket"&&rule.caption==="Villkorad fri entré på Fjärran Höjderbadet";
}
function page(html,url,title){
  const $=load(html),c=$("head link[rel=canonical]").attr("href");
  if($("head link[rel=canonical]").length!==1||!c||!URL.canParse(c,url)||new URL(c,url).href!==url||
     $("meta[http-equiv=refresh i],base").length)throw Error("Unexpected Gävle library source");
  $(hidden).remove();
  if($("main h1").length!==1||normal($("main h1").text())!==title)throw Error("Missing Gävle library source title");
  return $;
}
export async function collectGavleLibraryLoan(rule,fetchOfficial){
  if(!isGavleLoanRule("fjarran-hojderbadet","fjarran-hojderbadet",rule))throw Error("Unexpected Gävle library loan rule");
  const lib=page(await fetchOfficial(rule.gavleLibraryUrl),gavleLibraryUrl,"Stadsbiblioteket");
  const cards=lib("main h2").filter((_,e)=>normal(lib(e).text())==="Låna ett badkort");
  const link=cards.parent().parent().find("a[href]").filter((_,e)=>{
    const href=lib(e).attr("href");return href&&URL.canParse(href,gavleLibraryUrl)&&new URL(href,gavleLibraryUrl).href===gavleLoanUrl;
  });
  // An old news article alone cannot establish that the loan remains
  // offered. Current library services must still link that exact article.
  if(cards.length!==1||link.length!==1||normal(link.text())!=="Låna ett badkort")throw Error("Gävle library loan no longer currently linked");
  const $=page(await fetchOfficial(rule.url),gavleLoanUrl,"Låna ett badkort");
  if(normal($("main .entry-header .post-excerpt").text())!=="Nu kan familjer, barn och ungdomar bada helt kostnadsfritt på Fjärran Höjderbadet genom att låna ett badkort med sitt bibliotekskort. En satsning som ska göra det enklare att prova en ny aktivitet, både på egen hand och tillsammans med familjen.")throw Error("Missing exact Fjärran Höjder loan offer");
  const conditions=$("main .entry-content h3").filter((_,e)=>normal($(e).text())==="Så fungerar det");
  const kinds=$("main .entry-content h3").filter((_,e)=>normal($(e).text())==="Vilka badkort finns att låna?");
  if(conditions.length!==1||kinds.length!==1)throw Error("Missing Gävle library loan headings");
  const terms=conditions.next("ul").children("li").toArray().map(e=>normal($(e).text()));
  const cardRows=kinds.next("ul").children("li");
  const row=cardRows.eq(1).clone();
  row.children("ul").remove();
  const family=cardRows.eq(1).children("ul").children("li").toArray().map(e=>normal($(e).text()));
  if(JSON.stringify(terms)!==JSON.stringify([
    "Låna badkortet i receptionen på Stadsbiblioteket i Agnes Kulturhus.","Lånetid: 3 dagar.",
    "Lämna tillbaka kortet på Stadsbiblioteket i Agnes Kulturhus."
  ])||normal(conditions.next("ul").next("p").text())!=="Allt som behövs är att besökaren har eller skaffar ett bibliotekskort. För barn under 17 år en krävs en målsman för att starta ett bibliotekskonto."||
   cardRows.length!==2||normal(cardRows.first().text())!=="Ungdomskortet – för en simkunnig ungdom 12–20 år (ska kunna simma 200 meter)"||
   normal(row.text())!=="Familjekortet – gäller för:"||
   JSON.stringify(family)!==JSON.stringify(["2 vuxna och 2 barn (7–11 år), eller","1 vuxen och 3 barn"])||
   normal(kinds.next("ul").next("p").text())!=="Observera att antalet badkort är begränsat. Ett badkort gäller per person och får endast användas av den person som lånat det med sitt bibliotekskort.")throw Error("Missing exact Gävle library loan conditions");
  return {prices:["Ungdomskort för simkunnig ungdom 12–20 år med lånat badkort – Fri entré","Familjebad med lånat badkort – Fri entré"],terms:[
    "Låna och lämna tillbaka i receptionen på Stadsbiblioteket i Agnes Kulturhus. Lånetid tre dagar, bibliotekskort krävs. Begränsat antal badkort; ett kort per låntagare och det får endast användas av låntagaren.",
    "Ungdomskort: simkunnig ungdom 12–20 år som kan simma 200 meter. Familjekort: två vuxna och två barn (7–11 år), eller en vuxen och tre barn.",
    "För barn under 17 år krävs målsman för att starta bibliotekskonto. Kontrollera tillgången på badkort med biblioteket."
  ]};
}
