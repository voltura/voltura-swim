import { parseSpaDayHours } from "./swedish-spa-season.mjs";
import { normal } from "./stockholm.mjs";

const guestSource = "https://badhotellet.com/valkommen-till-badhotellet/";

export function parseBadhotelletDaySpa($, venue, source, today, booking) {
  const product = booking?.("h1");
  const card = $(venue.spaDayHours.selector);
  if ($('link[rel="canonical"]').attr("href") !== source.url || card.length !== 1 ||
      normal(card.children("p").first().children("strong").text()) !== "Dagspa" ||
      product?.length !== 1 || normal(product.text()) !== "Dagspa på Badhotellet") {
    throw new Error("Missing unique Badhotellet public day-spa package");
  }
  // The standard package only advertises five weekdays. Absence of a package is not closure.
  return { ...parseSpaDayHours($, venue, source, today, booking), datedOnly: true };
}

export function forgetBadhotelletGuestHours(fallback, venue) {
  const section = fallback?.sections[0];
  if (!section || section.sources.hours.url !== guestSource) return fallback;
  return { ...fallback, sections: [{ ...section, hours: [], exceptions: [], holidays: [],
    sources: { ...section.sources, hours: { url: venue.hoursUrl, checkedAt: "" } },
  }] };
}
