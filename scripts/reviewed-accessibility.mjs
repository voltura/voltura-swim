import { load } from "cheerio";
import { extractText } from "unpdf";
import { applyAccessibilityGuide } from "./municipal-accessibility.mjs";
import { normal } from "./stockholm.mjs";
import { readTdAccessibilityPanels } from "./td-accessibility-source.mjs";
import { facilityPageText, visitorInfoLines } from "./visitor-amenities.mjs";

function evidenceMatches(lines, patterns) {
  return patterns.every(pattern => {
    const match = new RegExp(pattern, "iu");
    return lines.some(line => match.test(line));
  });
}

async function reviewedGuide({ url, heading, selector, pdfPage, inventory, evidence, summary, available = true }, fetchOfficial) {
  if (inventory) {
    const texts = await readTdAccessibilityPanels(url, await fetchOfficial(url), inventory.map(check => check.path));
    const confirmed = inventory.every((check, index) => evidenceMatches([normal(texts[index])], check.evidence));
    return { description: confirmed ? summary : "", available };
  }
  let lines;
  if (pdfPage) {
    const bytes = await fetchOfficial(url, "bytes");
    const { text } = await extractText(bytes.slice(), { mergePages: false });
    const page = normal(text[pdfPage - 1] ?? "");
    if (!page) throw new Error("Missing text on reviewed accessibility PDF page");
    lines = [page];
  } else {
    const $ = load(await fetchOfficial(url));
    $("script,style,template,noscript,[hidden]").remove();
    const title = normal($("title").first().text());
    if (/\b404\b|sidan (?:kunde inte|kan inte) hittas|page not found|just a moment|access denied/iu.test(title)) {
      throw new Error("Official accessibility page is unavailable");
    }
    lines = selector ? $(selector).toArray().map(node => normal($(node).text()))
      : heading ? facilityPageText($, heading) : visitorInfoLines($);
    if (!lines.some(Boolean)) throw new Error("Missing reviewed accessibility content");
  }
  const confirmed = evidenceMatches(lines, evidence);
  return { description: confirmed ? summary : "", available };
}

export async function refreshReviewedAccessibility(facilities, rules, previousSections, fetchOfficial, trySource, stamp) {
  await Promise.all(facilities.flatMap(facility => facility.sections.map(async section => {
    const rule = rules[section.id];
    if (!rule || rule.available === null && section.amenities.accessible?.available != null) return;
    const { url, summary } = rule;
    const guide = await trySource(facility.name + " accessibility · " + url, () => reviewedGuide(rule, fetchOfficial));
    const previous = previousSections.get(section.id);
    if (guide?.description
      || section.visit?.notes.includes("Tillgänglighet – " + summary)
      || (!guide && section.amenities.accessible?.available !== false
        && !section.visit?.notes.some(note => note.startsWith("Tillgänglighet – "))
        && previous?.visit?.notes.includes("Tillgänglighet – " + summary))) {
      applyAccessibilityGuide(section, previous, url, stamp, guide);
    }
  })));
}
