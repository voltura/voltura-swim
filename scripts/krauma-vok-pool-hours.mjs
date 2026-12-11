import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, EDITION_END, interval, pageLines, regularHours,
} from "./iceland-pool-hours-shared.mjs";

const kraumaUrl = "https://www.krauma.is/opnunart%C3%ADmar";
const vokUrl = "https://www.vokbaths.is/hours-prices";
const vokFaqUrl = "https://www.vokbaths.is/faq";
const festiveDates = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"];
const everyDay = value => Array.from({ length: 7 }, () => value && [interval(value)]);

export function parseKraumaHours(html, source) {
  const today = checkEdition(source);
  const lines = pageLines(load(html));
  const regularAt = lines.indexOf("Krauma náttúrulaugar");
  const holidayAt = lines.findIndex(line => line.endsWith("HÁTÍÐARDAGAR"));
  const holidayLines = [
    "Aðfangadagur", "Opið frá kl. 12:00 til 16:00",
    "Jóladagur", "Lokað", "Gamlársdagur", "Opið frá kl. 12:00 til 16:00", "Nýársdagur", "Lokað",
  ];
  if (regularAt < 0 || lines[regularAt + 1] !== "Mánudaga til sunnudaga kl. 12:00 - 20:00" ||
      holidayAt < 0 || !holidayLines.every((line, index) => line === lines[holidayAt + index + 1])) {
    throw new Error("Krauma bath hours or holiday section changed");
  }
  return {
    hours: [
      { ...regularHours("Opnunartími náttúrulauga", "swim", everyDay("12:00–20:00"), today, EDITION_END, source),
        facilityOnly: true },
      regularHours("Síðasti aðgangur óstaðfestur", "entry", everyDay(null), today, EDITION_END, source),
    ],
    exceptions: festiveDates.map((date, index) => ({
      from: date, to: date, kind: "swim", intervals: index % 2 === 0 ? [interval("12:00–16:00")] : [],
    })),
  };
}

export function parseVokHours(html, faq, source) {
  const today = checkEdition(source);
  const lines = pageLines(load(html));
  const heading = lines.indexOf("Vök Baths Hours");
  const bistro = lines.indexOf("Vök Bistro Hours");
  if (heading < 0 || bistro <= heading) throw new Error("Missing Vök Baths hours section");
  assertCapturedLines(lines.slice(heading, bistro), [
    "September 16th – June 14th :", "Every day from 12:00-22:00",
    "*Guests can stay in the pools until 15 minutes before the closing time of the baths.",
  ]);
  assertCapturedLines(pageLines(load(faq)), [
    "When is the last slot to enter? The last entrance is 45 minutes before closing. Guests must leave the pools 15 minutes before closing.",
  ]);
  return {
    hours: [
      { ...regularHours("Vetraropnun baðlauga", "swim", everyDay("12:00–21:45"), today, EDITION_END, source),
        facilityOnly: true },
      { ...regularHours("Aðgangur háður framboði", "entry", everyDay(null), today, EDITION_END, source),
        notes: ["Síðasti bókanlegi tími er 45 mínútum fyrir auglýsta lokun (21:15 á venjulegum vetrardegi)."] },
    ],
    exceptions: festiveDates.map(date => ({ from: date, to: date, unconfirmed: true })),
  };
}

export function kraumaAndVokForRefresh() {
  return [
    { slug: "krauma", url: kraumaUrl, parse: parseKraumaHours },
    { slug: "vok-baths", url: vokUrl, extraUrl: vokFaqUrl,
      parse: (html, source, _slug, faq) => parseVokHours(html, faq, source) },
  ];
}
