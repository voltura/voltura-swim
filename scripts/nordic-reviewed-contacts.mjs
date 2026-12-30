import { isNordicReviewDestination } from "./nordic-review-destination.mjs";
import { danishContactReviews } from "./danish-contact-reviews.mjs";
import { finnishContactReviews } from "./finnish-contact-reviews.mjs";
import { icelandContactReviews } from "./iceland-contact-reviews.mjs";
import { norwegianContactReviews } from "./norwegian-contact-reviews.mjs";

const reviews = { ...danishContactReviews, ...norwegianContactReviews, ...icelandContactReviews, ...finnishContactReviews };

// Contact reviews are dated observations. A catalogue refresh does not
// recheck the numbers or justify replacing a visitor's existing contact.
export function applyNordicContactReview(market, facility, section, entry, checkedAt) {
  const review = reviews[section.id];
  if (!isNordicReviewDestination(market, facility, section, entry, review, checkedAt) ||
      Date.parse(section.sources.contact?.checkedAt) > Date.parse(review.checkedAt)) return false;

  const fields = {};
  for (const key of ["phone", "email"]) {
    if (!review[key] || section.contact?.[key] || section.contact?.[key + "Source"]) continue;
    fields[key] = review[key];
    fields[key + "Source"] = review.url;
  }
  if (!Object.keys(fields).length) return false;
  section.contact = { source: review.url, ...section.contact, ...fields };
  section.sources.contact ??= { url: review.url, checkedAt: review.checkedAt };
  return true;
}
