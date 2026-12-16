import { createHash } from "node:crypto";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride } from "./swedish-timetable.mjs";

const canonical = "https://avesta.se/gora-och-uppleva/metropoolen/";
const image = "https://avesta.se/contentassets/f5991573d5ba42f89d30462aaab9691f/image.png";
const fingerprint = "d8f0b9154cc04909713edc5175c028e28e2a2ab405220042ae406922e6cd5826";
const first = "2026-12-21", last = "2027-01-17";
const hours = [[360, 1260], [600, 1260], [600, 1260], [600, 1260], [360, 1200], [600, 1020], [600, 1020]];
const dates = {
  "2026-12-23": [600, 1020], "2026-12-24": [360, 540], "2026-12-25": [],
  "2026-12-31": [], "2027-01-01": [], "2027-01-06": [600, 1020],
};

export function linkedMetropoolenPoster($, today) {
  if (!today.startsWith("2026-12") && !today.startsWith("2027-01") || today > last ||
      $("link[rel=canonical]").attr("href") !== canonical || normal($("h1").first().text()) !== "Metropoolen" ||
      !/Senast granskad\s+\d{1,2}\s+december\s+2026\b/iu.test(normal($("body").text()))) return false;
  const header = $('.faq[aria-label="Information"] .collapsible-header').filter((_, node) =>
    normal($(node).text()) === "Avvikande öppettider jul och nyår");
  const asset = header.next(".collapsible-body").find("img[src]");
  return header.length === 1 && asset.length === 1 && URL.parse(asset.attr("src"), canonical)?.href === image;
}

export async function verifyMetropoolenPoster(html, today, fetchOfficial, trySource) {
  if (!linkedMetropoolenPoster(load(html), today)) return undefined;
  return trySource(image, async () => {
    const bytes = await fetchOfficial(image, "bytes");
    return createHash("sha256").update(bytes).digest("hex") === fingerprint;
  });
}

export function metropoolenPosterExceptions(group, today) {
  const exceptions = [];
  for (let date = today < first ? first : today; date <= last; date = addDays(date, 1)) {
    const range = dates[date] ?? hours[weekday(date)];
    if (!range.length) addOverride(exceptions, {}, date, []);
    else {
      addOverride(exceptions, group, date, [{ start: range[0], end: range[1] }]);
      exceptions.push({ from: date, to: date, label: "Undervisningsbassängen", kind: "swim", unconfirmed: true });
    }
  }
  return exceptions;
}
