import { parseSpaDayHours } from "./swedish-spa-season.mjs";
import { normal } from "./stockholm.mjs";

export function parseMaryhillDayPass($, venue, source, today, booking) {
  const product = booking?.("h1");
  if ($('link[rel="canonical"]').attr("href") !== source.url || $(venue.spaDayHours.selector).length !== 1 ||
      product?.length !== 1 || normal(product.text()) !== "Pool Club Day Pass") {
    throw new Error("Missing unique Maryhill public day pass");
  }
  return parseSpaDayHours($, venue, source, today, booking);
}

export function forgetMaryhillPropertyHours(fallback, venue) {
  const section = fallback?.sections[0];
  const [group] = section?.hours ?? [];
  if (!group || section.hours.length !== 1 || section.sources.hours.url !== venue.url ||
      group.source.url !== venue.url || group.kind !== "swim" || group.label !== "Pool Club" ||
      !group.week.every(day => day?.length === 1 && day[0].start === 480 && day[0].end === 1380 &&
        !day[0].restricted && !day[0].publicBookable) || section.exceptions.length || section.holidays.length) return fallback;
  return { ...fallback, sections: [{ ...section, hours: [],
    sources: { ...section.sources, hours: { url: venue.url, checkedAt: "" } },
  }] };
}
