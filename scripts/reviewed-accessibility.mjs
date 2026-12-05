import { load } from "cheerio";
import { extractText } from "unpdf";
import { applyAccessibilityGuide } from "./municipal-accessibility.mjs";
import { normal } from "./stockholm.mjs";
import { facilityPageText, visitorInfoLines } from "./visitor-amenities.mjs";

async function reviewedGuide({ url, heading, selector, pdfPage, evidence, summary, available = true }, fetchOfficial) {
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
  const confirmed = evidence.every(pattern => {
    const match = new RegExp(pattern, "iu");
    return lines.some(line => match.test(line));
  });
  return { description: confirmed ? summary : "", available };
}

export async function refreshReviewedAccessibility(facilities, rules, previousSections, fetchOfficial, trySource, stamp) {
  await Promise.all(facilities.flatMap(facility => facility.sections.map(async section => {
    const rule = rules[section.id];
    if (!rule) return;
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
