import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const faqUrl = "https://filbornaarena.se/vatten";
const homepage = "https://filbornaarena.se/";
const newsUrl = homepage + "api/news/list/get?categories=1";
const question = "Vad kostar entré till badet?";

function rows(html) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden]").remove();
  return $("p").toArray().flatMap(node => {
    const row = $(node).clone();
    row.find("br").replaceWith("\n");
    return row.text().split("\n").map(normal).filter(Boolean);
  });
}

function collectUnique(source, predicate) {
  const found = [];
  function visit(value) {
    if (!value || typeof value !== "object") return;
    if (predicate(value)) found.push(value);
    Object.values(value).forEach(visit);
  }
  visit(source);
  if (found.length !== 1) throw Error("Missing unique Filborna public admission component");
  return found[0];
}

export function filbornaFaqPrices(html) {
  const $ = load(html);
  if (!$("title").text().includes("Filborna Arena")) throw Error("Not the official Filborna venue");
  const prefix = "window.HOMEPAGE_CONFIG = ";
  const scripts = $("script").map((_, node) => $(node).text().trim()).get().filter(text => text.startsWith(prefix));
  if (scripts.length !== 1) throw Error("Missing official Filborna route configuration");
  const config = JSON.parse(scripts[0].slice(prefix.length).replace(/;$/u, "")).config;
  const route = collectUnique(config?.routes, value => value.path === "/vatten" && !!value.config);
  const component = collectUnique(route.config, value => value.component === "zoezi-text-next" && value.name === question);
  const lines = rows(component.props?.html ?? "");
  const scope = "En badentré ger tillgång till motionssim och allmänt bad under ett tillfälle.";
  if (!lines.includes(scope) ||
      !lines.includes("Köps på plats i vår reception.")) throw Error("Missing Filborna public single ticket terms");
  const prices = lines.filter(value => /^(?:Vuxen|Barn): \d+ kr[.]$/u.test(value));
  if (prices.length !== 2 || !prices.some(p => p.startsWith("Vuxen:")) || !prices.some(p => p.startsWith("Barn:"))) {
    throw Error("Incomplete Filborna public admission fees");
  }
  return { prices, terms: [scope, "Köps på plats i vår reception."] };
}

export function filbornaNewsPrices(json) {
  const articles = JSON.parse(json);
  if (!Array.isArray(articles)) throw Error("Expected public Filborna news list");
  const selected = articles.filter(row => row?.id === 24 && row.title === "Staden höjer badpriserna från 1 januari 2027" &&
    row.published === "2026-12-22 00:00:00" && row.slug === "staden-hojer-badpriserna-fran-1-januari-2027");
  if (selected.length !== 1 || typeof selected[0].content !== "string") throw Error("Missing verified Filborna tariff announcement");
  const $ = load(selected[0].content);
  $("script,style,template,noscript,[hidden]").remove();
  if ($("h1").length !== 1 || normal($("h1").text()) !== "Nya badpriser från 1 januari 2027" ||
      !rows($.html()).some(row => /^Från och med den 1 januari 2027 höjer Helsingborgs stad priserna för bad[.].*Filborna Arena[.]$/u.test(row))) {
    throw Error("Missing official Filborna venue and tariff effective date");
  }
  const ticket = $("p").filter((_, node) => $(node).find("strong").length === 1 &&
    normal($(node).find("strong").text()) === "Engångsentré");
  if (ticket.length !== 1) throw Error("Missing unique Filborna single-visit tariff");
  const charges = rows(ticket.toString());
  if (charges.length !== 3 || charges[0] !== "Engångsentré" ||
      !/^Vuxen: \d+ kr$/u.test(charges[1]) || !/^Ungdom: \d+ kr$/u.test(charges[2])) {
    throw Error("Incomplete Filborna 2027 admission prices");
  }
  return { prices: charges.slice(1), terms: [] };
}

export async function collectFilbornaAdmission(rule, fetchOfficial) {
  if (rule.format === "filbornaFaq" && rule.url === faqUrl) return filbornaFaqPrices(await fetchOfficial(faqUrl));
  if (rule.format === "filbornaNews" && rule.url === homepage) return filbornaNewsPrices(await fetchOfficial(newsUrl));
  throw Error("Unreviewed Filborna admission source");
}
