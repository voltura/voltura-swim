import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  normalized, regularHours, splitIntervals } from "./iceland-pool-hours-shared.mjs";

export const fjallabyggdHoursUrl = "https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar";
const posters = {
  winter: ["/static/files/_blob/psh9rt292uof4k8aazwsj.png", "a31288c98757ae64e72b4f8122dfeab7fe3620a7246562609e8f020c6af1632f"],
  holiday: ["/static/files/_blob/ax8riwgztv3uhhwq15n8n.png", "9e14625635a14da916f5e0e65a0c14059e23a94aa9ddbb923b87725b3d6c9a92"],
};
export const fjallabyggdPosterUrls = Object.freeze(Object.fromEntries(Object.entries(posters)
  .map(([kind, [path]]) => [kind, new URL(path, fjallabyggdHoursUrl).href])));

const titles = {
  siglufjordur: "Sundhöllin á Siglufirði",
  olafsfjordur: "Sundlaugin í Ólafsfirði",
};

// Visually transcribed from the municipality's winter poster, in effect
// from 20 August 2026. The swim splits remove the red school-swim closures;
// the separate gym columns are not a source for public swim.
const winter = {
  siglufjordur: [
    "06:30-19:45", "06:30-08:30, 12:00-19:45", "06:30-12:30, 13:30-19:45",
    "06:30-08:30, 13:30-19:45", "06:30-19:45", "14:00-18:00", "10:00-14:00",
  ],
  olafsfjordur: [
    "06:30-08:10, 09:10-12:00, 13:00-19:45", "06:30-19:45", "06:30-09:30, 12:00-19:45",
    "06:30-19:45", "06:30-08:10, 13:10-19:45", "10:00-14:00", "14:00-18:00",
  ],
};

// The undated holiday graphic was posted 7 December 2026 (HTTP Last-Modified)
// and is linked on the current winter page. These are one year's exceptions.
const holiday = {
  "2026-12-24": [{ start: 540, end: 660 }],
  "2026-12-25": [],
  "2026-12-26": [{ start: 600, end: 840 }],
  "2026-12-31": [{ start: 540, end: 660 }],
  "2027-01-01": [],
};

const cutoff = "ATH! Sölu ofan í laugarnar lýkur 15 mínútum fyrir lokun.";
const toEntry = spans => spans.map((span, index) =>
  index === spans.length - 1 ? { ...span, end: span.end - 15 } : { ...span });

export async function fetchFjallabyggdPosters({ fetchImpl = globalThis.fetch } = {}) {
  const buffers = {};
  for (const [kind, url] of Object.entries(fjallabyggdPosterUrls)) {
    const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(12000) },
      (destination, options) => fetchImpl(destination.href, options));
    if (!response.ok || !/^image\/png\b/iu.test(response.headers.get("content-type") ?? "")) {
      await response.body?.cancel();
      throw new Error("Fjallabyggð reviewed " + kind + " poster unavailable");
    }
    buffers[kind] = await readSourceResponse(response, "bytes");
  }
  return buffers;
}

export function assertFjallabyggdPage(html, slug) {
  if (!Object.hasOwn(titles, slug)) throw new Error("Unknown Fjallabyggð pool");
  const $ = load(html);
  if (normalized($("#main h1").text()) !== "Íþróttamiðstöðvar Fjallabyggðar") {
    throw new Error("Unexpected Fjallabyggð facility page");
  }
  const main = $("#main .entryContent");
  for (const [path] of Object.values(posters)) {
    const url = new URL(path, fjallabyggdHoursUrl).href;
    if (main.find("img").filter((_, img) => [path, url].includes($(img).attr("src"))).length !== 1) {
      throw new Error("Fjallabyggð poster link changed; re-review");
    }
  }
  const headings = main.find("h3").filter((_, tag) => normalized($(tag).text()) === titles[slug]);
  if (headings.length !== 1 || headings.parent().children("p")
    .filter((_, p) => normalized($(p).text()) === cutoff).length !== 1) {
    throw new Error("Fjallabyggð swimming admission rule changed; re-review");
  }
}

export function buildFjallabyggdTimetable(source, slug) {
  checkEdition(source);
  if (!Object.hasOwn(winter, slug)) throw new Error("Unknown Fjallabyggð pool");
  const week = buildWeek(winter[slug].map((times, day) => ({ indexes: [day], slots: splitIntervals(times) })));
  const entryWeek = week.map(toEntry);
  const exceptions = CHRISTMAS_DATES.flatMap(date => ["swim", "entry"].map(kind => {
    const interval = holiday[date];
    return { from: date, to: date, kind, ...(interval === undefined ? { unconfirmed: true } :
      { intervals: kind === "entry" ? toEntry(interval) : interval.map(span => ({ ...span })) }) };
  }));
  return {
    hours: [
      regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source),
      regularHours("Síðasti aðgangur", "entry", entryWeek, EDITION_START, EDITION_END, source),
    ],
    exceptions,
  };
}

export function parseFjallabyggdPool(html, source, slug, bytes) {
  if (source?.url !== fjallabyggdHoursUrl) throw new Error("Unexpected Fjallabyggð source");
  assertFjallabyggdPage(html, slug);
  for (const [kind, [, hash]] of Object.entries(posters)) {
    if (!bytes?.[kind] || createHash("sha256").update(bytes[kind]).digest("hex") !== hash) {
      throw new Error("Fjallabyggð " + kind + " poster changed; re-review");
    }
  }
  return buildFjallabyggdTimetable(source, slug);
}

export function fjallabyggdVenuesForRefresh() {
  return Object.keys(winter).map(slug => ({
    slug, url: fjallabyggdHoursUrl, extra: fetchFjallabyggdPosters, parse: parseFjallabyggdPool,
  }));
}
