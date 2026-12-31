import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const route = "/traning/medlemskap";
const columns = node => node?.props?.columns ?? [];
const rows = node => node?.props?.rows ?? [];
const component = node => node?.props?.component;
const html = node => node?.props?.html;
function fragment(node) {
  const value = html(node);
  return load(typeof value === "string" ? value : "");
}

export function parseSturebadetMembership(pageHtml, rule) {
  if (rule.url !== "https://sturebadet.se" + route) throw Error("Unexpected membership URL");
  const $ = load(pageHtml);
  const marker = "window.HOMEPAGE_CONFIG = ";
  const scripts = $("script").toArray().map(node => $(node).html()?.trim()).filter(value => value?.startsWith(marker));
  if (scripts.length !== 1) throw Error("Missing published membership page");
  const config = JSON.parse(scripts[0].slice(marker.length).replace(/;$/u, ""));
  const matching = config.config?.routes?.filter(item => item.props?.path === route) ?? [];
  const page = matching[0]?.props;
  if (matching.length !== 1 || page?.name !== "Våra medlemskap") throw Error("Missing named membership route");
  const blocks = rows(rows(page.config)[0]);
  const plans = ["Sturebadet Exklusiv", "Heldagsklubben"];
  const cards = columns(blocks[2]).map(node => {
    const [title, details] = columns(component(node)).map(component);
    const heading = fragment(title);
    return { name: normal(heading("body").text()), details: fragment(details) };
  });
  const result = plans.map(name => {
    const matches = cards.filter(card => card.name === name);
    if (matches.length !== 1) throw Error("Missing available membership");
    const detail = matches[0].details;
    const paragraphs = detail("p").toArray().map(node => normal(detail(node).text()));
    const prices = paragraphs.map(line => /^Pris\s*([1-9]\.\d{3}) kr\/mån \(12 mån bindningstid\)$/u.exec(line)).filter(Boolean);
    const access = paragraphs.some(line => /Tillgång till gym, gruppträning och spa:\s*Vardagar: 06:15 – 22:00\s*Helger: 0?8:30 – 20:30/u.test(line));
    if (prices.length !== 1 || !access) throw Error("Missing verified membership terms or fee");
    return name + " (12 mån bindningstid) – " + prices[0][1].replace(".", " ") + " kr/månad";
  });
  const conditions = columns(blocks[9]).map(component);
  const feeRow = columns(rows(conditions[1])[0]).map(component);
  const title = fragment(feeRow[0]);
  const terms = fragment(feeRow[1]);
  const feeText = normal(terms("body").text());
  const fee = /En inträdesavgift på ([1-9] \d{3}) kronor tillkommer[.] Avgiften inkluderar Sturebadets exklusiva introduktionsprogram/u.exec(feeText);
  if (!normal(title("body").text()).includes("Villkor och förmåner") || !fee ||
      !feeText.includes("Ingen inträdesavgift tillkommer på obundna medlemskap")) throw Error("Missing mandatory initiation fee");
  return { prices: result, terms: [
    "Inträdesavgift – " + fee[1] + " kr tillkommer för bundna medlemskap.",
    "Gym, gruppträning och spa ingår; vardagar 06.15–22.00, helger 08.30–20.30.",
    "Kontakta Sturebadet för medlemsansökan och aktuell tillgänglighet. Inte ordinarie dagentré."
  ] };
}
