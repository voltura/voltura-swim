import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const kristinebergOfficial = "https://www.lycksele.se/kommun/kultur-och-fritid/bad-och-simhall/kristinebergs-simhall/";
export const kristinebergOperator = "https://underjordskyrkan.se/Fritidscentra.html";
export const bullAugustOfficial = "https://bullaugust.com/bastu/";
const owners = {
  "kristinebergs-simhall": { origin:"https://simhallenkriberg.bokamera.se", name:"Simhallen Kriberg", type:"MedicalBusiness", address:"Skolvägen 7", locality:"Kristineberg" },
  "arholma-osterhamn-bastu": { origin:"https://bullaugustbastu.bokamera.se", name:"Bull-August Gård AB", type:"LocalBusiness", address:"Arholma Södra Byväg 8", locality:"Arholma" },
};
export const kristinebergHirePage = owners["kristinebergs-simhall"].origin + "/book/services";
export const bullAugustHirePage = owners["arholma-osterhamn-bastu"].origin + "/book/services";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,noscript,template,[style*='display:none' i],[style*='display: none' i]";
const exact = ($, selector, text) => $(selector).filter((_, node) => !$(node).closest(hidden).length &&
  normal($(node).text()) === text).length === 1;
const canonical = ($, url) => $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
const single = (items, condition) => {
  const match = items.filter(condition);
  if (match.length !== 1) throw Error("Missing unique private-hire evidence");
  return match[0];
};

function verifyKristinebergOperator(municipal, operator) {
  const $ = load(municipal), o = load(operator);
  if ($("title").text() !== "Kristinebergs simhall" || !canonical($, kristinebergOfficial) ||
      !exact($, "h1", "Kristinebergs simhall") ||
      !exact($, "p", "Simhallen i Kristineberg drivs av Kristineberg fritid ekonomisk förening.") ||
      !exact($, "a, p, li", "0953-205 10") ||
      o("title").text() !== "Fritidscentra | underjordskyrkan.se" ||
      !exact(o, "p", "Förutom verksamheten med Underjordskyrkan och Thornégården driver Kristineberg Fritid Ekonomiska Förening också fritidscentrat, där finns simhall, sporthall och gym. I simhallen finns både bubbelpool och klättervägg.") ||
      !exact(o, "p", "För information om öppettider eller uthyrning, kontakta simhallen på 0953-20510.")) {
    throw Error("Missing Kristineberg official operator and public business identity");
  }
}

function verifyBullAugustOperator(html) {
  const $ = load(html);
  if ($("title").text() !== "Bastu – BULL-AUGUST GÅRD" || !canonical($, bullAugustOfficial) ||
      !exact($, "h1", "Bastu") ||
      !exact($, "p", "Bastun ligger på östra sidan av ön, mindre än en kilometers promenad från Bull-August. Varje sällskap ansvarar för att sätta igång bastuugnen och den tar ungefär 45 minuter att värma upp. Ved finns i vedboden intill och vatten till aggregatet finns på plats. Det finns ingen dusch vid bastun – en traditionell bastu avslutas med ett svalkande dopp i havet. Lämna bastun i städat skick efter ert bastubad.") ||
      $('script[src="https://bullaugustbastu.bokamera.se/embed/v3"]').length !== 1) {
    throw Error("Missing exact Bull-August sauna and public booking provider");
  }
}

function catalogue(html, owner, id) {
  const $ = load(html), root = owner.origin + "/#business";
  if (!canonical($, owner.origin + "/sv/book/services") || $("title").text() !== "Boka tjänster hos " + owner.name + " | " + owner.name ||
      $("base,meta[http-equiv=refresh i]").length) throw Error("Unexpected private-hire service catalogue");
  const schemas = $('script[type="application/ld+json"]').toArray().map(node => {
    const data = $(node).text();
    if (data.length > 200000) throw Error("Oversized private-hire catalogue schema");
    return JSON.parse(data);
  }).filter(item => item?.["@context"] === "https://schema.org");
  const business = single(schemas, item => item["@id"] === root || item["@type"] === owner.type);
  if (business["@type"] !== owner.type || business["@id"] !== root || business.name !== owner.name ||
      business.address?.streetAddress !== owner.address || business.address?.addressLocality !== owner.locality ||
      business.address?.addressCountry !== "SE" ||
      (id === "kristinebergs-simhall" ? business.telephone !== "0953-20510" : !business.sameAs?.includes("https://bullaugust.com"))) {
    throw Error("Unexpected private-hire provider identity");
  }
  const list = single(schemas, item => item["@type"] === "ItemList" && item.name === "Tjänster");
  if (!Array.isArray(list.itemListElement) || list.itemListElement.length !== list.numberOfItems || list.numberOfItems > 20) {
    throw Error("Incomplete private-hire service list");
  }
  return (service, name, slug) => {
    const itemKey = owner.origin + "/#service-" + service;
    const url = owner.origin + "/sv/book/services/" + slug + "-" + service + "/availabletimes";
    const {item} = single(list.itemListElement, e => e.item?.["@id"] === itemKey || normal(String(e.item?.name)) === name);
    if (item["@id"] !== itemKey || item["@type"] !== "Service" || normal(item.name) !== name ||
        item.provider?.["@id"] !== root || item.url !== url || typeof item.description !== "string" ||
        item.description.length > 2000) throw Error("Unexpected private-hire service identity");
    return {item, url, root};
  };
}

