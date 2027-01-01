import { load } from "cheerio";
import { reviewedFilterArticles } from "./reviewed-filter-articles.mjs";
import { swedishAmenityReviews, swedishPartialAccessNotes } from "./swedish-amenity-reviews.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export function swedishAmenityArticle(html, url) {
  const municipalTitles = {
    "https://www.dorotea.se/uppleva-och-gora/aktiviteter-anlaggningar-och-oppettider/grupptraningar/": ["Gruppträningar | Dorotea Kommun", "Gruppträningar"],
    "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/schema-uthyrningar-simhall-sporthall-gym/": ["Schema uthyrningar simhall, sporthall, gym. | Åsele Kommun", "Schema uthyrningar simhall, sporthall, gym."],
  };
  if (Object.hasOwn(municipalTitles, url)) {
    const $ = load(html);
    const titles = $("head > title");
    const canonical = $('head link[rel~="canonical" i]');
    if (titles.length !== 2 || !municipalTitles[url].every((title, i) => titles.eq(i).text() === title) ||
        canonical.length !== 1 || canonical.attr("href") !== url) {
      throw new Error("Unverified municipal duplicate-title programme page");
    }
    titles.last().remove();
    return nordicPageFingerprint($.html(), url);
  }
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

const amenities = reviewedFilterArticles(swedishAmenityReviews, swedishAmenityArticle, "swedishAmenities");
const partialAccess = reviewedFilterArticles(swedishPartialAccessNotes, swedishAmenityArticle, "swedishAmenities");
export const swedishAmenityPages = (...args) => [...amenities.pages(...args),...partialAccess.pages(...args)];
export async function refreshSwedishAmenities(...args) {
  const changed=await amenities.refreshSweden(...args);
  const noted=await partialAccess.refreshSweden(...args);
  return changed||noted;
}
