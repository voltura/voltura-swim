import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const billingehusDaySpaUrl = "https://billingehus.com/erbjudanden/hela-dig-hela-dagen/";
const hidden = "[hidden],[aria-hidden=true i],[inert],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";
const packageName = "Hela dig, Hela dagen";

export function parseBillingehusDaySpaAdmission(html, rule) {
  const $ = load(html);
  if (rule.url !== billingehusDaySpaUrl || $('link[rel="canonical"]').length !== 1 ||
      $('link[rel="canonical"]').attr("href") !== billingehusDaySpaUrl ||
      $("title").text() !== "Hela dig, hela dagen | Billingehus | Du hör hemma på toppen") {
    throw Error("Unexpected Billingehus day-spa page");
  }
  $(hidden).remove();
  const main = $("main");
  if (main.length !== 1 || main.find("h1").length !== 1 || normal(main.find("h1").text()) !== packageName) {
    throw Error("Missing unique Billingehus day-spa heading");
  }
  // Restrict evidence to the package itself, before the FAQ and unrelated offers.
  const nodes = main.find("h1,h2,p,li").toArray();
  const end = nodes.findIndex(node => $(node).is("h2") && normal($(node).text()) === "Vanliga frågor och svar");
  if (end < 0) throw Error("Missing Billingehus package boundary");
  const rows = nodes.slice(0, end);
  const exactly = (tag, text) => rows.filter(node => $(node).is(tag) && normal($(node).text()) === text).length === 1;
  for (const [tag, text] of [
    ["li", "En hel dag på spa från kl. 09.00*"],
    ["li", "Aktivitetsklasser"],
    ["li", "En lunch på Sandbergs"],
    ["li", "Lån av badrock, tofflor och handduk."],
    ["p", "*Observera att Elevation Spa är tillgängligt först från kl. 14.00 tisdag–fredag. Övriga dagar från kl 09.00."],
    ["p", "Under sommar och utvalda skollov har vi ”Lovfrid” då familjer med barn välkomnas till Earth Spa kl. 9–13. Elevation Spa har alltid 15-årsgräns."],
  ]) {
    if (!exactly(tag, text)) throw Error("Missing Billingehus public day-package scope");
  }
  const prices = rows.filter(node => $(node).is("p") && normal($(node).text()).startsWith("Pris:"));
  const match = prices.length === 1 && /^Pris: (\d{3,5})–(\d{3,5}):-\/person$/u.exec(normal($(prices[0]).text()));
  if (!match || Number(match[1]) >= Number(match[2])) throw Error("Missing unique Billingehus package price range");
  const format = number => Number(number).toLocaleString("sv-SE").replace(/\u00a0/g, " ");
  return {
    prices: ["Hela dig, hela dagen – " + format(match[1]) + "–" + format(match[2]) + " kr/person"],
    terms: ["Dagspapaket med lunch, aktivitetsklasser och tillträde till Elevation Spa från kl. 14 tisdag–fredag och kl. 9 övriga dagar. Elevation Spa har alltid 15-årsgräns."],
  };
}
