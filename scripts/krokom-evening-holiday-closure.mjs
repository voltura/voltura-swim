import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
export const krokomEveningHolidayUrl="https://www.krokom.se/funktioner/viktig-information/2026-12-08-kvallsbadet-stangt-under-jullovet.html";
const ids=new Set(["krokoms-badhus","ange-badhus"]),labels=new Set(["Allmänbad","Motionssim","Allmänbad och motionssim"]);
const from="2026-12-17",to="2027-01-10";
const hidden="[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
const text="Kommunens kvällsbad för allmänheten håller stängt efter sista öppetdagen 16 december 2026 och öppnar igen måndag 11 januari 2027. Klockslag för återöppningen är inte bekräftade här. Privat bokning öppnar igen 4 januari.";
export function parseKrokomEveningHoliday(html){
  const $=load(html),link=$("head link[rel=canonical]"),href=link.attr("href");
  if(link.length!==1||!href||!URL.canParse(href,krokomEveningHolidayUrl)||new URL(href,krokomEveningHolidayUrl).href!==krokomEveningHolidayUrl||
     $("base,meta[http-equiv=refresh i]").length)return undefined;
  $(hidden).remove();
  const h=$("main h1#h-Kvallsbadetstangtunderjullovet"),pub=$("main .lp-pubdate"),booking=$("main h2#h-Dettagallerforbokning");
  if(h.length!==1||normal(h.text())!=="Kvällsbadet stängt under jullovet"||pub.length!==1||normal(pub.text())!=="Publicerad 8 december 2026"||
     !h.parent().is(".sv-text-portlet-content")||booking.length!==1||normal(booking.text())!=="Detta gäller för bokning"||!booking.parent().is(".sv-text-portlet-content"))return undefined;
  const first=h.closest(".sv-text-portlet").next(".sv-text-portlet").find(".sv-text-portlet-content > p");
  if(first.length!==1||normal(first.text())!=="Kvällsbaden i Krokom och Änge håller stängt under jullovet. Sista öppetdag inför storhelgerna är onsdagen 16 december."||
     normal(booking.prev("p").text())!=="Kvällsbadet öppnar igen måndag 11 januari."||
     normal(booking.next("p").text())!=="När det gäller bokning av badhusen gäller: Badhusen är stängda för bokning från 21 december och öppnar igen för bokningar 4: e januari.")return undefined;
  return {from,to,text,url:krokomEveningHolidayUrl};
}
const oldException=e=>e.kind==="swim"&&labels.has(e.label)&&e.from===from&&e.to===to&&Array.isArray(e.intervals)&&e.intervals.length===0;
const oldNotice=n=>n.url===krokomEveningHolidayUrl&&n.from===from&&n.to===to&&n.text===text;
export function isKrokomEveningVenue(id){return ids.has(id);}
export function applyKrokomEveningHoliday(facility,section,verified,today,stamp){
  if(!ids.has(facility?.id)||section?.id!==facility.id||today<from||today>to)return;
  // A verified, dated authority can fill the gap caused by an unpublished
  // monthly calendar; do not convert the private-use pool into a closure.
  if(verified===undefined)return; // transport failure retains prior dated evidence
  section.exceptions=(section.exceptions??[]).filter(e=>!oldException(e));
  section.notices=(section.notices??[]).filter(n=>!oldNotice(n));
  if(section.sources?.status?.url===krokomEveningHolidayUrl)delete section.sources.status;
  if(!verified||!oldNotice(verified))return;
  const groups=(section.hours??[]).filter(g=>g.kind==="swim"&&labels.has(g.label));
  if(!groups.length)return;
  // Contradictory explicitly published open slots are not overwritten.
  // This guard only concerns public swim programme(s), never private hire.
  if(section.exceptions.some(e=>e.kind==="swim"&&(!e.label||labels.has(e.label))&&e.from<=to&&e.to>=from&&e.intervals?.length))return;
  for(const g of groups)section.exceptions.push({from,to,label:g.label,kind:"swim",intervals:[]});
  section.notices.push(verified);
  if(!section.sources.status)section.sources.status={url:krokomEveningHolidayUrl,checkedAt:stamp};
}
