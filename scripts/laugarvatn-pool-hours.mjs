import { createHash } from "node:crypto";
import { load } from "cheerio";
import { extractText } from "unpdf";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  normalized, parseWeekdayLine, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const laugarvatnPoolUrl = "https://www.blaskogabyggd.is/is/thjonusta/ithrottir-og-utivist/ithrottamidstodvar-og-sundlaugar-1";
const pdfPath = "/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf";
export const laugarvatnPdfUrl = new URL(pdfPath, laugarvatnPoolUrl).href;
const sha256 = "94c7045023ad41bbb69ae3f8d218b4196f0e4b8061233c5189c6d004cf4d8ace";

// One-page September 2026 winter notice. The two columns have overlapping
// values, so verify their own ordered rows, not their combined multiset.
// Source observed via unpdf with mergePages:true on 10 December 2026.
const poolColumn = [
  "Mán-Fim: 13 - 21", "Mon-Thu: 13-21", "Fös: 13-18", "Fri: 13-18",
  "Lau: 10-18", "Sat: 10-18", "Sun: 13-18",
];
const gymColumn = [
  "Mán-Fim: 10 - 22", "Mon-Thu: 10-22", "Fös: 10-18", "Fri: 10-18",
  "Lau: 10-18", "Sat: 10-18", "Sun: 13-18",
];
const winterWeek = [
  "Mánudaga - fimmtudaga 13:00 - 21:00", "Föstudaga 13:00 - 18:00",
  "Laugardaga 10:00 - 18:00", "Sunnudaga 13:00 - 18:00",
];

export function assertLaugarvatnPdfLink(html) {
  const $ = load(html);
  if (normalized($("#main h1").text()) !== "Íþróttamiðstöðvar og sundlaugar") {
    throw new Error("Unexpected Bláskógabyggð sports centre page");
  }
  const paragraphs = $("#main .entryContent > p").toArray();
  const begins = (text, prefix) => normalized(text).startsWith(prefix);
  const local = paragraphs.findIndex(p => begins($(p).text(), "Í íþróttamiðstöðinni á Laugarvatni "));
  const other = paragraphs.findIndex(p => begins($(p).text(), "Í íþróttamiðstöðinni í Reykholti "));
  if (local < 0 || other <= local) throw new Error("Missing Laugarvatn municipal pool block");
  const matches = paragraphs.slice(local + 1, other).flatMap(paragraph =>
    $(paragraph).find("a").filter((_, item) => {
      const link = $(item);
      return normalized(link.text()) === "Opnunartími - vetraropnun."
        && [pdfPath, laugarvatnPdfUrl].includes(link.attr("href"));
    }).toArray());
  if (matches.length !== 1) throw new Error("Laugarvatn pool timetable link changed; re-review");
}

export function parseLaugarvatnPool(pdfText, source, slug) {
  checkEdition(source);
  if (slug !== "laugarvatn" || source?.url !== laugarvatnPdfUrl) {
    throw new Error("Unknown Laugarvatn pool or source");
  }
  const lines = String(pdfText).split(/\r?\n/u).map(normalized).filter(Boolean);
  if (!["Íþróttahús og Sundlaug Bláskógabyggðar", "Laugarvatn", "Vetraropnunartími"].every(title => lines.includes(title))) {
    throw new Error("Unexpected Laugarvatn PDF title");
  }
  const swim = lines.indexOf("Sundlaug - Swimming pool");
  const gym = lines.indexOf("Rækt - Gym");
  if (swim < 0 || gym <= swim || JSON.stringify(lines.slice(swim + 1, gym)) !== JSON.stringify(poolColumn) ||
      JSON.stringify(lines.slice(gym + 1)) !== JSON.stringify(gymColumn)) {
    throw new Error("Unexpected Laugarvatn PDF pool or gym column");
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", buildWeek(winterWeek.map(parseWeekdayLine)), EDITION_START, EDITION_END, source)],
    // No 2026 holiday programme or last-admission cutoff is published here.
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

export async function collectLaugarvatnPool(source, slug, { fetchImpl = globalThis.fetch } = {}) {
  if (slug !== "laugarvatn" || source?.url !== laugarvatnPoolUrl) throw new Error("Unexpected Laugarvatn pool source");
  checkEdition(source);
  assertLaugarvatnPdfLink(await fetchNordicSource(laugarvatnPoolUrl, { fetchImpl }));
  const response = await fetchSourceResponse(laugarvatnPdfUrl, { signal: AbortSignal.timeout(12000) },
    (destination, options) => fetchImpl(destination.href, options));
  if (!response.ok || !/^application\/pdf\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Laugarvatn reviewed PDF unavailable");
  }
  const bytes = await readSourceResponse(response, "bytes");
  if (createHash("sha256").update(bytes).digest("hex") !== sha256) throw new Error("Laugarvatn reviewed PDF changed; re-review");
  const { text, totalPages } = await extractText(bytes, { mergePages: true });
  if (totalPages !== 1) throw new Error("Laugarvatn reviewed PDF must have one page");
  return parseLaugarvatnPool(text, { ...source, url: laugarvatnPdfUrl }, slug);
}

export function laugarvatnVenuesForRefresh() {
  return [{ slug: "laugarvatn", url: laugarvatnPoolUrl, parse: parseLaugarvatnPool, collect: collectLaugarvatnPool }];
}
