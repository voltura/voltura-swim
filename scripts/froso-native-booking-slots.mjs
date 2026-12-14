import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek } from "./swedish-timetable.mjs";
import { parseSwedishTrybeSessions, readSwedishTrybeSessions } from "./swedish-trybe-sessions.mjs";

export const frosoSpaPage = "https://www.frosoparkhotel.se/spa/";
const vendor = "https://frosoparkhotel.try.be/";
export const frosoPublicCategory = vendor + "offerings/categories/68edf4c90f5127f1e205fd96/spaentr%C3%A9";
const site = "9b75f06e-7a06-4c22-9b4f-c9e5f940dde9", roomId = "67b7609b66fdb38f620f0397";
const label = "Bokningsbara spapass";
const days = 12;
const offers = [
  ["67b841c0a71bfaaa1506ef47","dagspa","Dagspa",4],
  ["67b84540597b2f997d06fd88","kvallsspa","Kvällsspa",2],
  ["67b846f7a0f7fab24409a4a5","sondagsspa","Söndagsspa",3],
];
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript";
const item = ([id,slug]) => vendor + "items/" + id + "/" + slug;

export function frosoSessionsUrl(id, first) {
  if (!offers.some(([known]) => id===known) || !/^20\d{2}-\d{2}-\d{2}$/u.test(first) ||
      !Number.isFinite(Date.parse(first)) || new Date(first).toISOString().slice(0,10)!==first) {
    throw Error("Unexpected Frösö inventory key");
  }
  const params=new URLSearchParams({date_from:first,date_to:addDays(first,days-1),quantity:"1"});
  return vendor + "shop/item-availability/sessions/" + site + "/" + id + "?" + params;
}

function assertSources(primary,listing) {
  const page=load(primary), store=load(listing);
  const exact=page("a[href]").toArray().some(node =>
    !page(node).closest(hidden).length && normal(page(node).text()).toLocaleUpperCase("sv")==="BOKA SPA" &&
    page(node).attr("href")?.split("#")[0]===frosoPublicCategory);
  if(page("link[rel=canonical]").attr("href")!==frosoSpaPage || !exact ||
    offers.some(offer=>!store(`a[href="${item(offer)}"]`).toArray().some(node=>
      !store(node).closest(hidden).length && normal(store(node).text()).startsWith(offer[2])))) {
    throw Error("Missing exact Frösö adult offer list");
  }
}

function assertProduct(html,offer) {
  const $=load(html),[id,,name,hours]=offer;
  const marker=$(".react-availability-check").filter((_,node)=>
    $(node).attr("data-site-id")===site && $(node).attr("data-offering-id")===id &&
    $(node).attr("data-offering-type")==="session" && normal($(node).attr("data-offering-name"))===name);
  if($("link[rel=canonical]").attr("href")!==item(offer) || $("h1").length!==1 ||
    normal($("h1").text())!==name || marker.length!==1 ||
    !$("body p,body span,body div").toArray().some(node=>
      !$(node).closest(hidden).length && normal($(node).text())===`Lasts ${hours} hours`)) {
    throw Error("Missing or conflicting Frösö adult package");
  }
}

const read = (id,today) => readSwedishTrybeSessions(frosoSessionsUrl(id,today));

export async function collectFrosoAdultSlots(section, prior, today, checkedAt, fetchOfficial, trySource, readInventory=read) {
  if(section.id!=="froso-park-spa" || section.reservationOnly!==true)return section;
  const matches=g=>g.kind==="swim" && g.label===label && g.facilityOnly && g.bookingSlots &&
    g.source.url===frosoPublicCategory && g.validFrom===g.validTo;
  const to=addDays(today,days-1);
  const lastGood=(prior?.hours??[]).filter(g=>matches(g)&&g.validFrom>=today&&g.validTo<=to);
  const fresh=await trySource(frosoPublicCategory,async()=>{
    const [page,category]=await Promise.all([fetchOfficial(frosoSpaPage),fetchOfficial(frosoPublicCategory)]);
    assertSources(page,category);
    const options=new Map();
    for(const offer of offers){
      assertProduct(await fetchOfficial(item(offer)),offer);
      const source=await readInventory(offer[0],today);
      for(const row of parseSwedishTrybeSessions(source,today,to,{room:"Frösö Park Spa",duration:offer[3]*60,roomId})){
        options.set(`${row.date}:${row.start}:${row.end}`,row);
      }
    }
    const dates=Map.groupBy([...options.values()],row=>row.date);
    return [...dates].sort(([a],[b])=>a.localeCompare(b)).map(([date,rows])=>{
      const week=emptyWeek();
      week[weekday(date)]=rows.sort((a,b)=>a.start-b.start||a.end-b.end)
        .map(({start,end})=>({start,end,restricted:true,publicBookable:true}));
      return { label,kind:"swim",facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,week,notes:[],
        source:{url:frosoPublicCategory,checkedAt} };
    });
  });
  const offered=fresh??lastGood;
  const recent=offered.map(group=>group.source).sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt))[0];
  const hours=section.hours.filter(g=>!matches(g)).map(g=>
    g.kind==="swim" && g.label==="Spa" && [frosoSpaPage,"https://www.frosoparkhotel.se/hotellinfo/"].includes(g.source.url)
      ? {...g,week:g.week.map(day=>day?.map(({publicBookable:_propertyHours,...slot})=>slot)??null)} : g);
  return {...section,hours:[...hours,...offered],sources:{...section.sources,...(recent&&{hours:recent})}};
}
