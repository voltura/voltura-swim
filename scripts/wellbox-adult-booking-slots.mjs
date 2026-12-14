import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek } from "./swedish-timetable.mjs";
import { parseSwedishTrybeSessions, readSwedishTrybeSessions } from "./swedish-trybe-sessions.mjs";

export const wellboxPage = "https://www.strawberry.se/spa/sverige/linkoping/the-wellbox/";
export const wellboxShop = "https://qualityhotelthebox.try.be/";
const site = "9a336301-9c30-404a-9750-a8b14a29e383";
const roomId = "651abb9977e4a1f09e0d4727";
const label = "Bokningsbara spapass (vuxen)";
const days = 12;
const offers = [
  ["653057b361be3b8271053f42","spaentre-son-tis","Spaentré sön-tis"],
  ["652e42d228b3c4dbf50208b5","spaentre-formiddag-ons-fre","Spaentré förmiddag ons-fre"],
  ["6530503e1fc0f0014d044bd7","spaentre-eftermiddag-ons-fre","Spaentré eftermiddag ons-fre"],
  ["65305b48a7c04d85bf0af7b5","spaentre-lordag","Spaentré Lördag"],
];
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript";
const item = ([id,slug]) => wellboxShop + "items/" + id + "/" + slug;

export function wellboxSessionsUrl(id, first) {
  if (!offers.some(([known]) => id === known) || !/^20\d{2}-\d{2}-\d{2}$/u.test(first) ||
      !Number.isFinite(Date.parse(first)) || new Date(first).toISOString().slice(0, 10) !== first) {
    throw Error("Unexpected Wellbox inventory key");
  }
  const query = new URLSearchParams({ date_from: first, date_to: addDays(first,days - 1), quantity: "1" });
  return wellboxShop + "shop/item-availability/sessions/" + site + "/" + id + "?" + query;
}

function assertVenueAndShop(html, store) {
  const page = load(html);
  const shop = load(store);
  const liveLink = (dom, exact) => dom("a[href]").toArray().some(node =>
    !dom(node).closest(hidden).length && URL.canParse(dom(node).attr("href"), exact)
      && new URL(dom(node).attr("href"), exact).href === exact);
  if (page("link[rel=canonical]").attr("href") !== wellboxPage ||
    !/^The Wellbox\b/u.test(normal(page("h1").first().text())) || !liveLink(page,wellboxShop) ||
    offers.some(offer => !liveLink(shop,item(offer)))) throw Error("Missing exact Wellbox public booking catalogue");
}

function assertProduct(html, offer) {
  const $ = load(html);
  const [id,, title] = offer;
  const marker = $(".react-availability-check").filter((_, node) =>
    $(node).attr("data-site-id") === site && $(node).attr("data-offering-id") === id &&
    $(node).attr("data-offering-type") === "session" && normal($(node).attr("data-offering-name")) === title);
  if ($("link[rel=canonical]").attr("href") !== item(offer) || $("h1").length !== 1 ||
    normal($("h1").text()) !== title || marker.length !== 1 ||
    !$("body p,body span,body div").toArray().some(node =>
      !$(node).closest(hidden).length && normal($(node).text()) === "Lasts 2 hours")) {
    throw Error("Missing or conflicting Wellbox adult package");
  }
}

export function parseWellboxSessions(payload, first) {
  return parseSwedishTrybeSessions(payload,first,addDays(first,days - 1),{room:"Wellness",roomId,duration:120});
}

const readSessions = (id,today) => readSwedishTrybeSessions(wellboxSessionsUrl(id,today));

export async function collectWellboxAdultSlots(section, prior, today, checkedAt, fetchOfficial, trySource, read=readSessions) {
  if (section.id !== "the-wellbox-linkoping" || section.reservationOnly !== true) return section;
  const owns = group => group.kind === "swim" && group.label === label && group.facilityOnly && group.bookingSlots &&
    group.source.url === wellboxShop && group.validFrom === group.validTo;
  const lastGood = (prior?.hours ?? []).filter(group => owns(group) &&
    group.validFrom >= today && group.validTo <= addDays(today,days - 1));
  const newGroups = await trySource(wellboxShop,async()=>{
    const [page, shop] = await Promise.all([fetchOfficial(wellboxPage),fetchOfficial(wellboxShop)]);
    assertVenueAndShop(page,shop);
    const unique = new Map();
    // Keep an edition atomic across its small allowlist. Neither a missing
    // product nor a failed network read proves any existing slot sold out.
    for(const offer of offers){
      assertProduct(await fetchOfficial(item(offer)),offer);
      for (const row of parseWellboxSessions(await read(offer[0],today),today)) {
        unique.set(`${row.date}:${row.start}:${row.end}`,row);
      }
    }
    const grouped = Map.groupBy([...unique.values()],row=>row.date);
    return [...grouped].sort(([a],[b])=>a.localeCompare(b)).map(([date,rows])=>{
      const week = emptyWeek();
      week[weekday(date)] = rows.sort((a,b)=>a.start-b.start||a.end-b.end)
        .map(({ start,end })=>({start,end,restricted:true,publicBookable:true}));
      return { label,kind:"swim",facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,week,notes:[],
        source:{url:wellboxShop,checkedAt} };
    });
  });
  const chosen = newGroups ?? lastGood;
  const recent = chosen.map(group=>group.source).sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt))[0];
  const hours = section.hours.filter(group=>!owns(group)).map(group=>
    group.kind==="swim" && group.label==="Spa" && group.source.url===wellboxPage ? {...group,
      week:group.week.map(day=>day?.map(({ publicBookable:_premises,...window })=>window)??null) } : group);
  return {...section,hours:[...hours,...chosen],sources:{...section.sources,...(recent && {hours:recent})}};
}
