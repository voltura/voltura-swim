import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
const price="https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/oppettider-och-entrepriser";
const news="https://www.hassleholm.se/alla-nyheter/nyheter/2026-12-17-osterasbadet-far-nya-arskort-till-relaxen-och-andrade-priser";
const annualOffer={title:"Årskort till Relaxavdelningen 2027",heading:"Priser: Relaxavdelningen",url:price+"#h-PriserRelaxavdelningen",prices:["Vuxen – 4 000 kr","Pensionär – 3 000 kr","Person med funktionsnedsättning – 3 000 kr"],terms:["Handduk och morgonrock ingår samt entré till Motionsbassängen och Familjebadet under dess öppettider.","Ordinarie åldersgräns i relaxen är 18 år; särskilda familjedagar har egna villkor. Årskort gäller en person och kan köpas högst en gång per år. Frysningsavgift är 150 kr (gratis vid läkarintyg).","De tidigare tilläggsrabatterna vid köp av enkelbiljett till andra avdelningar med årskort har tagits bort från 1 januari 2027."]};
const waterOffer={title:"Vattengympa – drop-in och termin 2027",heading:"Priser: Aktiviteter",url:price+"#h-PriserAktiviteter",prices:["Drop-in, enkel – 150 kr","Drop-in, säsong/termin – 900 kr"],terms:["Separat aktivitetspris, inte ordinarie badentré. Klippkort 12 gånger för vattengympa (drop-in och sluten grupp) har tagits bort från 1 januari 2027."]};
const bandOffer={title:"Armband – köp och ersättning 2027",heading:"Priskategorier",url:price+"#h-Priskategorier",prices:["Köp av armband vid personligt kort – 100 kr","Ersättning för borttappat armband – 100 kr"],terms:["Avgiften avser armband enligt den aktuella prislistan; inte ett separat pris för badentré."]};
const offers={relaxAnnual:annualOffer,waterDropIn:waterOffer,band:bandOffer};
function selected(rule){
 const o=offers[rule.osterasProduct];
 if(!o||rule.format!=="osterasScoped2027"||rule.url!==o.url||rule.title!==o.title||rule.heading!==o.heading||rule.requiredPriceRows!==o.prices.length||rule.validFrom!=="2027-01-01"||rule.validTo!=="2027-12-31")throw Error("Incorrect Österåsbadet scoped 2027 tariff rule");
 return o;
}
export function isOsterasScopedOwner(facility,section,rule){
 if(facility!=="osterasbadet"||section!=="osterasbadet")return false;
 try{return Boolean(selected(rule));}catch{return false;}
}
const visible="script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]";
const rows=($,scope)=>scope.find("h2,h3,p,li").toArray().map(e=>normal($(e).text())).filter(Boolean);
const newsList=[
 "Röd avgång på Relaxavdelningen höjs från 140 till 150 kr.",
 "Nytt årskort till Relaxavdelningen kommer att finnas. Vuxen kostar 4 000 kr och pensionär/person med funktionsnedsättning kostar 3 000 kr. Handduk och morgonrock ingår, liksom entré till Motionsbassängen och Familjebadet.",
 "Vattengympa: Drop-in höjs från 100 till 150 kr per tillfälle. Terminspriset höjs från 800 till 900 kr. Klippkort 12 gånger till vattengympa drop-in och sluten grupp försvinner.",
 "Köp av armband, ersättning för borttappat armband och personligt kort kostar 100 kr.",
 "Tilläggsrabatterna som tidigare funnits när man har årskort och vill köpa enkel entrébiljett till övriga avdelningar försvinner."
];
function exactPage(html,url,title,heading){
 const $=load(html);$(visible).remove();
 if($("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==url||
    normal($("title").text())!==title||$("main h1").length!==1||normal($("main h1").text())!==heading)throw Error("Changed Österåsbadet current source identity");
 return $;
}
function exactScope($,id,heading){
 const h=$("main #"+id),s=h.parent();
 if(h.length!==1||normal(h.text())!==heading||!s.hasClass("sv-collapsible-content"))throw Error("Changed Österåsbadet tariff section");
 return rows($,s);
}
function sequence(scope,heading,expected){
 const i=scope.indexOf(heading);
 return i>=0&&scope.filter(x=>x===heading).length===1&&JSON.stringify(scope.slice(i+1,i+1+expected.length))===JSON.stringify(expected);
}
export function parseOsterasScoped2027(rule,priceHtml,newsHtml,today){
 const o=selected(rule);
 if(today<rule.validFrom||today>rule.validTo)return {prices:[],terms:[]};
 const n=exactPage(newsHtml,news,"Österåsbadet får nya årskort till relaxen och ändrade priser | Hässleholms kommun","Österåsbadet får nya årskort till relaxen och ändrade priser");
 if(!n("main time[datetime]").first().attr("datetime")?.startsWith("2026-12-17T")||
    !rows(n,n("main")).includes("De nya priserna och avgifterna gäller från och med den 1 januari 2027.")||
    JSON.stringify(n("main #h-Dettaarnytt").next("ul").find("li").toArray().map(e=>normal(n(e).text())))!==JSON.stringify(newsList))throw Error("Changed Österåsbadet enacted 2027 notice");
 const $=exactPage(priceHtml,price,"Öppettider och entrépriser | Hässleholms kommun","Öppettider och entrépriser");
 const all=rows($,$("main"));
 if(!all.includes("Här hittar du info om entrépriser och aktuella öppettider på Österåsbadet."))throw Error("Incorrect Österåsbadet price scope");
 if(rule.osterasProduct==="relaxAnnual"){
  const s=exactScope($,"h-PriserRelaxavdelningen",o.heading),terms=exactScope($,"h-Priskategorier","Priskategorier");
  if(!sequence(s,"Årskort",["Vuxen 4000 kr","Pensionär 3000 kr","Funktionshinder 3000 kr","Handduk och morgonrock ingår samt entré till Motionsbassängen och Familjebadet under dess öppettider."])||
     !s.includes("*Åldersgräns är 18 år. Barn och ungdomar är välkomna i sällskap med vuxen på Familjedagar, och då i max 3 timmar. Se information i samband med familjedagar.")||
     !terms.includes("Årskort Rabattkort för 1 person. Kan köpas max 1 gång per år. Frysningsavgift är 150 kr (gratis vid läkarintyg)."))throw Error("Changed Österåsbadet Relax annual card rates or terms");
 }else if(rule.osterasProduct==="waterDropIn"){
  const s=exactScope($,"h-PriserAktiviteter",o.heading);
  if(!sequence(s,"Vattengympa: Drop-in",["Enkel 150 kr","Säsong/termin 900 kr","Vattengympa: Sluten grupp","Säsong/termin 800 kr"]))throw Error("Changed Österåsbadet water aerobics rates or scope");
 }else{
  const s=exactScope($,"h-Priskategorier",o.heading);
  if(!s.includes("Armband Köp av armband vid personligt kort samt ersättning för borttappat armband kostar 100 kr."))throw Error("Changed Österåsbadet wristband fee");
 }
 return {prices:[...o.prices],terms:[...o.terms]};
}
export async function collectOsterasScoped2027(rule,read,today){
 selected(rule);if(today<rule.validFrom||today>rule.validTo)return {prices:[],terms:[]};
 return parseOsterasScoped2027(rule,await read(price),await read(news),today);
}
