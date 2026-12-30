import { load } from "cheerio";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";
import { swedishAmenityReviews } from "./swedish-amenity-reviews.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export function swedishAmenityArticle(html, url) {
  if (url !== "https://hotelfratelli.se/faq/") return nordicPageFingerprint(html, url);
  // This operator prints its own title twice. A different or competing
  // document identity is still an error, even when the age rules survive.
  const $ = load(html);
  const titles = $("head > title");
  if (titles.length !== 2 || titles.toArray().some(node => $(node).text() !== "FAQ - Hotel Fratelli") ||
      $('link[rel~="canonical" i]').attr("href") !== url) {
    throw new Error("Unverified Hotel Fratelli FAQ");
  }
  titles.last().remove();
  return nordicPageFingerprint($.html(), url);
}

export const { pages: swedishAmenityPages, refreshSweden: refreshSwedishAmenities } =
  reviewedFilterArticles(swedishAmenityReviews, swedishAmenityArticle, "swedishAmenities");
