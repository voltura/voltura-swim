import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const categoryTitle = "BAD- ÅRSKORT OCH PERIODKORT";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
const venues = {
  "skogas-simhall": {
    operator: "https://www.sodertornsim.se/sida/?ID=504516",
    root: "https://sodertornssimsallskap.ellionshub.se/",
    card: 2, facility: "17", name: "Skogåshallen", address: "Laduvägen 2",
    products: [
      ["3849", "Södertörns Klippkort Vuxen S", "", "10 klipp", "Klippkort vuxen, 10 gånger"],
      ["3831", "Södertörns Klippkort Ungdom S", "Södertörns Klippkort Ungdom 7-15 år", "10 klipp", "Klippkort ungdom 7–15 år, 10 gånger"],
      ["3805", "Södertörns Årskort Vuxen S", "", "år", "Årskort vuxen"],
      ["3832", "Södertörns Årskort Ungdom 7–15 år S", "", "år", "Årskort ungdom 7–15 år"],
    ],
  },
  "varby-simhall": {
    operator: "https://www.sodertornsim.se/sida/?ID=95121",
    root: "https://sodertornssimsallskap-varby.ellionshub.se/",
    card: 15, facility: "23", name: "Vårby Simhall", address: "Vårby allé 30A",
    products: [
      ["3947", "Södertörns Klippkort vuxen 10 ggr V", "Södertörns Klippkort Vuxen 10 gånger", "10 klipp", "Klippkort vuxen, 10 gånger"],
      ["3951", "Södertörns Klippkort Ungdom V", "Södertörns Klippkort Ungdom 10 gånger", "10 klipp", "Klippkort ungdom, 10 gånger"],
      ["3946", "Södertörns Årskort Vuxen V", "Södertörns ÅRSKORT", "år", "Årskort vuxen"],
      ["3953", "Södertörns Årskort Ungdom 7–15 år V", "Södertörns Årskort Ungdom 7–15 år", "år", "Årskort ungdom 7–15 år"],
    ],
  },
};

function only(items, predicate, label) {
  if (!Array.isArray(items) || items.length > 30) throw Error("Malformed Södertörn " + label);
  const hits = items.filter(predicate);
  if (hits.length !== 1) throw Error("Missing unique Södertörn " + label);
  return hits[0];
}
function readData(value) {
  if (value?.success !== true || !value.data || typeof value.data !== "object" || Array.isArray(value.data)) {
    throw Error("Malformed Södertörn public shop response");
  }
  return value.data;
}
function verifyOperator(html, spec) {
  const $ = load(html);
  if (normal($("title").text()) !== "Priser — Södertörns Simsällskap" ||
      $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== spec.operator ||
      $("meta[http-equiv=refresh i]").length || $("base").length > 1 ||
      ($("base").length === 1 && $("base").attr("href") !== "/")) throw Error("Unexpected Södertörn operator price page");
  $(hidden).remove();
  if ($("a[href]").filter((_, node) => $(node).attr("href") === spec.root && normal($(node).text()) === "Badwebbshop").length !== 1 ||
      !normal($("body").text()).includes("Rabatterade abonnemang kan inte köpas online.")) {
    throw Error("Missing Södertörn official shop link and conditions");
  }
}

// Only exact observed anonymous GET catalogue endpoints are used. No account,
// password/config, product checkout, cart, or booking availability is read.
export async function collectSodertornPublicCards(rule, fetchOfficial) {
  const spec = Object.hasOwn(venues, rule.sodertornVenue) && venues[rule.sodertornVenue];
  if (!spec) throw Error("Unexpected Södertörn venue");
  const category = spec.card + "-" + spec.facility;
  if (rule.url !== spec.root + "category/" + category) throw Error("Unexpected Södertörn venue shop");
  verifyOperator(await fetchOfficial(spec.operator), spec);
  const api = spec.root + "api/v2/hub/";
  const home = readData(await fetchOfficial(api + "cards?categoryId=home", "json"));
  const homeSection = only(home.sections, s => s?.id === 1, "shop home section");
  const card = only(homeSection.cards, c => c?.id === spec.card || c?.title === categoryTitle, "shop home card");
  if (card.id !== spec.card || card.title !== categoryTitle || card.href !== "category/" + spec.card ||
      card.callToAction !== "KÖP" || card.facilityMode !== "PICK_FACILITY") throw Error("Unexpected Södertörn public card category");
  const selection = readData(await fetchOfficial(api + "card/facilities?cardId=" + spec.card, "json"));
  const venue = only(selection.facilities, f => f?.id === spec.facility || f?.name === spec.name, "facility selection");
  if (selection.description !== "Välj anläggning du vill tillhöra" || venue.id !== spec.facility ||
      venue.name !== spec.name || venue.description !== spec.address || venue.href !== "/category/" + category) {
    throw Error("Unexpected Södertörn facility selection");
  }
  const inventory = readData(await fetchOfficial(api + "cards?categoryId=" + category, "json"));
  const crumb = only(inventory.breadcrumbs, c => c?.title === categoryTitle, "category breadcrumb");
  if (crumb.href !== venue.href) throw Error("Unexpected Södertörn catalogue breadcrumb");
  const section = only(inventory.sections, s => s?.id === "1" || s?.title === categoryTitle, "catalogue section");
  if (section.id !== "1" || section.title !== categoryTitle || section.cards?.length !== spec.products.length) throw Error("Unexpected Södertörn product list");
  const prices = spec.products.map(([id, title, description, label, publicLabel]) => {
    const item = only(section.cards, c => c?.id === "P" + id || c?.title === title, "product");
    if (item.id !== "P" + id || item.title !== title || item.description !== description ||
        item.href !== "product/" + id + "-" + spec.facility || item.priceLabel !== label ||
        item.callToAction !== "KÖP" || item.footerText !== "" || item.facilityMode !== "" ||
        typeof item.price !== "string" || !/^(?:[1-9]\d{0,2}|[1-9]\u00a0\d{3}),00 kr$/.test(item.price)) {
      throw Error("Unexpected Södertörn product identity or price");
    }
    const amount = Number(item.price.replace(/\u00a0/g, "").replace(",00 kr", ""));
    if (!Number.isSafeInteger(amount) || amount < 100 || amount > 5000) throw Error("Invalid Södertörn card price");
    return publicLabel + " – " + amount.toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr";
  });
  return { prices, terms: [
    "Publicerade klippkort och årskort i webbshoppen med " + spec.name + " vald som anläggning. Inte ordinarie engångsentré.",
    "Rabatterade abonnemang köps inte i webbshoppen. Aktuellt engångspris och rabatterade kortpriser är inte verifierade här.",
  ] };
}
