import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

// A reviewed, operator-linked Boka account publishes its price cards without
// a login or a reservation. Read only the exact category and visible price/time
// pairs; do not query availability or price data outside the named offer.
export function bokaSeAdmission(html, rule) {
  const $ = load(html);
  $("script,style,noscript,template,[hidden],[aria-hidden=true]:not(i)").remove();
  const canonical = $("head link[rel=canonical]");
  if (canonical.length !== 1 || canonical.attr("href") !== rule.canonical) {
    throw new Error("Missing canonical Boka booking account");
  }
  const section = $("section.category").filter((_, node) => $(node).attr("id") === rule.categoryId);
  if (section.length !== 1 || section.find("h3").length !== 1 ||
      normal(section.find("h3").text()) !== rule.categoryHeading) {
    throw new Error("Missing unique reviewed Boka category");
  }
  const namePattern = new RegExp(rule.offerPattern, "u");
  const descriptionPattern = rule.descriptionPattern && new RegExp(rule.descriptionPattern, "u");
  const products = section.find("article.article").toArray();
  const prices = [];
  const names = new Set();
  for (const product of products) {
    const card = $(product);
    const headings = card.children("h4"), info = card.children(".article-info");
    const name = normal(headings.text());
    if (headings.length === 1 && rule.omitOfferNames?.includes(name)) continue;
    if (headings.length !== 1 || !namePattern.test(name) || names.has(name) || info.length !== 1 ||
        descriptionPattern && !descriptionPattern.test(normal(card.children("p.sr-only").text()))) {
      throw new Error("Unexpected card in reviewed Boka category");
    }
    const duration = info.children("i.bi-clock + span"), price = info.children("i.bi-cash + span");
    const time = normal(duration.text()), amount = normal(price.text());
    if (duration.length !== 1 || price.length !== 1 || time !== rule.duration ||
        !/^\d+(?: \d{3})*,\d{2} SEK inkl[.] moms$/u.test(amount)) {
      throw new Error("Missing verified Boka day-pass duration or price");
    }
    names.add(name);
    prices.push(name + " – " + time + " – " + amount);
  }
  if (prices.length !== rule.requiredPriceRows) throw new Error("Incomplete reviewed Boka category");
  return { prices, terms: [] };
}
