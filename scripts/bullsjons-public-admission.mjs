import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
const owner="bullsjons-bassang";
export const bullsjonsRates="https://malungscamping.com/att-gora";
const camping="https://malungscamping.com/malungscamping";
const town="https://malung-salen.se/kultur-och-fritid/badplatser";
const visible=html=>{const $=load(html);$("[hidden],[aria-hidden=true i],[inert],template,noscript").remove();return $;};
const exact=($,scope,text)=>$(scope).filter((_,e)=>normal($(e).text())===text);
function linked($,url,base) {
  return $("a[href]").toArray().some(e=>{try{return new URL($(e).attr("href"),base).href===url;}catch{return false;}});
}
export function parseBullsjonsAdmission(rateHtml,campingHtml,townHtml) {
  const $=visible(rateHtml),c=visible(campingHtml),m=visible(townHtml);
  const title=exact($,"h2","Bad & pool"),panel=title.closest("article"),paras=panel.children("p");
  const municipality=exact(m,"main h2","Bullsjöns bassäng på Malungs Camping");
  const munCanonical=m("head link[rel=canonical]");
  if(normal($("title").text())!=="Att göra i Malung – aktiviteter vid Malungs Camping"||
    $("meta[property='og:title']").attr("content")!=="Att göra i Malung"||exact($,"h1","Aktiviteter för alla").length!==1||
    !linked($,camping,bullsjonsRates)||title.length!==1||panel.length!==1||panel.find("h2").length!==1||
    exact($,panel.find("span"),"Sommar").length!==1||paras.length!==3||
    normal(paras.eq(0).text())!=="Ta med en picknickkorg, duka upp och njut av ett svalkande dopp längs Bullsjöns strand — vår allmänna badplats är öppen när du vill."||
    normal(paras.eq(2).text())!=="Utomhuspoolen är stängd från den 24/8 och öppnar igen i juni."||
    normal(c("title").text())!=="Boende på Malungs Camping – stugor, vagn- och tältplatser"||
    c("meta[property='og:title']").attr("content")!=="Boende på Malungs Camping"||
    exact(c,"h1","Mysiga boenden i alla former").length!==1||!linked(c,bullsjonsRates,camping)||
    exact(c,"p","Telefon +46 (0)280-22044, val 1. Mån–fre kl. 10.00–16.00. Övriga tider nås vi via jourtelefon på plats.").length!==1||
    munCanonical.length!==1||new URL(munCanonical.attr("href")??"",town).href!==town||
    exact(m,"main h1","Badplatser").length!==1||municipality.length!==1||
    !municipality.parent().is(".sv-text-portlet-content")||
    exact(m,municipality.parent().children("p"),"Kontakt: 0280-220 44").length!==1)
    throw Error("Missing Bullsjön's operator, public outdoor pool or seasonal scope");
  const prices=normal(paras.eq(1).text()).match(/^Vill du vara garanterad varmvatten rekommenderar vi vår tempererade utomhuspool\. Priser för badgäster: vuxen ([1-9]\d*) kr, barn ([1-9]\d*) kr\.$/u);
  if(!prices||prices.slice(1).some(n=>!Number.isSafeInteger(Number(n))))throw Error("Missing current Bullsjön outdoor pool admission rows");
  return {prices:["Vuxen – "+prices[1]+" kr","Barn – "+prices[2]+" kr"],terms:[
    "Publicerade priser för badgäster till den tempererade utomhusbassängen, inte den separata allmänna sjöbadplatsen. Åldersgräns för barnpriset anges inte.",
    "Poolen är enligt operatören stängd för säsongen och öppnar igen i juni. Kontrollera aktuella priser och öppettider inför sommarsäsongen 2027."
  ]};
}
export async function collectBullsjonsAdmission(rule,read) {
  if(rule.currentPublicVenue!==owner||rule.url!==bullsjonsRates)throw Error("Incorrect Bullsjön admission owner");
  return parseBullsjonsAdmission(await read(bullsjonsRates),await read(camping),await read(town));
}
