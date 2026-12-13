import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const cloudSpaDayVisitUrl = "https://picassoonline.techotel.dk/sv/hotell-ostersund/hotell-ostersund/dagaktiviteter/";
const sectionId = "hotell-ostersund-cloud-spa";
const visitTitle = "Cloud Spa – dagspa söndag–torsdag";
const pricePrefix = "Dagspa för vuxna söndag–torsdag:";
const spaBarSentence = "Vi erbjuder mat och dryck i spabaren under hela vistelsen.";

export function parseCloudSpaDayVisit(html, today) {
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
  const items = body.Items.filter(row => row?.WareNumber === 1327);
  const item = items[0];
  if (items.length !== 1 || item.WareGroupNumber !== 39 || item.Title !== "Dagspa vuxen sön-tors" ||
      !Number.isInteger(item.PriceNoDiscount) || item.PriceNoDiscount < 100 || item.PriceNoDiscount > 2_000 ||
      item.Price !== item.PriceNoDiscount || typeof item.Description !== "string") {
    throw Error("Missing unique regular Cloud Spa weekday admission");
  }
  const description = normal(item.Description);
  return { price: item.PriceNoDiscount, food: description.includes(spaBarSentence) };
}

export async function collectCloudSpaDayVisit(section, previous, fetchOfficial, trySource, checkedAt, today) {
  if (section.id !== sectionId) return;
  const data = await trySource(cloudSpaDayVisitUrl, async () =>
    parseCloudSpaDayVisit(await fetchOfficial(cloudSpaDayVisitUrl), today));
  const old = previous?.amenities?.cafe;
  if (data?.food) {
    section.amenities.cafe = { available: true, source: { url: cloudSpaDayVisitUrl, checkedAt } };
  } else if (!data && old?.source?.url === cloudSpaDayVisitUrl) {
    section.amenities.cafe = old;
  } else if (data && section.amenities.cafe?.source?.url === cloudSpaDayVisitUrl) {
    delete section.amenities.cafe;
  }

  const visit = section.visit ?? { notes: [], links: [] };
  const notes = visit.notes.filter(note => !note.startsWith(pricePrefix));
  const links = visit.links.filter(link => !(link.url === cloudSpaDayVisitUrl && link.title === visitTitle));
  const oldPrice = previous?.visit?.links.some(link => link.url === cloudSpaDayVisitUrl)
    && previous.visit.notes.find(note => note.startsWith(pricePrefix));
  // Publish a product-specific note, never fixed all-day admission or inferred session inventory.
  const price = data ? pricePrefix + " " + data.price + " kr enligt bokningssidan." : oldPrice;
  if (price) {
    notes.push(price);
    if (!links.some(link => link.url === cloudSpaDayVisitUrl)) links.push({ title: visitTitle, url: cloudSpaDayVisitUrl });
  }
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
}
