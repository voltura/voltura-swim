import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const owner="badholmarna-bovallstrand";
export const badholmarnaHome="https://www.badholmarna.se/";
const details=badholmarnaHome+"pa-holmarna/";
const sauna=badholmarnaHome+"bastu/";
const label="Havsbad (utomhus, ej bastu)";
const note="Badplatsens område är öppet dygnet runt hela året. Bastun har separata tider och avgifter.";
const hidden="[hidden],[aria-hidden=true i],[inert],template,noscript";
const visible=html=>{const $=load(html);$(hidden).remove();return $;};
const exact=($,scope,text)=>$(scope).filter((_,e)=>normal($(e).text())===text);
function linked($,url) {
  return $("a[href]").toArray().some(e=>{
    try{return new URL($(e).attr("href"),badholmarnaHome).href===url;}catch{return false;}
  });
}
function identity($,canonical,title,heading){
  return $("link[rel=canonical]").length===1&&$("link[rel=canonical]").attr("href")===canonical&&
    normal($("title").text())===title&&exact($,"main h1",heading).length===1;
}
export function parseBadholmarnaPublicAccess(homeHtml,detailHtml) {
  const $=visible(homeHtml),d=visible(detailHtml);
  if(!identity($,badholmarnaHome,"Badholmarna — Bovallstrand sedan 1910","Badholmarna")||
    !identity(d,details,"På holmarna — Badholmarna","På holmarna")||
    exact($,"main .hero-in p","Upplev bad i vacker skärgårdsmiljö! Tre holmar förbundna med broar i Bottnafjorden vid Bovallstrand — så långt ut det går att komma utan båt. Öppet dygnet runt, hela året, och alltid fri entré.").length!==1||
    exact($,"main p","Kalender 2027").length!==1||
    exact($,"main p","Hyr hela bastun för ditt sällskap. Max 10 personer, dock ej sommartid. Bokning sker i vårt bokningssystem.").length!==1||
    exact(d,"main p","Badholmarna är tre holmar i Bottnafjorden, förbundna med broar och öppna för alla. Bakom dem står AB Bovallstrands Badinrättning, som ägt och skött platsen sedan 1930. Entrén är fri och allt arbete sker ideellt. Här berättar vi vad som finns på holmarna och hur det fungerar när du är här.").length!==1||
    !linked($,details)||!linked($,sauna))throw Error("Missing current Badholmarna public outdoor access scope");
  return {prices:["Fri entré – havsbadet"],terms:[note]};
}
export async function collectBadholmarnaPublicAccess(rule,read) {
  if(rule.currentPublicVenue!==owner||rule.url!==badholmarnaHome)throw Error("Incorrect Badholmarna public access owner");
  return parseBadholmarnaPublicAccess(await read(badholmarnaHome),await read(details));
}
export async function refreshBadholmarnaPublicHours(section,prior,fetchOfficial,trySource,stamp,today) {
  if(section?.id!==owner||section.environment!=="outdoor")return section;
  const isOwned=g=>g.label===label&&g.kind==="swim"&&g.source?.url===badholmarnaHome;
  const other=section.hours.filter(g=>!isOwned(g));
  const result={...section,hours:other};
  if(result.sources.hours?.url===badholmarnaHome)result.sources={...section.sources,hours:{url:sauna,checkedAt:""}};
  if(!today.startsWith("2027-"))return result;
  const [home,detail]=await Promise.all([trySource(badholmarnaHome,()=>fetchOfficial(badholmarnaHome)),trySource(details,()=>fetchOfficial(details))]);
  let group;
  if(home===undefined||detail===undefined){
    group=prior?.hours?.find(g=>isOwned(g)&&g.validFrom==="2027-01-01"&&g.validTo==="2027-12-31"&&g.source.checkedAt);
  }else{
    group=await trySource(badholmarnaHome,async()=>{
      parseBadholmarnaPublicAccess(home,detail);
      return {label,kind:"swim",validFrom:"2027-01-01",validTo:"2027-12-31",week:Array.from({length:7},()=>[{start:0,end:1440}]),
        notes:[note],source:{url:badholmarnaHome,checkedAt:stamp}};
    });
  }
  if(group){
    if(!other.length)result.sources={...section.sources,hours:group.source};
    result.hours.push(group);
  }
  return result;
}
