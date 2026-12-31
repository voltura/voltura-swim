import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { havsbadenSpaUrl } from "./hotel-spa-browser-source.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";
const cards = ["Dagspa", "Dagspa Sand", "Dagspa Guldkorn"];

export function parseHavsbadenAdmission(html, rule) {
  const $ = load(html);
  if (rule.url !== havsbadenSpaUrl || $('link[rel="canonical"]').length !== 1 ||
      $('link[rel="canonical"]').attr("href") !== havsbadenSpaUrl ||
      $("title").text() !== "Spa i Grisslehamn | Hotell Havsbaden Spa") throw Error("Unexpected Havsbaden day-spa page");
  const prices = [], terms = [];
  for (const name of cards) {
    const heading = $("article h3").filter((_, node) => normal($(node).text()) === name);
    if (heading.length !== 1 || heading.closest(hidden).length) throw Error("Missing unique Havsbaden day-spa card");
    const card = heading.closest("article");
    if (card.find("li").filter((_, node) => normal($(node).text()) === "Spaentré hela dagen").length !== 1) {
      throw Error("Missing Havsbaden day-entry proof");
    }
    const box = card.find("div.space-y-1").filter((_, node) => !$(node).closest(hidden).length);
    if (box.length !== 1) throw Error("Missing Havsbaden tariff box");
    for (const day of ["VARDAGAR", "HELGER"]) {
      const row = box.children("div").filter((_, node) => normal($(node).children("span").first().text()).toLocaleUpperCase("sv") === day);
      if (row.length !== 1 || row.children("span").length !== 2 || row.closest(hidden).length) throw Error("Missing Havsbaden price tier");
      const price = normal(row.children("span").last().text());
      if (!/^fr[.] \d+(?: \d{3})* kr \/ person$/u.test(price)) throw Error("Unrecognized Havsbaden starting price");
      const label = day === "VARDAGAR" ? "vardagar" : "helger";
      prices.push(name + ", " + label + " – " + price);
    }
    const note = normal(box.children("p").text());
    if (name === "Dagspa") {
      const child = /^Barn 5–15 år: halva priset[.] Barn 0–4 år: (\d+) kr[.] Helgpriser gäller även röda dagar och aftnar[.]$/u.exec(note);
      if (!child || !card.find("li").toArray().some(node =>
        normal($(node).text()) === "Barn 0–4 år: " + child[1] + " kr (kl 13–17)") ||
        !card.find("li").toArray().some(node => normal($(node).text()) === "Barn 5–15 år: halva priset (kl 13–17)")) {
        throw Error("Missing exact Havsbaden child and holiday terms");
      }
      prices.push("Dagspa, barn 0–4 år – " + child[1] + " kr (kl. 13–17)");
      terms.push("Dagspa: barn 5–15 år betalar halva priset kl. 13–17; helgpriser gäller även röda dagar och aftnar.");
    } else if (name === "Dagspa Sand") {
      const holiday = /^Röda dagar samt aftnar (\d+) kr\/person med brunch efter säsong [(]gäller även julbrunch[)][.]$/u.exec(note);
      if (!holiday) throw Error("Missing Havsbaden holiday brunch price");
      prices.push(name + ", röda dagar och aftnar med brunch – " + holiday[1] + " kr/person");
    }
  }
  return { prices, terms };
}
