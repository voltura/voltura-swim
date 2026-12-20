import { load } from "cheerio";
import { readAdmissionPdf } from "./admission-pdf.mjs";
import { normal } from "./stockholm.mjs";

const headings = "h1,h2,h3,h4,h5,h6";
const defaultRows = "tr,p,li";
const money = /\b\d[\d\s]*(?:[.,]\d{1,2})?\s*(?:kr\b|kronor\b|SEK\b|:-)/giu;
const free = /(?<![\p{L}\d])(?:gratis(?:bad)?|fri (?:bad)?entré|fritt inträde|kostnadsfri(?:tt)?|avgiftsfritt)(?![\p{L}\d])/iu;

function admissionCell($, cell) {
  const element = $(cell).clone();
  element.find("br").replaceWith(" ");
  element.find("p,div").before(" ").after(" ");
  return normal(element.text());
}

function amountColumnRow($, node, cells, priceColumn, labelColumn) {
  const table = $(node).closest("table");
  const heading = table.find("tr").toArray().find(row => $(row).children("th,td").toArray()
    .some(cell => admissionCell($, cell) === priceColumn));
  if (!heading || heading === node) return "";
  const headers = $(heading).children("th,td").toArray().map(cell => admissionCell($, cell));
  const index = headers.indexOf(priceColumn);
  const labelIndex = labelColumn ? headers.indexOf(labelColumn) : 0;
  if (index < 0 || labelIndex < 0 || labelIndex === index || headers.lastIndexOf(priceColumn) !== index || cells.length !== headers.length) return "";
  const label = cells[labelIndex];
  const charge = cells[index];
  if (!label || !charge || !/\p{L}|^\d{1,2}\s*[-–]\s*\d{1,2}$/u.test(label)) return "";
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
  const medley = rule.format === "medley";
  const main = $(rule.selector ?? (medley ? ".toggle-wrapper" : "main"));
  const scope = !main.length && !rule.selector && !medley ? $("body") : main;
  if (!scope.length || rule.match && !normal(scope.text()).toLocaleLowerCase("sv").includes(rule.match.toLocaleLowerCase("sv"))) {
    throw new Error("Missing verified admission content");
  }
  if (!(rule.prices || rule.terms)) return { prices: [], terms: [] };
  if (!rule.selector && !rule.heading && !rule.caption) throw new Error("Admission extraction needs a reviewed page section");
  if (rule.editionHeading) {
    const pattern = new RegExp(rule.editionHeading, "u");
    const editions = scope.find(headings).toArray().flatMap(node => normal($(node).text()).match(pattern)?.[1] ?? []);
    if (editions.length !== 1) throw new Error("Missing unique admission tariff edition");
    if (editions[0] !== today.slice(0, 4)) return { prices: [], terms: [] };
  }

  const rows = rule.rows ?? (medley ? ".price-item,p" : defaultRows);
  const priceColumns = rule.priceColumns ?? (rule.priceColumn ? [rule.priceColumn] : []);
  const rowSelectors = [headings, rows, "caption", rule.audienceHeading].filter(Boolean).join(",");
  const nodes = scope.filter(rows).add(scope.find(rowSelectors)).toArray();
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
  let candidates = nodes.slice(first, end);
  if (rule.caption) {
    const captions = candidates.filter(node => $(node).is("caption") && normal($(node).text()) === rule.caption);
    if (captions.length !== 1) throw new Error("Expected one verified admission table: " + rule.caption);
    candidates = $(captions[0]).closest("table").find(rows).toArray();
  }
  if (rule.validFrom && today < rule.validFrom || rule.validTo && today > rule.validTo) return { prices: [], terms: [] };
  const headingYear = (rule.caption ?? rule.heading)?.match(/\b20\d{2}\b/u)?.[0];
  if (headingYear && !rule.validFrom && !rule.validTo && headingYear !== today.slice(0, 4)) return { prices: [], terms: [] };

  const audienceLine = rule.audienceLine && new RegExp(rule.audienceLine, "iu");
  const readRows = (selected, includeAudience = false) => selected.filter(node => $(node).is(rows) && !$(node).parents(rows).length)
    .flatMap(node => {
      const element = $(node).clone();
      if (medley && element.is(".price-item")) {
        const label = normal(element.children(".price-label").text());
        const value = normal(element.children(".price-value").text());
        if (!label || !value) return "";
        const charge = /^\d+(?: \d{3})*(?:[.,]\d{1,2})?$/u.test(value) ? value + " kr" : value;
        return label + " – " + charge;
      }
      if (!element.is("tr") && rule.lineBreakRows) {
        element.find("br").replaceWith("\n");
        element.find("p,li").before("\n").after("\n");
        const lines = element.text().split("\n").map(normal);
        if (!includeAudience || !audienceLine) return lines;
        const audiences = lines.filter(line => audienceLine.test(line));
        if (audiences.length !== 1) return [];
        return lines.map(line => audiences[0] + " – " + line);
      }
      element.find("br").replaceWith(" ");
      if (!element.is("tr")) return normal(element.text());
      const cells = element.children("th,td").toArray().map(cell => admissionCell($, cell));
      if (priceColumns.length) return priceColumns.map(column => amountColumnRow($, node, cells, column, rule.labelColumn));
      return cells.filter(cell => cell.match(money)).length <= 1 ? [...new Set(cells.filter(Boolean))].join(" – ") : "";
    }).filter(text => text.length > 0 && text.length <= 280);
  const termsPattern = rule.terms && new RegExp(rule.terms, "iu");
  const priceRows = rule.priceRows && new RegExp(rule.priceRows, "iu");
  const entries = medley ? candidates.filter(node => $(node).is(".price-item")) : candidates;
  let audience = "";
  let audienceLevel = 0;
  const priceLines = rule.audienceHeading ? entries.flatMap(node => {
    if ($(node).is(rule.audienceHeading)) {
      audience = normal($(node).text());
      audienceLevel = $(node).is(headings) ? Number(node.tagName.slice(1)) : Infinity;
      return [];
    }
    if ($(node).is(headings) && Number(node.tagName.slice(1)) <= audienceLevel) audience = "";
    return readRows([node]).flatMap(text => {
      if (audienceLine?.test(text)) {
        audience = text;
        audienceLevel = Infinity;
        return [];
      }
      return audience ? [audience + " – " + text] : [];
    });
  }) : readRows(entries, true);
  const normalizedPrice = text => {
    const value = text.replace(/(\d\s+)konor\b/giu, "$1kronor");
    return rule.swedishBarePricePerPerson ? value.replace(/(\d+)\s*-(?=\s*\/person$)/iu, "$1:-") : value;
  };
  const prices = rule.prices ? [...new Set(priceLines.map(normalizedPrice).filter(text => {
    if (priceRows && !priceRows.test(text)) return false;
    const amounts = [...text.matchAll(money)];
    return (amounts.length > 0 && text.replace(money, "").match(/\p{L}{2,}/u)) || (amounts.length === 0 && free.test(text));
  }))].slice(0, 12) : [];
  const termNodes = medley && rule.heading ? $(nodes[first - 1]).siblings("p").toArray() : candidates;
  const terms = termsPattern ? [...new Set(readRows(termNodes).filter(text => !prices.includes(text) && termsPattern.test(text)))].slice(0, 6) : [];
  return { prices, terms };
}

