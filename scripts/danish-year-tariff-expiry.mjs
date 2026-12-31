import { isDeepStrictEqual } from "node:util";
import { nordicTicketReviews } from "./nordic-reviewed-tickets.mjs";
import { matchesNordicReviewPin, matchesReviewWebsite } from "./nordic-review-destination.mjs";

// Exact sole reviewed 2026 offers observed in the Dec 31 production
// catalogue. The existing tariffs' reviewed 'until' is local Danish
// midnight. An unverified successor cannot extend the range of the old
// price, even when its observation is still within the display TTL.
const expiry = "2026-12-31T23:00:00Z";
const sections = new Set([
  "dk-aarhus-svoemmestadion", "dk-albertslund-svoem-og-fitness", "dk-asnaes-svoemmehal",
  "dk-badeanstalten-spanien", "dk-birkeroed-svoemmehal", "dk-boerkop-svoemmehal", "dk-bov-svoemmehal",
  "dk-farum-svoemmehal", "dk-fladsaa-svoemmehal", "dk-frederikssund-svoemmehal", "dk-gellerupbadet",
  "dk-gigantium-svoemmehal", "dk-glostrup-svoemmehal", "dk-greve-svoemmehal", "dk-haraldslund-vand-og-kulturhus",
  "dk-herning-svoemmehal", "dk-ishoej-svoemmehal", "dk-koege-svoemmeland", "dk-lyseng-svoemmebad",
  "dk-maglegaardsbadet", "dk-naestved-svoemmehal", "dk-nykoebing-sjaelland-svoemmehal", "dk-roedekro-svoemmehal",
  "dk-roskildebadet", "dk-rundforbi-svoemmehal", "dk-skanderborg-svoemmehal", "dk-slangerup-svoemmehal",
  "dk-sportium-svoemmehal", "dk-svendborg-svoemmeland", "dk-svoemmehallen-paa-centrumpladsen",
  "dk-tinglev-svoemmehal", "dk-vallensbaek-vand-og-idraetsby", "dk-vestbad", "dk-vestbad-friluftsbad",
  "dk-vig-svoemmehal",
]);

export function retireExpiredDanishYearTickets(candidate, checkedAt) {
  const at = Date.parse(checkedAt);
  const end = Date.parse(expiry);
  if (candidate.market !== "dk" || !Number.isFinite(at) || at < end) return false;
  let changed = false;
  for (const facility of candidate.facilities) for (const section of facility.sections) {
    if (!sections.has(section.id) || section.admission?.length !== 1) continue;
    const [active] = section.admission;
    const observed = Date.parse(active.checkedAt);
    if (!Number.isFinite(observed) || observed >= end) continue;
    const rules = nordicTicketReviews.get(section.id) ?? [];
    const exact = rules.filter(rule => rule.sectionId === section.id &&
      facility.id === (rule.facilityId ?? section.id) &&
      rule.digest && rule.proofs?.length && rule.offer?.prices?.length &&
      matchesNordicReviewPin(facility, section, rule.destination) &&
      matchesReviewWebsite(section, rule.website ?? rule.url) &&
      observed >= Date.parse(rule.checkedAt) &&
      (!rule.from || observed >= Date.parse(rule.from)) &&
      (!rule.until || observed < Date.parse(rule.until)) &&
      isDeepStrictEqual(active, { ...rule.offer, url: rule.url, checkedAt: active.checkedAt }));
    // No ambiguous, independently valid or unreviewed admission is deleted.
    if (exact.length !== 1 || exact[0].until !== expiry) continue;
    // The full old offer remains in the reviewed rule and earlier immutable
    // releases. Keep the existing visit links and all other section evidence.
    section.admission = [];
    changed = true;
  }
  return changed;
}
