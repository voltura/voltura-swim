import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { checkEdition, EDITION_START, EDITION_END, interval, normalized, regularHours, unconfirmedExceptions } from "./iceland-pool-hours-shared.mjs";

const url = "https://www.hotelselfoss.is/is/spa";
const extraUrl = "https://www.hotelselfoss.is/general-terms";
const id = "is-riverside-spa-selfoss";
const label = "Hótel Selfoss spa";
const schedule = "Hótel Selfoss spa, heilsulind er opið: Mánudagar - föstudaga frá kl. 10:00 – 20:00 Laugardagar og sunnudagar frá 12:00-20:00";
const treatments = "Snyrti- og nuddstofa er opin: Mánudaga - föstudaga frá kl. 09:00 – 16:00 Laugardaga og sunnudaga: Lokað";
const booking = "Hotel Selfoss Spa: Open from 12:00 PM – 8:00 PM every day. Booking is required.";

function verified(html, terms) {
  const $ = load(assertVisibleIcelandHoursDocument(html));
  $("script,style,noscript,svg,template,nav,header,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => !isVisibleIcelandEvidence($, node)).remove();
  if (normalized($("title").text()) !== (terms ? "General Terms & Information" : "HEILSULIND") ||
      $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== (terms ? extraUrl : url)) return false;
  $("p,li,br,h1,div,span").each((_, node) => { $(node).before(" ").after(" "); });
  const body = normalized($("body").text());
  // Both desktop and mobile spa programmes must agree. Treatments have
  // separate hours and close at weekends while the baths are still open.
  const proof = terms ? booking : schedule + " " + treatments;
  if (body.split(proof).length !== (terms ? 2 : 3)) return false;
  const rest = body.replaceAll(proof, "");
  return !/closed|maintenance|christmas|holiday|new year|lokað|lokun|viðhald|jól|áramót|spa.{0,55}\d+:\d\d/iu.test(rest) &&
    (terms || !/\d+:\d\d/u.test(rest));
}

export const selfossSpa = {
  slug: "riverside-spa-selfoss", url, extraUrl,
  destination(facility, section) {
    return facility.id === id && facility.municipalityCode === "8200" && facility.sections.length === 1 &&
      section.id === id && section.website === url && section.environment === "indoor" && section.reservationOnly === true &&
      section.name === "Riverside Spa" && section.sources.hours.url === url;
  },
  owns(section) {
    return !section.hours.length || section.hours.length === 1 && section.hours[0].label === label &&
      section.hours[0].facilityOnly && section.hours[0].source?.url === url;
  },
  parse(html, source, slug, extra) {
    checkEdition(source);
    if (source.url !== url || slug !== "riverside-spa-selfoss" || !extra || !verified(html, false) || !verified(extra, true)) {
      throw Error("Selfoss spa weekend timetable or booking policy changed");
    }
    // The spa page starts weekdays at 10:00, the terms at noon. Publish
    // only the two days they agree on and never infer booking inventory.
    const week = [null, null, null, null, null, [interval("12-20")], [interval("12-20")]];
    const group = regularHours(label, "swim", week, EDITION_START, EDITION_END, source);
    group.facilityOnly = true;
    group.notes.push("Bóka þarf tíma. Ósamræmi er í birtum opnunartímum á virkum dögum.");
    return {hours: [group], exceptions: unconfirmedExceptions(), specialHours: {url: extraUrl, checkedAt: source.checkedAt}};
  },
};
