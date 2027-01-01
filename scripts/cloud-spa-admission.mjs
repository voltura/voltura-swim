import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { cloudPublicSlotPage, cloudSpaPublicPage } from "./cloud-spa-dated-sessions.mjs";
import { cloudSpaDayVisitUrl } from "./cloud-spa-day-visit.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i],[style*='visibility:hidden' i],[style*='visibility: hidden' i],[style*='line-through' i]";

export function parseCloudSpaAdmission(html, rule) {
  const $ = load(html);
  if (rule.url !== cloudSpaPublicPage || $("title").text() !== "Spa i Östersund – Cloud Spa på taket | Hotell Östersund" ||
      $("base,meta[http-equiv=refresh i]").length) throw Error("Unexpected Cloud Spa public tariff page");
  $(hidden).remove();
  const menu = cloudPublicSlotPage($.html());
  if (!menu || !menu.friday || !menu.jacuzzi) throw Error("Missing Cloud Spa day-pass slot and pool scope");
  const card = (name) => {
    const title = $("h3").filter((_, node) => normal($(node).text()) === name);
    if (title.length !== 1 || title.parent().children("h3").length !== 1) throw Error("Missing Cloud Spa named tariff card");
    return title.parent();
  };
  const entry = card("En hel dag på Cloud"), conditions = card("Vi har öppet");
  const link = entry.find("a[href]");
  if (link.length !== 1 || link.attr("href") !== cloudSpaDayVisitUrl || normal(link.text()) !== "Boka dagspa" ||
      entry.parent()[0] !== conditions.parent()[0] ||
      !entry.children("p").toArray().some(node => normal($(node).text()) === "Dagspa")) {
    throw Error("Missing separate public Cloud Spa day entry");
  }
  const exactAmount = (label) => {
    const row = entry.find("p").filter((_, node) => normal($(node).text()) === label);
    const price = normal(row.next("p").text());
    const amount = /^([1-9]\d{1,3}) kr$/u.exec(price);
    if (row.length !== 1 || row.next("p").length !== 1 || !amount) throw Error("Missing Cloud Spa standard day-pass tariff");
    return Number(amount[1]);
  };
  const weekday = exactAmount("Sön – tors"), weekend = exactAmount("Fre – lör");
  if (menu.weekendRate !== weekend) throw Error("Conflicting Cloud Spa advertised weekend tariff");
  const rows = conditions.find("span").map((_, node) => normal($(node).text())).get();
  const child = rows.filter(row => row.startsWith("Spaentré barn —"));
  const childRates = child.length === 1 && /^Spaentré barn — boende ([1-9]\d{1,3}) kr \/ icke-boende ([1-9]\d{1,3}) kr[.]$/u.exec(child[0]);
  const hotel = rows.filter(row => row.startsWith("Hotellgäst —"));
  const hotelRate = hotel.length === 1 && /^Hotellgäst — spaentré ([1-9]\d{1,3}) kr [(]ingår i spapaket[)][.]$/u.exec(hotel[0]);
  if (!childRates || !hotelRate || rows.filter(row => row === "Barn upp till 15 år välkomna 09 – 12.").length !== 1) {
    throw Error("Missing Cloud Spa child and hotel-guest conditions");
  }
  return {
    prices: ["Dagspa söndag–torsdag – " + weekday + " kr", "Dagspa fredag–lördag – " + weekend + " kr",
      "Barn, icke-boende enligt prisöversikten – " + childRates[2] + " kr", "Barn, hotellgäster – " + childRates[1] + " kr",
      "Hotellgäst – " + hotelRate[1] + " kr (ingår i spapaket)"],
    terms: ["Separat dagspa bokas för ett valt pass; övernattning krävs inte. Tider kan variera på sommaren.",
      "Barn upp till 15 år är välkomna kl. 09–12 enligt den publika prisöversikten. Prisöversikten specificerar inte undantag för de yngsta barnen. Kontrollera de separata åldersvillkoren och priset för 15-åringar i bokningen eller hos hotellet.",
      "Priser för hotellgäster gäller endast boende och ska inte förväxlas med dagspapriset för icke-boende."],
  };
}
