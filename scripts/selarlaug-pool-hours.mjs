import { createHash } from "node:crypto";
import { load } from "cheerio";
import { checkEdition, CHRISTMAS_DATES, EDITION_END, interval, normalized, pageTables,
  regularHours } from "./iceland-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const selarlaugHoursUrl = "https://www.vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/sundlaug/opnunartimar";
export const selarlaugRulesUrl = "https://www.vopnafjardarhreppur.is/media/sundlaugargestir-athugid.pdf";
const rulesHash = "fa1bb55aac7a40114103c9bf8b7d9754b3e16f165c65c90856f15efa8fbaaae9";

const summer = [
  ["Sumar", "1. júní — 31. ágúst"],
  ["Mánudaga — föstudaga", "10:00 — 22:00"],
  ["Laugardaga — sunnudaga", "10:00 — 18:00"],
];
const winter = [
  ["Vetur", "1. september — 31. maí"],
  ["Mánudaga — föstudaga", "14:00 — 19:00"],
  ["Laugardaga — sunnudaga", "12:00 — 18:00"],
];

export function parseSelarlaugHours(html, source) {
  const today = checkEdition(source);
  const tables = pageTables(load(html)).map(table => table.map(row => row.map(normalized)));
  if (JSON.stringify(tables) !== JSON.stringify([summer, winter])) {
    throw new Error("Selárlaug seasonal tables changed: " + selarlaugHoursUrl);
  }
  const week = table => Array.from({ length: 7 }, (_, day) => [interval(table[day < 5 ? 1 : 2][1])]);
  const winterWeek = week(winter);
  // The municipal rules give water-out at the advertised time and last entry 20 minutes earlier.
  // The indoor facilities close another 15 minutes later. Autumn and spring school swim is separate.
  const admissionWeek = winterWeek.map(([span]) => [{ start: span.start, end: span.end - 20 }]);
  return {
    hours: [
      { ...regularHours("Vetraropnun", "swim", winterWeek, today, "2027-05-31", source), facilityOnly: true },
      { ...regularHours("Sumaropnun", "swim", week(summer), "2027-06-01", "2027-08-31", source), facilityOnly: true },
      regularHours("Síðasti aðgangur 20 mínútum fyrir lokun", "entry", admissionWeek, today, EDITION_END, source),
    ],
    exceptions: CHRISTMAS_DATES.filter(date => date >= today).map(date => ({ from: date, to: date, unconfirmed: true })),
  };
}

export function selarlaugPoolForRefresh() {
  return {
    slug: "selarlaug", url: selarlaugHoursUrl,
    async collect(source, _slug, { fetchImpl }) {
      checkEdition(source);
      const [html, response] = await Promise.all([
        fetchNordicSource(selarlaugHoursUrl, { fetchImpl }),
        fetchSourceResponse(selarlaugRulesUrl, { signal: AbortSignal.timeout(12000) },
          (destination, options) => fetchImpl(destination.href, options)),
      ]);
      if (!response.ok || !/^application\/pdf\b/iu.test(response.headers.get("content-type") ?? "")) {
        await response.body?.cancel();
        throw new Error(`Selárlaug visitor rules returned ${response.status}: ${selarlaugRulesUrl}`);
      }
      const pdf = await readSourceResponse(response, "bytes");
      if (createHash("sha256").update(pdf).digest("hex") !== rulesHash) {
        throw new Error("Selárlaug visitor rules changed: " + selarlaugRulesUrl);
      }
      return parseSelarlaugHours(html, source);
    },
  };
}
