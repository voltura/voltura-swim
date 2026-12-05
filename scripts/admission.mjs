import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const headings = "h1,h2,h3,h4,h5,h6";
const defaultRows = "tr,p,li";
const money = /\b\d[\d\s]*(?:[.,]\d{1,2})?\s*(?:kr\b|kronor\b|SEK\b|:-)/giu;
const free = /\b(?:gratis(?:bad)?|fri (?:bad)?entré|kostnadsfri(?:tt)?)\b/iu;

function amountColumnRow($, node, cells, { priceColumn, labelColumn }) {
  const table = $(node).closest("table");
  const heading = table.find("tr").toArray().find(row => $(row).children("th,td").toArray()
    .some(cell => normal($(cell).text()) === priceColumn));
  if (!heading || heading === node) return "";
  const headers = $(heading).children("th,td").toArray().map(cell => normal($(cell).text()));
  const index = headers.indexOf(priceColumn);
  const labelIndex = labelColumn ? headers.indexOf(labelColumn) : 0;
  if (index < 0 || labelIndex < 0 || labelIndex === index || headers.lastIndexOf(priceColumn) !== index || cells.length !== headers.length) return "";
  const label = cells[labelIndex];
  const charge = cells[index];
  if (!label || !charge || !/\p{L}/u.test(label)) return "";
  const price = /^\d+(?: \d{3})*(?:[.,]\d{1,2})?$/u.test(charge) ? `${charge} kr` : charge;
  const audience = /\b(?:vuxen|barn|familj)\b/iu.test(headers[labelIndex]) ? ` (${headers[labelIndex]})` : "";
  const period = /^(?:pris|kostnad)(?: \(kr\))?$/iu.test(priceColumn) ? "" : ` (${priceColumn})`;
  return `${label}${audience}${period} – ${price}`;
}

function loadAdmissionPage(html) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden]").remove();
  const title = normal($("title").first().text());
  if (/\b404\b|sidan (?:kunde inte|kan inte) hittas|page not found|just a moment|access denied/iu.test(title)) {
    throw new Error("Official admission page is unavailable");
  }
  return $;
}

function htmlAdmission(html, rule, today) {
  const $ = loadAdmissionPage(html);
  const main = $(rule.selector ?? "main");
  const scope = main.length ? main : $(rule.selector ?? "body");
  if (!scope.length || rule.match && !normal(scope.text()).toLocaleLowerCase("sv").includes(rule.match.toLocaleLowerCase("sv"))) {
    throw new Error("Missing verified admission content");
  }
  if (!(rule.prices || rule.terms)) return { prices: [], terms: [] };
  if (!rule.selector && !rule.heading) throw new Error("Admission extraction needs a reviewed page section");

  const rows = rule.rows ?? defaultRows;
  const nodes = scope.filter(rows).add(scope.find(headings + "," + rows)).toArray();
  let first = 0;
  let end = nodes.length;
  if (rule.heading) {
    const titles = nodes.map((node, index) => $(node).is(headings) && normal($(node).text()) === rule.heading ? index : -1).filter(index => index >= 0);
    if (titles.length !== 1) throw new Error("Expected one verified admission heading: " + rule.heading);
    const headingIndex = titles[0];
    const level = Number(nodes[headingIndex].tagName.slice(1));
    first = headingIndex + 1;
    const next = nodes.findIndex((node, index) => index >= first && $(node).is(headings) && Number(node.tagName.slice(1)) <= level);
    if (next >= 0) end = next;
  }
  if (rule.validFrom && today < rule.validFrom || rule.validTo && today > rule.validTo) return { prices: [], terms: [] };
  const headingYear = rule.heading?.match(/\b20\d{2}\b/u)?.[0];
  if (headingYear && !rule.validFrom && !rule.validTo && headingYear !== today.slice(0, 4)) return { prices: [], terms: [] };

  const paragraphs = nodes.slice(first, end).filter(node => $(node).is(rows) && !$(node).parents(rows).length)
    .map(node => {
      const element = $(node).clone();
      element.find("br").replaceWith(" ");
      if (!element.is("tr")) return normal(element.text());
      const cells = element.children("th,td").toArray().map(cell => normal($(cell).text()));
      if (rule.priceColumn) return amountColumnRow($, node, cells, rule);
      return cells.filter(cell => cell.match(money)).length <= 1 ? [...new Set(cells.filter(Boolean))].join(" – ") : "";
    }).filter(text => text.length > 0 && text.length <= 280);
  const termsPattern = rule.terms && new RegExp(rule.terms, "iu");
  const priceRows = rule.priceRows && new RegExp(rule.priceRows, "iu");
  const prices = rule.prices ? [...new Set(paragraphs.filter(text => {
    if (priceRows && !priceRows.test(text)) return false;
    const amounts = [...text.matchAll(money)];
    return (amounts.length > 0 && text.replace(money, "").match(/\p{L}{2,}/u)) || (amounts.length === 0 && free.test(text));
  }))].slice(0, 12) : [];
  const terms = termsPattern ? [...new Set(paragraphs.filter(text => !prices.includes(text) && termsPattern.test(text)))].slice(0, 6) : [];
  return { prices, terms };
}

async function verifiedAdmission(rule, fetchOfficial, stamp, today) {
  let values = { prices: [], terms: [] };
  if (rule.advertisedAt) {
    const $ = loadAdmissionPage(await fetchOfficial(rule.advertisedAt));
    if (!normal($("body").text())) throw new Error("Missing readable official admission page");
    const matches = $("a[href]").toArray().some(element => {
      try { return new URL($(element).attr("href"), rule.advertisedAt).href === rule.url; }
      catch { return false; }
    });
    if (!matches) return null;
  } else if (rule.format === "pdf") {
    const bytes = await fetchOfficial(rule.url, "bytes");
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("Expected the official admission PDF");
  } else {
    values = htmlAdmission(await fetchOfficial(rule.url), rule, today);
  }
  return { title: rule.title, url: rule.url, checkedAt: stamp,
    ...(rule.heading && values.prices.length && { scope: rule.heading }), ...values };
}

export async function refreshAdmission(facilities, rules, previousSections, fetchOfficial, trySource, stamp, today) {
  await Promise.all(facilities.flatMap(facility => facility.sections.map(async section => {
    const sources = rules[section.id];
    if (!sources?.length) {
      delete section.admission;
      return;
    }
    const checked = await Promise.all(sources.map(async rule => {
      const current = await trySource(`${facility.name} admission · ${rule.advertisedAt ?? rule.url}`, () => verifiedAdmission(rule, fetchOfficial, stamp, today));
      if (current !== undefined) return current;
      const previous = previousSections.get(section.id)?.admission?.find(source => source.url === rule.url);
      return previous && { ...previous, title: rule.title, prices: [], terms: [] };
    }));
    section.admission = checked.some(Boolean) ? checked.filter(Boolean) : undefined;
  })));
}
