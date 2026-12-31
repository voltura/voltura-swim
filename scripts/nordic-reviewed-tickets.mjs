import { isDeepStrictEqual } from "node:util";
import { retirePriceNote } from "./nordic-ticket-notes.mjs";
import { isNordicReviewDestination } from "./nordic-review-destination.mjs";
import { danishTicketReviews } from "./danish-ticket-reviews.mjs";
import { norwegianTicketReviews } from "./norwegian-ticket-reviews.mjs";
import { icelandTicketReviews } from "./iceland-ticket-reviews.mjs";

import { alandTicketReviews } from "./aland-ticket-reviews.mjs";

export const nordicTicketReviews = Map.groupBy([...alandTicketReviews, ...danishTicketReviews, ...norwegianTicketReviews, ...icelandTicketReviews],
  review => review.sectionId);

function sameOffer(active, review) {
  return active && Date.parse(active.checkedAt) >= Date.parse(review.checkedAt) &&
    isDeepStrictEqual(active, { ...review.offer, url: review.url, checkedAt: active.checkedAt });
}

// A later seed merge can otherwise append the original price list again
// if the operator changed its URL, ticket title or conditions.
export function isSupersededNordicTicket(section, entry) {
  return (nordicTicketReviews.get(section.id) ?? []).some(review =>
    [review.previous, ...(review.previousAlternatives ?? [])].some(prior => prior && isDeepStrictEqual(entry, prior)) &&
    section.admission?.some(offer => sameOffer(offer, review)));
}

// Do not replace an independent tariff, add a second interpretation of a
// ticket, or recheck a price outside the years covered by the tariff table.
export function recordNordicTicket(section, review, source, rechecked = false) {
  if (!review.proofs?.length || !review.offer.prices?.length || section.id !== review.sectionId ||
      source.url !== review.url || !(Date.parse(source.checkedAt) >= Date.parse(review.checkedAt)) ||
      (review.from && (!rechecked || !(Date.parse(source.checkedAt) >= Date.parse(review.from)))) ||
      (review.until && !(Date.parse(source.checkedAt) < Date.parse(review.until)))) return false;
  const previous = section.admission ?? [];
  if (previous.length) {
    if (previous.length !== 1) return false;
    const [active] = previous;
    // A prior collector may have checked the same old ticket again.
    // Replacing a newer timestamp requires a fresh article match.
    const replacesReviewed = [review.previous, ...(review.previousAlternatives ?? [])].some(prior => prior && (rechecked
      ? isDeepStrictEqual(active, { ...prior, checkedAt: active.checkedAt }) &&
        Date.parse(active.checkedAt) <= Date.parse(source.checkedAt)
      : isDeepStrictEqual(active, prior) && Date.parse(active.checkedAt) < Date.parse(review.checkedAt)));
    if (!replacesReviewed && (!rechecked || !sameOffer(active, review) ||
        !(Date.parse(active.checkedAt) <= Date.parse(source.checkedAt)))) return false;
  }
  section.admission = [{ ...source, ...structuredClone(review.offer) }];
  if (rechecked) retirePriceNote(section, review, source.checkedAt);
  return true;
}

export function applyNordicTicketReview(market, facility, section, entry, checkedAt) {
  for (const review of nordicTicketReviews.get(section.id) ?? []) {
    if (!isNordicReviewDestination(market, facility, section, entry, review, checkedAt) ||
        (review.until && !(Date.parse(checkedAt) < Date.parse(review.until)))) continue;
    if (recordNordicTicket(section, review, { url: review.url, checkedAt: review.checkedAt })) return true;
  }
  return false;
}