export async function collectBokameraPrivateHire(rule, fetchOfficial) {
  const id = rule.privateHireVenue, owner = owners[id];
  if (!owner || rule.url !== owner.origin + "/book/services") throw Error("Unexpected private-hire rule");
  if (id === "kristinebergs-simhall") {
    verifyKristinebergOperator(await fetchOfficial(kristinebergOfficial), await fetchOfficial(kristinebergOperator));
    const {item} = catalogue(await fetchOfficial(rule.url), owner, id)(81239, "Hyra Simhall 1 timme", "hyra-simhall-1-timme");
    const text = normal(item.description);
    const rate = /Pris: ([1-9]\d{1,3}):- för första timmen, ([1-9]\d{1,3}):- för varje timme därutöver, medlem i föreningen ([1-9]\d{1,3}):- rabatt\/tillfälle$/u.exec(text);
    if (item.offers !== undefined || !text.includes("Hyra simhall hel timme, bokas 1 tim/bokning, för bokning 2 tim eller mer görs ny bokning för varje timme.") ||
        !rate || Number(rate[2]) >= Number(rate[1]) || Number(rate[3]) >= Number(rate[1])) {
      throw Error("Missing Kristineberg exact private pool hire tariff");
    }
    return {prices:["Hyra simhallen, första timmen – " + rate[1] + " kr",
      "Varje ytterligare timme – " + rate[2] + " kr"],
      terms:["Priserna gäller hyra av hela simhallen, inte ordinarie allmänbad eller entré per person. Varje timme bokas separat.",
        "Medlem i föreningen får " + rate[3] + " kr rabatt per tillfälle. Bekräfta lediga tider och betalningsvillkor i bokningen."]};
  }
  verifyBullAugustOperator(await fetchOfficial(bullAugustOfficial));
  const service = catalogue(await fetchOfficial(rule.url), owner, id);
  const prices = [[116024,1],[116026,2],[116027,3]].map(([key,hours]) => {
    const {item,url,root} = service(key, "Boka bastu - " + hours + "h", "boka-bastu-" + hours + "h");
    if (!normal(item.description).startsWith("Bokning av bastu i " + hours + "h.") ||
        !item.description.includes("Bastun ligger på östra sidan av ön, mindre än en kilometers promenad från Bull-August. Varje sällskap ansvarar för att själva tända bastuaggregatet och det tar ca 45 min att värma upp. Ved finns i vedboden intill och vatten till aggregatet finns på plats. Det finns ingen dusch vid bastun") ||
        !item.description.includes("ett svalkande dopp i havet.")) throw Error("Missing Bull-August private sauna service scope");
    const offers = item.offers;
    const offer = Array.isArray(offers) && offers.length === 1 && offers[0];
    if (!offer || offer["@type"] !== "Offer" || offer.seller?.["@id"] !== root || offer.url !== url ||
        offer.priceCurrency !== "SEK" || offer.availability !== "https://schema.org/InStock" || !Number.isSafeInteger(offer.price) ||
        offer.price < 50 || offer.price > 5000) throw Error("Missing exact Bull-August advertised sauna tariff");
    return hours + (hours === 1 ? " timme" : " timmar") + " – " + offer.price + " kr per bokning";
  });
  return {prices, terms:["Privat bastubokning för ett eget sällskap vid Österhamn, inte entré per person. Sällskapet tänder bastun självt; uppvärmning tar cirka 45 minuter.",
    "Ved och vatten för bastuaggregatet finns på plats. Ingen dusch; möjlighet till havsdopp. Publicerade priser för bokningsprodukter, inte garanti för lediga tider."]};
}
