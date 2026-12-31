import { isDeepStrictEqual } from "node:util";
import { bergenHoursUrl } from "./nordic-public-hours.mjs";
import { nordicReviewedArticles } from "./nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { recordNordicVisitorFacts } from "./nordic-reviewed-visitor-facts.mjs";

const scoped = new Set(["no-ortun","no-stemmemyren-svommehall","no-slatthaughallen"]);

// Only a still-unmodified confirmed positive may gain this new scoped
// guidance from the already downloaded official Bergen hours article.
// No additional GET, broad known-amenity refresh or periodic restamp.
export function fetchedBergenAccess(facility, url, html, checkedAt) {
  if (!scoped.has(facility.id) || url !== bergenHoursUrl || facility.sections.length !== 1 ||
      typeof html !== "string" || !html.trim()) return;
  const section = facility.sections[0];
  const rule = nordicReviewedArticles("no", facility, checkedAt, true)
    .find(page => page.url === url && !page.readDocument)?.rules.find(rule =>
      rule.sectionId === section.id && rule.amenities?.accessible && rule.amenityGuidance?.accessible &&
      rule.previousAvailable?.accessible?.available === true && !rule.absent?.includes("accessible"));
  if (!rule || !isDeepStrictEqual(section.amenities.accessible, rule.previousAvailable.accessible)) return;
  if (reviewedArticleFingerprint(html, url).digest !== rule.digest) return;
  const draft = structuredClone(section);
  if (!recordNordicVisitorFacts(draft, rule, { url, checkedAt }, true)) return;
  return draft.amenities.accessible;
}
