import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { matchesAlandSite } from "./aland-filter-pages.mjs";

const url = "https://www.havsvidden.com/en/information";
const supplementaryUrl = "https://www.havsvidden.com/sv/information";
const through = "2026-12-20";
const springThrough = "2027-06-03";
const autumnThrough = "2027-12-19";
const week = [[], [], [], [], [{ start: 900, end: 1200 }], [{ start: 540, end: 1200 }], [{ start: 540, end: 660 }]];
const week2027 = [[], [], [], [], [{ start: 900, end: 1260 }], [{ start: 540, end: 1260 }], [{ start: 540, end: 660 }]];
const label = "Poolhusets lågsäsongstider · förbokning";

function group(source, times, validFrom, validTo) {
  return { label, kind: "entry", week: structuredClone(times), validFrom, validTo, notes: [], source };
}

// These are arrival/booking windows, not proof of available swimming slots.
// Only the two announced low-season periods are included for external guests.
export function havsvidden2027Hours(source) {
  return [
    group(source, week2027, "2027-04-02", springThrough),
    group(source, week2027, "2027-08-27", autumnThrough),
  ];
}

export function havsviddenRoute(facility, now) {
  const section = facility.sections[0];
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Helsinki" }).format(now);
  const source = section.sources.hours;
  if (!matchesAlandSite(facility) || facility.id !== "ax-havsvidden-poolhus" ||
      !section.reservationOnly || section.closure || section.exceptions?.length || section.notices?.length ||
      source?.url !== url || !(Date.parse(source.checkedAt) <= now.getTime())) return { filtersOnly: true };
  const old = isDeepStrictEqual(section.hours, [group(source, week, "2026-12-07", through)]);
  if (old && day >= "2026-12-07" && day <= through) return { havsvidden: { through }, url, supplementaryUrl };
  if (day >= "2026-12-31" && day <= autumnThrough &&
      (old || isDeepStrictEqual(section.hours, havsvidden2027Hours(source))))
    return { havsvidden: { through: autumnThrough, edition: 2027 }, url, supplementaryUrl };
  return { filtersOnly: true };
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


// Scope verification to the two operational blocks: telephone hours and
// unrelated marketing copy can change without invalidating the pool programme.
function confirm2027(html, page, blocks) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i],base").length || $("link[rel=canonical]").length !== 1 ||
      $("link[rel=canonical]").attr("href") !== page || $("title").text().trim() !== "Information | Havsvidden")
    throw Error("Havsvidden page identity changed at " + page);
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i],svg").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  const normal = (text) => text.replace(/\s+/gu, " ").trim();
  if ($("main").length !== 1) throw Error("Havsvidden main content changed at " + page);
  for (const [heading, digest] of blocks) {
    const titles = $("main h2").filter((_, node) => normal($(node).text()) === heading);
    if (titles.length !== 1) throw Error("Havsvidden operating section changed at " + page);
    const text = titles.nextUntil("h2").toArray().map(node => normal($(node).text())).filter(Boolean);
    if (createHash("sha256").update(JSON.stringify(text)).digest("hex") !== digest)
      throw Error("Havsvidden pool house edition changed at " + page);
  }
}

export function confirmHavsvidden2027(english, swedish, source) {
  confirm2027(english, url, [
    ["Opening Hours", "c28614409708f59f4ec509ab00511a348967ed030ff13a64ae070e69acfb939f"],
    ["Pool House Opening Hours", "ccba979f6d9a670e05eae6ea13eacee9c79fce402c6a5f9652ab4b4f23e39c88"],
  ]);
  confirm2027(swedish, supplementaryUrl, [
    ["Öppettider", "5cd9fc661eb72407d8a386b4dcb060b8614d9af7abbbfd1bae60a98b7c7d4434"],
    ["Öppettider Poolhus", "80a1068c94749133c43395dde6d4501fad10a26a5246579f86035eea952893dc"],
  ]);
  return havsvidden2027Hours(source);
}
