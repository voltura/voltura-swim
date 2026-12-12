import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { matchesAlandSite } from "./aland-filter-pages.mjs";

const url = "https://www.havsvidden.com/en/information";
const supplementaryUrl = "https://www.havsvidden.com/sv/information";
const through = "2026-12-20";
const week = [[], [], [], [], [{ start: 900, end: 1200 }], [{ start: 540, end: 1200 }], [{ start: 540, end: 660 }]];

// Only renew the reviewed, reservation-only entry programme. The Swedish page
// bounds the weekend. Only English separates the three days and overnight gaps.
export function havsviddenRoute(facility, now) {
  const section = facility.sections[0];
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" }).format(now);
  const source = section.sources.hours;
  if (!matchesAlandSite(facility) || facility.id !== "ax-havsvidden-poolhus" ||
      !section.reservationOnly || section.closure || section.exceptions?.length || section.notices?.length ||
      day < "2026-12-07" || day > through || source?.url !== url || !(Date.parse(source.checkedAt) <= now.getTime()) ||
      !isDeepStrictEqual(section.hours, [{ label: "Poolhusets lågsäsongstider · förbokning", kind: "entry",
        week, validFrom: "2026-12-07", validTo: through, notes: [], source }])) return { filtersOnly: true };
  return { havsvidden: { through }, url, supplementaryUrl };
}

// Both complete visible editions must match, including visitor limits and winter closure.
// Navigation, hidden menu copies and script data are not operational evidence.
function confirm(html, page, digest) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i],base").length || $("link[rel=canonical]").length !== 1 ||
      $("link[rel=canonical]").attr("href") !== page || $("title").text().trim() !== "Information | Havsvidden")
    throw Error("Havsvidden page identity changed at " + page);
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i],svg").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  const text = selector => $(selector).text().replace(/\s+/gu, " ").trim();
  if ($("main").length !== 1 || text("body") !== text("main") ||
      createHash("sha256").update(text("main")).digest("hex") !== digest)
    throw Error("Havsvidden pool house edition changed at " + page);
}

export function confirmHavsviddenHours(english, swedish) {
  confirm(english, url, "a4e54929be0728a0d0f0054c536a0ada66eab8cf8a37a983188116ce7a9c951c");
  confirm(swedish, supplementaryUrl, "80aef333e3e897775870dd742aef7af90661e0f5d76dae4e9b419b2b6fbba73a");
}
