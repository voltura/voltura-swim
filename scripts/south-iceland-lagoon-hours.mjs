import { load } from "cheerio";
import { lagoonFaqLines } from "./iceland-lagoon-faq.mjs";
import { assertCapturedLines, checkEdition, EDITION_END, interval, normalized, pageLines, regularHours } from "./iceland-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export const laugarasHoursUrl = "https://www.laugaraslagoon.is/is/opnunartimar";
export const laugarasFaqUrl = "https://www.laugaraslagoon.is/is/algengar-spurningar";
export const secretHoursUrl = "https://secretlagoon.is/";
export const secretFaqUrl = "https://secretlagoon.is/contact-us/";
export const fontanaHoursUrl = "https://fontana.is/hours-and-prices";
export const hrunalaugHoursUrl = "https://hrunalaug.is/";

function lagoonHours(source, ordinary, dates) {
  const today = checkEdition(source);
  return {
    hours: [
      { ...regularHours("Opnunartími lóns", "swim", Array.from({ length: 7 }, () => [interval(ordinary)]),
        today, EDITION_END, source), facilityOnly: true },
      regularHours("Aðgangur háður framboði", "entry", Array(7).fill(null), today, EDITION_END, source),
    ],
    exceptions: dates.map(([date, value]) => ({ from: date, to: date, kind: "swim", intervals: [interval(value)] })),
  };
}

export function parseLaugarasLagoonHours(html, faq, source) {
  assertCapturedLines(pageLines(load(html)), [
    "Vetraropnun 3. nóvember – 30. apríl Alla daga 10:00 – 20:30 (Síðasti aðgangur 19:00)",
    "Jólaopnun Alla daga 10:00 – 20:30 (Síðasti aðgangur 19:00) 24. desember 10:00 – 14:00 (Síðasti aðgangur 12:00) 31. desember 10:00 – 16:00 (Síðasti aðgangur 14:00)",
  ]);
  assertCapturedLines(lagoonFaqLines(faq, "Laugarás Lagoon"), [
    "Eftir að lóninu lokar hafa gestir 30 mínútur til viðbótar til að fara í sturtu og klæða sig.",
  ]);
  return lagoonHours(source, "10:00–20:30", [["2026-12-24", "10:00–14:00"], ["2026-12-31", "10:00–16:00"]]);
}

export function parseSecretLagoonHours(html, faq, source) {
  const lines = pageLines(load(html));
  const previous = "*on 24rd and 31st of December open from 10:00 to 18:00";
  const updated = "*on 24rd of December open from 10:00 to 18:00";
  const corrected = "*on 24th of December open from 10:00 to 18:00";
  const correctedCurrent = lines.includes(corrected);
  if (correctedCurrent && (checkEdition(source) < "2027-01-02" || lines.includes(updated))) {
    throw Error("Conflicting Secret Lagoon January notice");
  }
  const current = lines.includes(updated) || correctedCurrent;
  if (current && (checkEdition(source) < "2026-12-30" ||
      lines.some(line => /31st of December|new year/iu.test(line)))) throw Error("Conflicting Secret Lagoon holiday notices");
  assertCapturedLines(lines, [
    "Winter season", "1st of October to 31st of May", "Open daily: 10:00 to 19:00",
    correctedCurrent ? corrected : current ? updated : previous,
  ]);
  const $ = load(faq);
  const text = normalized($("body").text());
  if (!/How long can guests swim in the pool after purchasing a ticket\?[^?]{1,600}Our regular closing time is a natural limit\./u.test(text)) {
    throw new Error("Missing Secret Lagoon statement about when bathing ends: " + secretFaqUrl);
  }
  const dates = [["2026-12-24", "10:00–18:00"]];
  if (!current) dates.push(["2026-12-31", "10:00–18:00"]);
  const result = lagoonHours(source, "10:00–19:00", dates);
  // A formerly explicit short day disappeared. Do not promise later bathing on that date.
  if (current) result.exceptions.push({from: "2026-12-31", to: "2026-12-31", kind: "swim", unconfirmed: true});
  return result;
}

export function parseFontanaLagoonHours(html, source) {
  assertCapturedLines(pageLines(load(html)), [
    "Fontana winter opening hours",
    "Mon to Sun: 11:00-21:00 Fontana is open all year round but the opening hours can change during holidays and special events. Special opening hours: Christmas Eve, 11:00–16:00 New Year's Eve, 11:00–18:00 We kindly request that guests exit the water 30 minutes before closure.",
  ]);
  return lagoonHours(source, "11:00–20:30", [["2026-12-24", "11:00–15:30"], ["2026-12-31", "11:00–17:30"]]);
}

export function parseHrunalaugHours(html, source) {
  const lines = pageLines(load(html));
  const current = lines.includes("New Year’s Eve and New Year’s Day opening");
  if (current && (checkEdition(source) < "2026-12-28" || lines.includes("Opening hours during Christmas"))) {
    throw Error("Conflicting Hrunalaug holiday notices");
  }
  assertCapturedLines(lines, [
    ...(current ? ["New Year’s Eve and New Year’s Day opening",
      "December 31st: Open from 10:00 to 16:00", "January 1st: Open from 11:00 to 20:00"] :
      ["Opening hours during Christmas", "December 24th & 31st: Open from 10:00 to 16:00",
        "December 27th: Open from 11:30 to 20:00"]),
    "All other days: Open from 10:00 to 20:00",
    "Winter season November 1st - March 14th",
    "10:00 - 20:00",
    "Access outside opening hours is not permitted",
  ]);
  return lagoonHours(source, "10:00–20:00", current ? [
    ["2026-12-31", "10:00–16:00"], ["2027-01-01", "11:00–20:00"],
  ] : [
    ["2026-12-24", "10:00–16:00"], ["2026-12-27", "11:30–20:00"], ["2026-12-31", "10:00–16:00"],
  ]);
}

export function southIcelandLagoonVenuesForRefresh() {
  const descriptors = [
    { slug: "laugaras-lagoon", url: laugarasHoursUrl, extraUrl: laugarasFaqUrl, parseHours: parseLaugarasLagoonHours },
    { slug: "secret-lagoon", url: secretHoursUrl, extraUrl: secretFaqUrl, parseHours: parseSecretLagoonHours },
  ];
  const splitSources = descriptors.map(({ slug, url, extraUrl, parseHours }) => ({
    slug, url,
    async collect(source, _slug, { fetchImpl }) {
      checkEdition(source);
      const [html, faq] = await Promise.all([url, extraUrl].map(pageUrl => fetchNordicSource(pageUrl, { fetchImpl })));
      return parseHours(html, faq, source);
    },
  }));
  return [...splitSources, {
    slug: "laugarvatn-fontana", url: fontanaHoursUrl,
    parse: (html, source) => parseFontanaLagoonHours(html, source),
  }, {
    slug: "hrunalaug", url: hrunalaugHoursUrl,
    parse: parseHrunalaugHours,
  }];
}
