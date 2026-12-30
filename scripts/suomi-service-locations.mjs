import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";
import { suomiLocationReviews } from "./suomi-location-reviews.mjs";

// Suomi.fi gives every collapsed answer the same id in the initial response.
// Match the labelled control and its own panel in the same card.
export function suomiLocationArticle(html, url) {
  const $ = load(html);
  const control = $("main .fi-expander_title-button button[aria-expanded=false]:not([disabled])")
    .filter((_, node) => $(node).text().trim() === "Pukutila, pesutila ja sauna");
  const answer = control.closest(".fi-expander").children(".fi-expander_content[role=region][aria-hidden=true]");
  if (new URL(url).origin !== "https://www.suomi.fi" || $('link[rel="canonical"]').attr("href") !== url ||
      control.length !== 1 || answer.length !== 1 || !answer.attr("id") ||
      control.attr("aria-controls") !== answer.attr("id") || !answer.find(".listed-content-item-content li").length) {
    throw new Error("Missing or ambiguous municipal facilities panel");
  }
  answer.removeAttr("aria-hidden");
  return nordicPageFingerprint($.html(), url);
}

export const { refreshNordic: refreshSuomiLocations } =
  reviewedFilterArticles(suomiLocationReviews, suomiLocationArticle, "suomiLocations");
