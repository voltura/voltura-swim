import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const hoganasFamilyLoanUrl="https://www.hoganas.se/besok--upplev/bibliotek/lana-badkort.html";
const hidden="[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
export function isHoganasFamilyLoanRule(facility,section,rule){
  return facility==="hoganas-sportcenter"&&section===facility&&rule.format==="hoganasFamilyLoan2027"&&
    rule.url===hoganasFamilyLoanUrl&&rule.title==="Låna familjens badkort via biblioteket 2027"&&
    rule.caption==="Villkorad fri entré med lånat badkort"&&rule.validFrom==="2027-01-01"&&rule.validTo==="2027-12-31";
}
export function parseHoganasFamilyLoan(html,rule,today){
  if(!isHoganasFamilyLoanRule("hoganas-sportcenter","hoganas-sportcenter",rule)||
     today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Höganäs family loan rule");
  const $=load(html);
  const c=$("head link[rel=canonical]").attr("href");
  if($("head link[rel=canonical]").length!==1||!c||!URL.canParse(c,rule.url)||new URL(c,rule.url).href!==rule.url||
     $("base,meta[http-equiv=refresh i]").length)throw Error("Unexpected Höganäs library page");
  $(hidden).remove();
  const heading=$("main h1#h-Lanabadkort");
  const lead=heading.closest(".sv-text-portlet").next(".sv-text-portlet").find(".sv-text-portlet-content > p");
  if($("main h1").length!==1||heading.length!==1||normal(heading.text())!=="Låna badkort"||
     !heading.parent().is(".sv-text-portlet-content")||
     lead.length!==1||normal(lead.text())!=="På Höganäs bibliotek kan du under 2027 låna ett badkort som ger din familj fri entré till simhallen på Höganäs sportcenter. Ni får bada så många gånger ni vill under sju dagar.")throw Error("Missing current 2027 Höganäs family loan");
  const loan=$("main h2#h-Salanardukortet");
  const family=$("main h3#h-Vilkakanbadamedkortet");
  const ret=$("main h3#h-Salamnardutillbakakortet");
  const exact=[
    [loan,"Så lånar du kortet","Besök Höganäs bibliotek Länk till annan webbplats, öppnas i nytt fönster. och fråga efter badkortet i disken. Du behöver ha fyllt 18 år och ha ett bibliotekskort. Det finns ett badkort, och du kan bara låna det när det är ledigt. Kortet går inte att reservera eller lägga undan."],
    [family,"Vilka kan bada med kortet?","Kortet gäller för en familj med högst två vuxna och fyra barn eller ungdomar upp till 18 år. På Höganäs sportcenter behöver barn under 12 år alltid ha en vuxen med sig. Det gäller också äldre barn som inte kan simma."],
    [ret,"Så lämnar du tillbaka kortet","Lämna tillbaka badkortet på Höganäs bibliotek senast det datum som står på lånekvittot. Det går inte att förlänga lånet. Om du inte lämnar tillbaka kortet i tid får du en digital påminnelse."]
  ];
  if(exact.some(([h,title,p])=>h.length!==1||normal(h.text())!==title||
      !h.parent().is(".sv-text-portlet-content")||h.parent().get(0)!==loan.parent().get(0)||normal(h.next("p").text())!==p)||
     normal(loan.next("p").next("p").text())!=="När du lånar kortet får du ett kvitto som visar vilka datum det gäller. Lånetiden är sju dagar från den dag du lånar kortet.")throw Error("Missing exact Höganäs loan conditions");
  return {prices:["Familjebad med lånat badkort – Fri entré under sju dagar (2027)"],terms:[
    "Högst två vuxna och fyra barn eller ungdomar upp till 18 år. Obegränsat antal besök under låneveckan.",
    "Låntagaren ska ha fyllt 18 år och ha bibliotekskort. Ett enda badkort finns i disken på Höganäs bibliotek, och kan inte reserveras eller förlängas. Lånet är möjligt bara om kortet är ledigt.",
    "Barn under 12 år och äldre barn som inte kan simma behöver ha en vuxen med sig."
  ]};
}
