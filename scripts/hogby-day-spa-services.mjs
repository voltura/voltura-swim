import { load } from "cheerio";

// The operator's booking widget advertises these public services. BokaMera
// repeats each of them as structured data on its Swedish service catalogue.
const site = "https://hogbygard.bokamera.se";
const directory = site + "/sv/book/services";
const business = site + "/#business";
const products = {
  badpaket: { id: 123418, slug: "badpaket", title: "Badpaket" },
  yoga: { id: 123421, slug: "spabad-yoga-lunch-sondag", title: "Spabad + yoga + lunch · söndag" },
};

function single(values, predicate) {
  const match = values.filter(predicate);
  if (match.length !== 1) throw Error("Missing unique Högby service information");
  return match[0];
}

export function hogbyDaySpaService(html, product) {
  const { id, slug, title } = products[product];
  const $ = load(html);
  $("noscript,template,[hidden]").remove();
  const canonical = $("link[rel=canonical]");
  if (canonical.length !== 1 || canonical.attr("href") !== directory) throw Error("Unexpected Högby services address");
  const schemas = $('script[type="application/ld+json"]').toArray().map(node => {
    const data = $(node).text();
    if (data.length > 200_000) throw Error("Unexpected Högby service catalogue size");
    return JSON.parse(data);
  }).filter(item => item?.["@context"] === "https://schema.org");
  const spa = single(schemas, item => item["@type"] === "DaySpa" && item["@id"] === business);
  if (spa.name !== "Högby Spa och Konferens" || !Array.isArray(spa.sameAs) ||
      !spa.sameAs.includes("https://www.hogbygard.se")) throw Error("Unexpected Högby service provider");
  const list = single(schemas, item => item["@type"] === "ItemList" && item.name === "Tjänster");
  if (!Array.isArray(list.itemListElement) || list.itemListElement.length !== list.numberOfItems) {
    throw Error("Incomplete Högby service catalogue");
  }
  const key = site + "/#service-" + id;
  const url = directory + "/" + slug + "-" + id + "/availabletimes";
  const { item } = single(list.itemListElement, entry => entry.item?.["@id"] === key || entry.item?.name === title);
  if (item["@id"] !== key || item["@type"] !== "Service" || item.name !== title ||
      item.provider?.["@id"] !== business || item.url !== url || typeof item.description !== "string" ||
      !item.description.includes("spaavdelning")) throw Error("Unexpected Högby day-spa service");
  const offers = item.offers;
  if (!Array.isArray(offers) || !offers.length || !offers.every(offer => offer["@type"] === "Offer"
      && offer.seller?.["@id"] === business && offer.url === url && offer.availability === "https://schema.org/InStock"
      && offer.priceCurrency === "SEK" && Number.isSafeInteger(offer.price) && offer.price > 0 && offer.price <= 10000)) {
    throw Error("Missing available Högby day-spa offers");
  }
  return { description: item.description, from: Math.min(...offers.map(offer => offer.price)) };
}