async function verifiedAdmission(rule, fetchOfficial, stamp, today) {
  let values = { prices: [], terms: [] };
  const pdf = rule.format === "pdf";
  if (rule.advertisedAt) {
    const $ = loadAdmissionPage(await fetchOfficial(rule.advertisedAt));
    if (!normal($("body").text())) throw new Error("Missing readable official admission page");
    const matches = $("a[href]").toArray().some(element => {
      try {
        const href = new URL($(element).attr("href"), rule.advertisedAt).href;
        return pdf ? href.split("#")[0] === rule.url.split("#")[0] : href === rule.url;
      }
      catch { return false; }
    });
    if (!matches) return null;
  }
  const active = (!rule.validFrom || today >= rule.validFrom) && (!rule.validTo || today <= rule.validTo);
  if (pdf && (!rule.advertisedAt || rule.pdfTable && active)) {
    const bytes = await fetchOfficial(rule.url, "bytes");
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("Expected the official admission PDF");
    if (rule.pdfTable && active) {
      values.prices = await readAdmissionPdf(bytes, rule.pdfTable);
    }
  } else if (!rule.advertisedAt) {
    values = htmlAdmission(await fetchOfficial(rule.url), rule, today);
  }
  if (active && rule.requiredPriceRows && values.prices.length !== rule.requiredPriceRows) {
    throw Error("Missing complete verified admission prices");
  }
  const scope = rule.caption ?? rule.heading;
  return { title: rule.title, url: rule.url, checkedAt: stamp,
    ...(scope && values.prices.length && { scope }), ...values };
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
      const matching = previousSections.get(section.id)?.admission?.filter(source => source.url === rule.url) ?? [];
      const previous = matching.find(source => source.title === rule.title)
        ?? (matching.length === 1 && sources.filter(other => other.url === rule.url).length === 1 ? matching[0] : undefined);
      if (rule.retainLastGoodOnFailure && previous?.prices.length === rule.requiredPriceRows) return previous;
      return previous && { ...previous, title: rule.title, prices: [], terms: [] };
    }));
    section.admission = checked.some(Boolean) ? checked.filter(Boolean) : undefined;
  })));
}
