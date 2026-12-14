import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek } from "./swedish-timetable.mjs";
import { parseSwedishTrybeSessions, readSwedishTrybeSessions } from "./swedish-trybe-sessions.mjs";

export const stenungsbadenSpa = "https://stenungsbaden.se/spa-vastkusten";
const vendor = "https://stenungsbaden.try.be/";
const site = "9b9b9931-3221-4db5-a04c-95d58b44e0ba", roomId = "660fdbc7689ac6bb9909ad14";
const label = "Bokningsbara spapass";
const days = 12;
const offers = [
  ["662a5235fbba40f4c604ff99","spa-dag-kvall","spa-traning-dag-kvall","Spa & träning Dag / Kväll",4,"Boka dagspa"],
  ["662a54dfd41eb637e10648b2","spa-late-chill","late-chill-traning-wellness","Late Chill träning & Wellness",2,"Boka kvällsspa"],
];
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript,.elementor-hidden-desktop.elementor-hidden-tablet.elementor-hidden-mobile";
const item = ([id,slug]) => vendor + "items/" + id + "/" + slug;
export const stenungsbadenPublicBooking = item(offers[0]);

export function stenungsbadenSessionsUrl(id, first) {
  if(!offers.some(([known])=>known===id)|| !/^20\d{2}-\d{2}-\d{2}$/u.test(first) ||
      !Number.isFinite(Date.parse(first)) || new Date(first).toISOString().slice(0,10)!==first){
    throw Error("Unexpected Bluewater inventory key");
  }
  const query=new URLSearchParams({date_from:first,date_to:addDays(first,days-1),quantity:"1"});
  return vendor+"shop/item-availability/sessions/"+site+"/"+id+"?"+query;
}

function assertOperator(html) {
  const $=load(html);
  if($("link[rel=canonical]").attr("href")!==stenungsbadenSpa ||
    offers.some(offer=>!$("a[href]").toArray().some(node=>
      !$(node).closest(hidden).length && $(node).attr("href")===item(offer) && normal($(node).text())===offer[5]))) {
    throw Error("Missing exact Bluewater booking links");
  }
}

function assertProduct(html,offer) {
  const $=load(html),[id,,slug,title,hours]=offer;
  const markers=$(".react-availability-check").filter((_,node)=>
    $(node).attr("data-site-id")===site && $(node).attr("data-offering-id")===id &&
    $(node).attr("data-offering-type")==="session" && normal($(node).attr("data-offering-name"))===title);
  if($("link[rel=canonical]").attr("href")!==vendor+"items/"+id+"/"+slug ||
    $("h1").length!==1 || normal($("h1").text())!==title || markers.length!==1 ||
    !$("body p,body span,body div").toArray().some(node=>
      !$(node).closest(hidden).length && normal($(node).text())===`Lasts ${hours} hours`)){
    throw Error("Missing or conflicting Bluewater spa product");
  }
}

const read=(id,today)=>readSwedishTrybeSessions(stenungsbadenSessionsUrl(id,today));

export async function collectStenungsbadenSlots(section, prior, today, checkedAt, fetchOfficial, trySource, readInventory=read) {
  if(section.id!=="stenungsbaden-bluewater-spa" || section.reservationOnly!==true)return section;
  const matches=g=>g.kind==="swim" && g.label===label && g.facilityOnly && g.bookingSlots &&
    g.source.url===stenungsbadenPublicBooking && g.validFrom===g.validTo;
  const to=addDays(today,days-1);
  const lastGood=(prior?.hours??[]).filter(g=>matches(g)&&g.validFrom>=today&&g.validTo<=to);
  const fresh=await trySource(stenungsbadenPublicBooking,async()=>{
    assertOperator(await fetchOfficial(stenungsbadenSpa));
    const options=new Map();
    for(const offer of offers){
      assertProduct(await fetchOfficial(item(offer)),offer);
      const source=await readInventory(offer[0],today);
      for(const row of parseSwedishTrybeSessions(source,today,to,{room:"Spa Area",duration:offer[4]*60,roomId})){
        options.set(`${row.date}:${row.start}:${row.end}`,row);
      }
    }
    return [...Map.groupBy([...options.values()],row=>row.date)].sort(([a],[b])=>a.localeCompare(b)).map(([date,rows])=>{
      const week=emptyWeek();
      week[weekday(date)]=rows.sort((a,b)=>a.start-b.start||a.end-b.end)
        .map(({start,end})=>({start,end,restricted:true,publicBookable:true}));
      return { label,kind:"swim",facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,week,notes:[],
        source:{url:stenungsbadenPublicBooking,checkedAt} };
    });
  });
  const offered=fresh??lastGood;
  const recent=offered.map(group=>group.source).sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt))[0];
  const hours=section.hours.filter(g=>!matches(g)).map(g=>
    g.kind==="swim" && g.label==="Spa" && g.source.url===stenungsbadenSpa
      ? {...g,week:g.week.map(day=>day?.map(({publicBookable:_propertyHours,...slot})=>slot)??null)} : g);
  return {...section,hours:[...hours,...offered],sources:{...section.sources,...(recent&&{hours:recent})}};
}
