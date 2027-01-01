import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";
const sources = {
  experium: "https://www.skistar.com/sv/experium/aventyrsbad-surf/aventyrsbad/",
  winery: "https://www.thewineryhotel.se/erbjudanden",
  wineryDetail: "https://www.thewineryhotel.se/erbjudanden/winery-daycation",
  strandbaden: "https://www.strandbaden.se/pool-club-spa/day-retreat/",
};
const open = (html, url, title) => {
  const $ = load(html);
  if ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== url ||
      $("title").text() !== title) throw Error("Unexpected official resort product page");
  $(hidden).remove();
  return $;
};
const exact = ($, selector, text) => $(selector).filter((_, node) => normal($(node).text()) === text);

export function parseExperiumAnnualAdmission(html, rule) {
  if (rule.url !== sources.experium) throw Error("Unexpected Experium public product source");
  const $ = open(html, rule.url, "Experium Äventyrsbad i Sälen | För hela familjen");
  if (exact($, "main h1", "Experium äventyrsbad").length !== 1) throw Error("Missing Experium venue");
  const button = exact($, "button.c-collapse__toggle", "Experiumkort – badkort och priser");
  if (button.length !== 1 || !button.attr("aria-controls")) throw Error("Missing Experium public tariff accordion");
  const panel = $(".c-collapse__body").filter((_, node) => $(node).attr("id") === button.attr("aria-controls"));
  if (panel.length !== 1) throw Error("Missing Experium tariff panel");
  const rows = panel.find("p,h2,table").toArray();
  const start = rows.findIndex(node => $(node).is("p") && normal($(node).text()) === "Bada så mycket du vill under ett helt år!");
  const end = rows.findIndex(node => $(node).is("h2") && normal($(node).text()) === "Höstbadkort");
  if (start < 0 || end <= start) throw Error("Missing separate Experium annual and autumn tariff boundaries");
  const annual = rows.slice(start, end);
  const proof = phrase => annual.filter(node => $(node).is("p") && normal($(node).text()).includes(phrase)).length === 1;
  if (!proof("Med Experiumkortet har du tillgång till både äventyrsbadet och morgonsim.") ||
      !proof("Årsbadkortet är giltigt i 12 månader från inköpsdatum.") ||
      !proof("Folkbokförda i kommunen har 25 % rabatt på årsbadkortet.") ||
      !rows.some(node => $(node).is("p") && normal($(node).text()) === "Villkor: Experiumkortet köps på plats på Experium. Kortet är personligt och spa ingår inte. Alla besök måste förbokas med den kampanjkod du får vid köp. Du får ta del av fullständiga villkor i samband med köp.")) {
    throw Error("Missing Experium annual card visitor terms");
  }
  const tables = annual.filter(node => $(node).is("table"));
  if (tables.length !== 1) throw Error("Missing unique Experium annual table");
  const tr = $(tables[0]).find("tr").toArray();
  const header = ["Vuxen", "Senior (65+)", "Ungdom (7–17)", "Barn (3–6)", "Familj (två vuxna, två barn/ungdomar)"];
  const cells = (row, tag) => $(row).children(tag).toArray().map(node => normal($(node).text()));
  const amounts = tr.length === 2 ? cells(tr[1], "td") : [];
  if (JSON.stringify(cells(tr[0], "th")) !== JSON.stringify(header) || amounts.length !== header.length ||
      amounts.some(amount => !/^[1-9]\d{0,2}(?: \d{3})* SEK$/u.test(amount))) {
    throw Error("Missing complete Experium annual price columns");
  }
  return {
    prices: header.map((label, index) => "Årsbadkort " + label + " – " + amounts[index].replace(" SEK", " kr")),
    terms: ["Personligt 12-månaderskort för äventyrsbadet och morgonsim, köps på plats; besök förbokas. Folkbokförda i kommunen får 25 % rabatt vid uppvisat intyg. Spa ingår inte. Kontrollera pris för enstaka besök i bokningen."],
  };
}

