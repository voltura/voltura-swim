// The pool's public site and the October 1, 2026 council decision agree on
// the current winter week; the older budget attachments describe prior hours.
// https://www.hveragerdi.is/is/stjornkerfi/baejarstjorn/fundargerdir/baejarstjorn/848
import { load } from "cheerio";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  interval, normalized, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const laugaskardUrl = "https://laugaskard.is/";

export function parseLaugaskardPool(html, source, slug) {
  checkEdition(source);
  if (slug !== "laugaskard") throw new Error("Unknown Laugaskarð pool: " + slug);
  const $ = load(html);
  const labels = $("footer div").filter((_, node) =>
    normalized($(node).text()) === "Opnunartími:" && !$(node).children().length);
  if (labels.length !== 1) throw new Error("Missing unique Laugaskarð footer timetable");
  const block = labels.nextAll("div").filter((_, node) => Boolean(normalized($(node).text()))).first();
  block.find("br").replaceWith("\n");
  const lines = block.text().split(/\n/u).map(line => normalized(line.replaceAll("\u2060", ""))).filter(Boolean);
  const winterLines = lines.slice(lines.indexOf("15.sept. - 14.maí:") + 1);
  if (winterLines.length !== 2 || winterLines[0] !== "Mán-fös 6:30 - 20:30" ||
      winterLines[1] !== "Lau-sun kl 10:00 - 17:30" || !lines.includes("15.sept. - 14.maí:")) {
    throw new Error("Laugaskarð winter timetable differs from the reviewed edition");
  }
  const weekdays = interval(winterLines[0].replace(/^Mán-fös /u, ""));
  const weekend = interval(winterLines[1].replace(/^Lau-sun kl /u, ""));
  const week = Array.from({ length: 7 }, (_, index) => [{ ...(index < 5 ? weekdays : weekend) }]);
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

export function laugaskardVenuesForRefresh() {
  return [{ slug: "laugaskard", url: laugaskardUrl, parse: parseLaugaskardPool }];
}
