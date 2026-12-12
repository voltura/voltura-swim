import { strandparkFilters } from "./danish-strandpark.mjs";
import { load } from "cheerio";

const normalize = text => text.replace(/\s+/gu, " ").trim();
const urls = {
  aire: "https://beaire.com/en/aire-ancient-baths-copenhagen",
  lubker: "https://www.lubker.com/spa-wellness/dagspa/",
  rox: "https://roxresort.com/spa/",
  manon: "https://guldsmedenhotels.com/spa-day-pass-at-manon-les-suites/",
};
const venues = new Map([
  ["dk-aire", { name: "AIRE Ancient Baths København", code: "101", operator: "AIRE Ancient Baths", title: "AIRE ANCIENT BATHS Copenhagen",
    url: urls.aire, read: readAire }],
  ["dk-lubker", { name: "Lübker Spa & Wellness", code: "706", operator: "Lübker Golf & Spa Resort", title: "Dagspa på Djursland",
    url: urls.lubker, allowMissingCanonical: true, read: readLubker }],
  ["dk-rox", { name: "Rox Resort Pool Club & Wellness", code: "259", operator: "Rox Resort", title: "Pool Club & Spa",
    url: urls.rox, read: readRox }],
  ["dk-manon", { name: "Manon Les Suites JungleFish Pool & Spa", code: "101", operator: "Guldsmeden Hotels", title: "Spa Hotels in Copenhagen",
    url: "https://guldsmedenhotels.com/facilities/spa-hotel-copenhagen/", listing: urls.manon, read: readManon }],
]);

function readAire($) {
  for (const script of $('script[type="application/ld+json"]').toArray()) {
    let markup;
    try { markup = JSON.parse($(script).text()); } catch { continue; }
    const graph = Array.isArray(markup?.["@graph"]) ? markup["@graph"] : [markup];
    if (!graph.some(node => node?.["@type"] === "WebPage" && node.url === urls.aire)) continue;
    const faq = graph.find(node => node?.["@type"] === "FAQPage");
    const answer = Array.isArray(faq?.mainEntity) && faq.mainEntity.find(row => row?.name === "Do I have to make a reservation?")?.acceptedAnswer;
    if (answer?.["@type"] === "Answer" && typeof answer.text === "string" &&
        answer.text.startsWith("Yes, to come to AIRE you need to book in advance")) return { requiresBooking: true };
  }
  throw new Error("Missing AIRE Copenhagen advance-booking FAQ");
}

function readLubker($) {
  const paragraphs = $("p").toArray().map(node => normalize($(node).text()));
  if (!paragraphs.some(text => text.includes("Ja, dit besøg i Spa & Wellness skal bookes på forhånd."))) {
    throw new Error("Missing Lübker advance-booking policy");
  }
  const facilities = paragraphs.some(text => text.includes("sauna, dampbad, jacuzzi og rooftop med vildmarkskar"));
  return { requiresBooking: true, amenities: { sauna: facilities, hotTub: facilities } };
}

function readRox($) {
  const faq = $(".fusion-faq-post").toArray().map(node => normalize($(node).text()));
  if (!faq.some(text => text.startsWith("Do I need to book a time slot for the Pool Club?") &&
      text.includes("you would need book a slot time during your reservation process to have access to the Pool Club"))) {
    throw new Error("Missing Rox Pool Club reservation policy");
  }
  const dayPass = $("p").toArray().some(node =>
    normalize($(node).text()).includes("With a Rox Day Pass, enjoy full access to our three heated rooftop pools, sauna"));
  return { requiresBooking: true, amenities: { sauna: dayPass } };
}

function readManon($) {
  const paragraphs = $("p").toArray().map(node => normalize($(node).text()));
  const matches = paragraphs.filter(text => text.includes("With a Spa Day Pass, you get access to the iconic JungleFish Pool, sauna"));
  const thermal = paragraphs.flatMap(text => {
    const value = /JungleFish Pool, heated to (\d{2})°C/u.exec(text)?.[1];
    return value ? [Number(value)] : [];
  });
  if (matches.length !== 1 || thermal.length !== 1 || !(thermal[0] >= 15 && thermal[0] <= 42)) {
    throw new Error("Missing Manon Les Suites day-pass pool evidence");
  }
  return { temperature: thermal[0], amenities: { sauna: true } };
}

export function danishSpaFilterSource(market, facility, section) {
  if (market === "dk" && strandparkFilters.matches(facility, section) &&
      section.website === strandparkFilters.url && section.spaSource === section.website) return strandparkFilters;
  const evidence = venues.get(facility.id);
  if (!evidence || market !== "dk" || facility.name !== evidence.name || facility.municipalityCode !== evidence.code ||
      facility.operator !== evidence.operator || facility.sections.length !== 1 || section.id !== facility.id ||
      section.website !== (evidence.listing ?? evidence.url) || section.spaSource !== section.website) return;
  return evidence;
}

export function applyDanishSpaFilters(venue, section, html, checkedAt) {
  const $ = load(html);
  if (venue === strandparkFilters) {
    for (const [key, supported] of Object.entries(venue.read($).amenities)) {
      const prior = section.amenities[key];
      if (supported && prior?.available == null && !prior?.source)
        section.amenities[key] = { available: true, source: { url: venue.url, checkedAt } };
    }
    return;
  }
  const canonical = $('link[rel="canonical"]');
  if ($("h1").toArray().filter(node => normalize($(node).text()) === venue.title).length !== 1 ||
      canonical.length > 1 || (canonical.length > 0 || !venue.allowMissingCanonical) && canonical.attr("href") !== venue.url) {
    throw new Error("Danish spa filter source identity changed");
  }
  const values = venue.read($);
  const source = { url: venue.url, checkedAt };
  const replace = prior => !prior || prior.url === source.url && Date.parse(prior.checkedAt) <= Date.parse(checkedAt);
  if (replace(section.sources.spa)) section.sources.spa = source;
  if (values.requiresBooking && replace(section.sources.booking)) {
    section.reservationOnly = true;
    section.sources.booking = source;
  }
  for (const [key, supported] of Object.entries(values.amenities ?? {})) {
    const previous = section.amenities[key];
    if (supported && previous?.available !== false && replace(previous?.source)) {
      section.amenities[key] = { ...previous, available: true, source };
    }
  }
  if (values.temperature !== undefined) {
    const name = "JungleFish Pool";
    if (!section.pools.length) section.pools.push({ name, kind: "leisure" });
    const pool = section.pools.find(basin => basin.name === name && basin.kind === "leisure" && !basin.restricted);
    if (pool && !pool.temperatureMinimumSource && pool.temperatureApproximate === undefined && replace(pool.temperatureSource)) {
      pool.temperature = [values.temperature, values.temperature];
      pool.temperatureSource = source;
    }
  }
}