export async function collectWineryDaycationAdmission(rule, fetchOfficial) {
  if (rule.url !== sources.winery) throw Error("Unexpected Winery day package source");
  const $ = open(await fetchOfficial(rule.url), rule.url, "Våra bästa hotellerbjudanden | The Winery Hotel");
  const card = $("a[href]").filter((_, node) => {
    try { return new URL($(node).attr("href"), rule.url).href === sources.wineryDetail &&
      $(node).find("p").toArray().some(p => /^Från \d+ kr\/pers$/u.test(normal($(p).text()))); }
    catch { return false; }
  });
  if (card.length !== 1 || !normal(card.text()).startsWith("Winery Daycation") ||
      !normal(card.text()).includes("Tillgång till vår rooftop pool och tvårätterslunch i vår italienska trattoria Gallo Nero ingår.")) {
    throw Error("Missing Winery day-use tariff card");
  }
  const prices = card.find("p").filter((_, node) => /^Från \d+ kr\/pers$/u.test(normal($(node).text())));
  const match = prices.length === 1 && /^Från ([1-9]\d{0,4}) kr\/pers$/u.exec(normal(prices.text()));
  if (!match) throw Error("Missing unique Winery package starting fee");
  const detail = open(await fetchOfficial(sources.wineryDetail), sources.wineryDetail, "Winery Daycation | The Winery Hotel");
  if (exact(detail, "h1", "Paketerbjudande: Winery Daycation").length !== 1 ||
      exact(detail, "li", "Tillgång till takterrass, rooftop pool och gym").length !== 1 ||
      exact(detail, "li", "Tvårätterslunch i vår italienska trattoria Gallo Nero (valfri varmrätt samt val av förrätt eller efterrätt)").length !== 1 ||
      exact(detail, "p", "NB: Barn är välkomna att bada i poolen varje dag fram till klockan 12.00. Därefter är poolen endast öppen för vuxna och ungdomar över 16 år.").length !== 1 ||
      exact(detail, "a", "BOKA WINERY DAYCATION").length !== 1) {
    throw Error("Missing Winery rooftop day-package access proof");
  }
  return {
    prices: ["Winery Daycation – från " + Number(match[1]).toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr/person"],
    terms: ["Dagspaket med tvårätterslunch samt tillgång till rooftop pool och gym. Barn får bada till kl. 12; därefter endast vuxna och ungdomar över 16 år. Kontrollera valt datum och pris."],
  };
}

export function parseStrandbadenMorningAdmission(html, rule) {
  if (rule.url !== sources.strandbaden) throw Error("Unexpected Strandbaden morning pass source");
  const $ = open(html, rule.url, "Day Retreat | En härlig dag med poolhäng | Falkenberg Strandbad®");
  if (exact($, "h1", "Dagspa i Falkenberg").length !== 1) throw Error("Missing Strandbaden day-spa venue");
  const month = exact($, "span.title-text", "Månadskort på Morning Retreat");
  const morning = exact($, "span.title-text", "Morning Retreat");
  if (month.length !== 1 || morning.length !== 1) throw Error("Missing unique Strandbaden morning pass heading");
  const card = month.closest(".fusion-builder-row.inner-row");
  const day = morning.closest(".fusion-builder-row.inner-row");
  const proof = normal(day.text());
  if (card.length !== 1 || day.length !== 1 || !proof.includes("Starta dagen lugnt & stillsamt i vår Pool Club!") ||
      !proof.includes("Tid: 09:00 – 12:00") || !normal(card.text()).includes("Köp i receptionen")) {
    throw Error("Missing Strandbaden public morning pool access");
  }
  const row = card.find("p").filter((_, node) => normal($(node).text()).includes("Månadskort:"));
  const match = row.length === 1 && /Månadskort: ([1-9]\d{0,4}) kr \/ 30 dagar[.]$/u.exec(normal(row.text()));
  if (!match) throw Error("Missing Strandbaden month pass price");
  return { prices: ["Morning Retreat månadskort – " + match[1] + " kr/30 dagar"],
    terms: ["Månadskort för Morning Retreat med Pool Club kl. 09–12, köps i receptionen. Kontrollera enstaka dagspass och tillgänglighet i bokningen."] };
}
