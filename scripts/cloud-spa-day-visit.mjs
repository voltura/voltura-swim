import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";

export const cloudSpaDayVisitUrl = "https://picassoonline.techotel.dk/sv/hotell-ostersund/hotell-ostersund/dagaktiviteter/";
const sectionId = "hotell-ostersund-cloud-spa";
const visitTitle = "Cloud Spa – dagspa söndag–torsdag";
const pricePrefix = "Dagspa för vuxna söndag–torsdag:";
const spaBarSentence = "Vi erbjuder mat och dryck i spabaren under hela vistelsen.";

class WeekdayProductNotSelected extends Error {
  constructor(date) { super("Missing unique regular Cloud Spa weekday admission"); this.date = date; }
}
const dateOf=value=>typeof value==="string"&&/^20\d{2}-\d{2}-\d{2}T00:00:00$/u.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value.slice(0,10)).toISOString().slice(0,10)===value.slice(0,10)?value.slice(0,10):null;
const isWeekday=date=>![4,5].includes(weekday(date));
const datedUrl=date=>cloudSpaDayVisitUrl+"?date="+date;
const isVisitSource=url=>url===cloudSpaDayVisitUrl||typeof url==="string"&&
  url.startsWith(cloudSpaDayVisitUrl+"?date=")&&dateOf(url.slice(cloudSpaDayVisitUrl.length+6)+"T00:00:00")!==null;

export function parseCloudSpaDayVisit(html, today, expectedDate) {
  if (typeof html !== "string" || html.length > 500_000) throw Error("Invalid Cloud Spa day booking page");
  const $ = load(html);
  if ($("title").length !== 1 || normal($("title").text()) !== "Hotell Östersund - Dagaktiviteter") {
    throw Error("Wrong Cloud Spa booking identity");
  }
  const scripts = $("script:not([src])").toArray().flatMap(node =>
    [...$(node).text().matchAll(/ReservationOrder\.OnLoad\((\{[\s\S]*?\})\);/gu)]);
  if (scripts.length !== 1) throw Error("Ambiguous Cloud Spa public booking data");
  const body = JSON.parse(scripts[0][1]);
  if (typeof body.HotelDate !== "string" || body.HotelDate.slice(0, 10) !== today ||
      !Array.isArray(body.ItemGroups) || !Array.isArray(body.Items)) {
    throw Error("Stale or malformed Cloud Spa booking data");
  }
  const group = body.ItemGroups.filter(row => row?.WareGroupNumber === 39);
  if (group.length !== 1 || group[0].Title !== "Spa") throw Error("Wrong Cloud Spa product group");
  const selected=dateOf(body.SelectedDate);
  if(expectedDate && (selected!==expectedDate||!isWeekday(expectedDate)))throw Error("Wrong selected Cloud Spa weekday");
  const items = body.Items.filter(row => row?.WareNumber === 1327);
  // The unqualified date picker defaults to the next available date. On a
  // weekend edition the exact weekday product is legitimately absent.
  // Only that witnessed response permits a separate, bounded weekday read.
  if(!expectedDate&&items.length===0&&selected&&selected>=today&&selected<=addDays(today,7)&&!isWeekday(selected))
    throw new WeekdayProductNotSelected(selected);
  const item = items[0];
  if (items.length !== 1 || item.WareGroupNumber !== 39 || item.Title !== "Dagspa vuxen sön-tors" ||
      !Number.isInteger(item.PriceNoDiscount) || item.PriceNoDiscount < 100 || item.PriceNoDiscount > 2_000 ||
      item.Price !== item.PriceNoDiscount || typeof item.Description !== "string") {
    throw Error("Missing unique regular Cloud Spa weekday admission");
  }
  const description = normal(item.Description);
  return { price: item.PriceNoDiscount, food: description.includes(spaBarSentence), ...(selected&&{date:selected}) };
}

export async function collectCloudSpaDayVisit(section, previous, fetchOfficial, trySource, checkedAt, today) {
  if (section.id !== sectionId) return;
  let sourceUrl=cloudSpaDayVisitUrl;
  let data=await trySource(cloudSpaDayVisitUrl,async()=>{
    try{return parseCloudSpaDayVisit(await fetchOfficial(cloudSpaDayVisitUrl),today);}
    catch(error){
      if(!(error instanceof WeekdayProductNotSelected))throw error;
      return { nextWeekday: [1,2,3].map(offset=>addDays(error.date,offset)).find(isWeekday) };
    }
  });
  if(data?.nextWeekday){
    const target=data.nextWeekday;
    sourceUrl=datedUrl(target);
    data=await trySource(sourceUrl,async()=>parseCloudSpaDayVisit(await fetchOfficial(sourceUrl),today,target));
  }
  const old = previous?.amenities?.cafe;
  if (data?.food) {
    section.amenities.cafe = { available: true, source: { url: sourceUrl, checkedAt } };
  } else if (!data && isVisitSource(old?.source?.url)) {
    section.amenities.cafe = old;
  } else if (data && isVisitSource(section.amenities.cafe?.source?.url)) {
    delete section.amenities.cafe;
  }

  const visit = section.visit ?? { notes: [], links: [] };
  const notes = visit.notes.filter(note => !note.startsWith(pricePrefix));
  const links = visit.links.filter(link => !(isVisitSource(link.url) && link.title === visitTitle));
  const oldPrice = previous?.visit?.links.some(link => isVisitSource(link.url))
    && previous.visit.notes.find(note => note.startsWith(pricePrefix));
  // Publish a product-specific note, never fixed all-day admission or inferred session inventory.
  const price = data ? pricePrefix + " " + data.price + " kr enligt bokningssidan"+(data.date?" för "+data.date:"")+"." : oldPrice;
  if (price) {
    notes.push(price);
    const visitUrl=data?sourceUrl:previous?.visit?.links.find(link=>isVisitSource(link.url)&&link.title===visitTitle)?.url??cloudSpaDayVisitUrl;
    if (!links.some(link => link.url === visitUrl)) links.push({ title: visitTitle, url: visitUrl });
  }
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
}
