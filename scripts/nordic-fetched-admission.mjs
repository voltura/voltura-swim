import { nordicReviewedArticles } from "./nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { recordNordicTicket } from "./nordic-reviewed-tickets.mjs";

const halfDay = 12 * 60 * 60 * 1000;

// Reuse only raw HTML already obtained by a venue's ordinary public-page
// loader. The scheduled article collector remains responsible for every
// other URL, documents, and independently reviewed field. This operation
// never downloads, retries, or changes the review schedule.
export function fetchedAdmissionChanges(market, facility, url, html, checkedAt) {
  if (typeof html !== "string" || !html.trim()) return [];
  const pages = nordicReviewedArticles(market, facility, checkedAt, true)
    .filter(page => page.url === url && !page.readDocument && page.keys.includes("admission"));
  if (!pages.length) return [];
  let digest;
  const changed = [];
  for (const page of pages) {
    const section = facility.sections.find(item => item.id === page.sectionId);
    const previous = section.admission ?? [];
    // Do not opportunistically replace another source or conflicting offers.
    // The existing scheduled collector still handles explicit prior editions.
    if (previous.length > 1 || previous.length && (previous[0].url !== url ||
      !(Date.parse(checkedAt) - Date.parse(previous[0].checkedAt) >= halfDay))) continue;
    try {
      digest ??= reviewedArticleFingerprint(html, url).digest;
    } catch {
      return changed;
    }
    for (const rule of page.rules) {
      if (!rule.offer || digest !== rule.digest) continue;
      const next = structuredClone(section);
      if (recordNordicTicket(next, rule, { url, checkedAt }, true)) {
        changed.push(next);
        break;
      }
    }
  }
  return changed;
}
