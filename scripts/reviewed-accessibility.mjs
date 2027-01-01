import { createHash } from "node:crypto";
import { load } from "cheerio";
import { extractText } from "unpdf";
import { applyAccessibilityGuide } from "./municipal-accessibility.mjs";
import { normal } from "./stockholm.mjs";
import { readTdAccessibilityPanels } from "./td-accessibility-source.mjs";
import { facilityPageText, visitorInfoLines } from "./visitor-amenities.mjs";

function evidenceMatches(lines, patterns) {
  return Boolean(patterns?.length) && patterns.every(pattern => {
    const match = new RegExp(pattern, "iu");
    return lines.some(line => match.test(line));
  });
}

async function reviewedGuide({ url, heading, selector, pdfPage, inventory, evidence, image, summary, available = true }, fetchOfficial, readInventory) {
  if (inventory) {
    const texts = await readInventory(url, await fetchOfficial(url), inventory.map(check => check.path));
    const confirmed = inventory.length > 0 && inventory.every((check, index) => evidenceMatches([normal(texts[index])], check.evidence));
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
    if (/\b404\b|sidan (?:kunde inte|kan inte) hittas|page not found|(?:just a|one) moment|access denied/iu.test(title)) {
      throw new Error("Official accessibility page is unavailable");
    }
    const visitorLines = visitorInfoLines($);
    lines = selector ? $(selector).toArray().map(node => normal($(node).text()))
      : heading ? facilityPageText($, heading) : visitorLines;
    if (!lines.some(Boolean) && !visitorLines.some(Boolean)) throw new Error("Missing official visitor information");
    if (image) {
      // Some municipal equipment guides illustrate the adaptation instead of
      // naming it in text. Accept only the reviewed photo on its own exact
      // visible equipment page, not a generic gallery or a changed image.
      if (!evidenceMatches(lines, evidence)) return { description: "", available };
      const node = $(image.selector);
      const src = node.attr("src");
      if (node.length !== 1 || node[0]?.tagName !== "img" || !src ||
          !URL.canParse(src, url) || new URL(src, url).href !== image.url ||
          new URL(image.url).origin !== new URL(url).origin) return { description: "", available };
      const bytes = await fetchOfficial(image.url, "bytes");
      if (!(bytes instanceof Uint8Array) || bytes.byteLength > 1_000_000 ||
          createHash("sha256").update(bytes).digest("hex") !== image.sha256) return { description: "", available };
    }
  }
  const confirmed = evidenceMatches(lines, evidence);
  return { description: confirmed ? summary : "", available };
}

export async function refreshReviewedAccessibility(facilities, rules, previousSections, fetchOfficial, trySource, stamp, readInventory = readTdAccessibilityPanels) {
  await Promise.all(facilities.flatMap(facility => facility.sections.map(async section => {
    const rule = rules[section.id];
    if (!rule) return;
    const currentAvailability = section.amenities.accessible?.available;
    const { url, summary, available = true } = rule;
    if (available === null && currentAvailability != null) return;
    const guide = await trySource(facility.name + " accessibility · " + url, () => reviewedGuide(rule, fetchOfficial, readInventory));
    const previous = previousSections.get(section.id);
    const matchesRule = entry => entry?.amenities.accessible?.source?.url === url
      && entry.amenities.accessible.available === available
      && entry.visit?.notes?.includes("Tillgänglighet – " + summary);
    const hasCurrentGuide = matchesRule(section);
    const fallback = matchesRule(previous) ? previous : hasCurrentGuide ? section : undefined;
    const retain = !guide && fallback && (currentAvailability == null || currentAvailability === available);
    if (guide?.description || hasCurrentGuide || retain) {
      applyAccessibilityGuide(section, fallback, url, stamp, guide);
    }
  })));
}
