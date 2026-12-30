// Garður + Sandgerði — Íþróttamiðstöðvar Suðurnesjabæjar (ig.is, the
// operator's own site; this answers round 1's open ig.is question).
// Sources:
//   Garður:    https://www.ig.is/opnunartimi
//              (crawled 2026-12-08 22:46 UTC)
//   Sandgerði: https://www.ig.is/sandgerdi/opnunartimi
//              (crawled 2026-12-08 22:41 UTC)
// Both pages carry the same Jólin 2026 and Páskar 2026 blocks (the
// holiday tables alternate: on most red days one pool is open and the
// other closed).
//
// Garður winter (1 Sep–31 May): pool Mon–Fri 06:00–08:00 &
// 14:30–20:30 (gym/tanning 06:00–21:00), weekends 10:00–16:00.
// Garður summer (1 Jun–22 Aug): Mon–Fri 06:00–21:00, weekends
// 10:00–16:00. Extra: 23–31 Aug 06:00–08:00 & 14:30–21:00.
// Sandgerði winter (1 Sep–31 May): pool Mon–Fri 06:30–20:30, gym
// 06:30–21:00, weekends 10:00–16:00. Sandgerði summer (1 Jun–31 Aug):
// Mon–Fri 06:30–21:00, weekends 10:00–16:00.
// Jólin 2026: 23 Dec Garður 06:00–18:00, Sandgerði 06:30–18:00;
// 24 Dec both 09:00–11:00; 25 Dec closed; 26 Dec closed; 27–30 Dec
// normal hours; 31 Dec Garður 06:00–11:00, Sandgerði CLOSED; 1 Jan
// closed. Official 2026 (31 Dec Sandgerði closed) beats the 2025
// sundlaugar.is table (06:30–11). FAR Travel's "closes on New Year's
// Eve" summary is wrong for Garður.
// Facilities (Sandgerði, ig.is self-description): 25 m pool, slides
// "Hrollur" and "Buna", wading pool, hot tub with massage 38 °C, hot
// tub 40 °C, gym, steam bath, sauna; infrared cabin since spring 2026
// (1,500 kr incl. towel + pool entry). Sandgerði phone 425-3140,
// Garður phone 425 3145, Garðbraut 94, 250 Garður; manager
// einarkarl@sudurnesjabaer.is. Address conflict: FAR Travel says
// Skólastræti 2, Wikipedia says Skólastræti 7; ig.is gives only
// "Skólastræti". Opening conflict resolved: 06:30 (ig.is + FAR Travel)
// beats 07:00 (Ferdalag, nat.is 2022).
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch). The
// live pages carry each season's hours as ONE combined <p> (season
// prefix + weekday + weekend in a single line), not the separate lines
// captured from rendered text in round 2 — the parsers below match the
// raw HTML, and still assert the full combined lines verbatim, so any
// changed hour throws instead of publishing stale hours. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, dateIn, interval, normalized, pageLines,
  regularHours, splitIntervals,
} from "./iceland-pool-hours-shared.mjs";

export const sudurnesjabaerHoursUrls = {
  gardur: "https://www.ig.is/opnunartimi",
  sandgerdi: "https://www.ig.is/sandgerdi/opnunartimi",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const sudurnesjabaerPools = {
  gardur: { url: sudurnesjabaerHoursUrls.gardur },
  sandgerdi: { url: sudurnesjabaerHoursUrls.sandgerdi },
};

export const isSudurnesjabaerPool = slug => Object.hasOwn(sudurnesjabaerPools, slug);

// Captured lines, Garður page (2026-12-09, raw HTML). Winter and
// summer are each one combined <p>: season prefix + weekday + weekend.
const GARDUR_WINTER_LINE = "Vetraropnunartími er frá 1.sept - 31.maí: Garður Mánudaga- föstudaga 06:00-08:00 og 14:30-20:30 (Þrek og ljós frá 06:00 - 21:00) Laugardaga og sunnudaga 10:00 - 16:00";
const GARDUR_SUMMER_LINES = [
  "Sumaropnunartími er frá 1.júní – 22.ágúst Garður",
  "Mánudaga-föstudaga 06:00 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00",
  "( 06:00 - 08:00 og 14:30 -21:00 23.ágúst - 31 ágúst )",
];

// Captured lines, Sandgerði page (2026-12-09, raw HTML).
const SANDGERDI_WINTER_LINE = "Vetraropnunartími er frá 1.sept - 31.maí: Sundlaug, mánudaga - föstudaga 06:30-20:30. Þreksalur 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00";
const SANDGERDI_SUMMER_LINES = [
  "Sumaropnunartími er frá 1.júní – 31.ágúst: Mánudaga - föstudaga 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00",
];

// Jólin 2026 — identical normalised text on both pages.
const JOLIN_LINES = [
  "23.des Þorláksmessa Opið 06:00 - 18:00 Garði. Opið 06:30 - 18:00 í Sandgerði.",
  "24.des Aðfangadagur Opið 09:00 - 11:00 á báðum stöðum.",
  "25.des Jóladagur Lokað",
  "26.des Annar í jólum Lokað",
  "27.des - 30.des venjuleg opnun",
  "31.des Gamlársdagur Opið í Garði 06:00 - 11:00 . Lokað í Sandgerði",
  "1.jan Nýársdagur Lokað",
];

// Garður winter line: pool 06:00–08:00 & 14:30–20:30, gym/tanning
// 06:00–21:00 asserted as a cross-check (not emitted), weekends
// 10:00–16:00 — all in one combined <p>.
function parseGardurWinterWeekday(line) {
  const match = /^Vetraropnunartími er frá 1\.sept - 31\.maí: Garður Mánudaga- föstudaga (\d{1,2}:\d{2})-(\d{1,2}:\d{2}) og (\d{1,2}:\d{2})-(\d{1,2}:\d{2}) \(Þrek og ljós frá (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})\) Laugardaga og sunnudaga (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})$/u
    .exec(normalized(line));
  if (!match) throw new Error("Unexpected Garður winter line: " + line);
  const [, s1, e1, s2, e2, gs, ge, ws, we] = match;
  const gym = interval(`${gs}-${ge}`);
  if (gym.start !== 360 || gym.end !== 1260) {
    throw new Error("Unexpected Garður gym hours in: " + line);
  }
  return [
    { indexes: [0, 1, 2, 3, 4], slots: splitIntervals(`${s1}-${e1} og ${s2}-${e2}`) },
    { indexes: [5, 6], slots: [interval(`${ws}-${we}`)] },
  ];
}

// Sandgerði winter line: pool 06:30–20:30, gym 06:30–21:00 asserted
// as a cross-check (not emitted), weekends 10:00–16:00.
function parseSandgerdiWinterWeekday(line) {
  const match = /^Vetraropnunartími er frá 1\.sept - 31\.maí: Sundlaug, mánudaga - föstudaga (\d{1,2}:\d{2})-(\d{1,2}:\d{2})\. Þreksalur (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) Laugardaga og sunnudaga (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})$/u
    .exec(normalized(line));
  if (!match) throw new Error("Unexpected Sandgerði winter line: " + line);
  const [, s, e, gs, ge, ws, we] = match;
  const gym = interval(`${gs}-${ge}`);
  if (gym.start !== 390 || gym.end !== 1260) {
    throw new Error("Unexpected Sandgerði gym hours in: " + line);
  }
  return [
    { indexes: [0, 1, 2, 3, 4], slots: [interval(`${s}-${e}`)] },
    { indexes: [5, 6], slots: [interval(`${ws}-${we}`)] },
  ];
}

// Parse the asserted Jólin 2026 lines into per-pool decisions:
//   date -> slots array, [] (closed), or "regular" (27–30 Dec).
function parseJolin2026(lines) {
  assertCapturedLines(lines, ["Jólin 2026", ...JOLIN_LINES]);
  const both = (slots) => ({ gardur: slots, sandgerdi: slots });
  const decisions = {};
  let match = /^23\.des Þorláksmessa Opið (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) Garði\. Opið (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) í Sandgerði\.$/u
    .exec(normalized(JOLIN_LINES[0]));
  if (!match) throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[0]);
  decisions["2026-12-23"] = {
    gardur: [interval(`${match[1]}-${match[2]}`)],
    sandgerdi: [interval(`${match[3]}-${match[4]}`)],
  };
  match = /^24\.des Aðfangadagur Opið (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) á báðum stöðum\.$/u
    .exec(normalized(JOLIN_LINES[1]));
  if (!match) throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[1]);
  decisions["2026-12-24"] = both([interval(`${match[1]}-${match[2]}`)]);
  if (!/^25\.des Jóladagur Lokað$/u.test(normalized(JOLIN_LINES[2]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[2]);
  }
  decisions["2026-12-25"] = both([]);
  if (!/^26\.des Annar í jólum Lokað$/u.test(normalized(JOLIN_LINES[3]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[3]);
  }
  decisions["2026-12-26"] = both([]);
  if (!/^27\.des - 30\.des venjuleg opnun$/u.test(normalized(JOLIN_LINES[4]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[4]);
  }
  // 27–30 Dec: normal hours — no exception row is emitted for these dates.
  match = /^31\.des Gamlársdagur Opið í Garði (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})\s*\.\s*Lokað í Sandgerði$/u
    .exec(normalized(JOLIN_LINES[5]));
  if (!match) throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[5]);
  decisions["2026-12-31"] = {
    gardur: [interval(`${match[1]}-${match[2]}`)],
    sandgerdi: [],
  };
  if (!/^1\.jan Nýársdagur Lokað$/u.test(normalized(JOLIN_LINES[6]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[6]);
  }
  decisions["2027-01-01"] = both([]);
  return decisions;
}

const WINTER = {
  gardur: {
    parse: parseGardurWinterWeekday,
    winterLine: GARDUR_WINTER_LINE,
    summerLines: GARDUR_SUMMER_LINES,
  },
  sandgerdi: {
    parse: parseSandgerdiWinterWeekday,
    winterLine: SANDGERDI_WINTER_LINE,
    summerLines: SANDGERDI_SUMMER_LINES,
  },
};

function summerWeek(weekdays) {
  return buildWeek([
    { indexes: [0, 1, 2, 3, 4], slots: splitIntervals(weekdays) },
    { indexes: [5, 6], slots: [interval("10:00–16:00")] },
  ]);
}

// Both towns now print the 2027 calendar. Garður uses separate elements
// for Easter, Sandgerði combines the first six dates into one paragraph.
const observances = [
  ["03-25","Skírdagur 25. mars. Opið í Garði 10:00 -16:00. Lokað í Sandgerði","10-16",null],
  ["03-26","26. mars. Föstudagurinn langi Lokað",null,null],
  ["03-27","Laugardagur 27. mars. Lokað í Garði . Opið í Sandgerði 10:00 - 16:00",null,"10-16"],
  ["03-28","28. mars. Páskadagur Lokað",null,null],
  ["03-29","29. mars. Annar í páskum Opið í Garði 10:00 -16:00. Lokað í Sandgerði","10-16",null],
  ["04-22","22. apríl Sumardagurinn fyrsti Lokað í Garði . Opið í Sandgerði 10:00 - 16:00",null,"10-16"],
  ["05-01","1.Maí Lokað",null,null],
  ["05-06","6. maí Uppstigningardagur Opið í Garði 10:00 -16:00. Lokað í Sandgerði","10-16",null],
  ["05-16","16. maí Hvítasunnudagur Lokað",null,null],
  ["05-17","17. maí Annar í Hvítasunnu mánudagur Lokað í Garði. Opið í Sandgerði 10:00 - 16:00",null,"10-16"],
  ["06-17","17.júní Lokað",null,null],
  ["08-02","2. ágúst Frídagur Verslunnarmanna Opið í Garði 13:00 - 20:00. Lokað í Sandgerði","13-20",null],
];

function revisedSchedule(lines, source, slug) {
  const gardur = slug === "gardur";
  const updated = gardur ? GARDUR_WINTER_LINE.replace("14:30-20:30","14:30-21:00") :
    "Sandgerði 2027 Mánudaga- föstudaga 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00";
  const header = "Páskar 2027 Íþróttamiðstöðvar Suðurnesjabæjar";
  assertCapturedLines(lines, [updated, header, "Jólin 2027", ...(gardur ? GARDUR_SUMMER_LINES : [])]);
  const start = lines.indexOf(header), end = lines.indexOf("Jólin 2027");
  const calendar = lines.slice(start + 1, end)
    .map(line => line.replace("27. mars .", "27. mars.").replace("ágústFrídagur","ágúst Frídagur"));
  const body = calendar.filter((line,i) => line !== calendar[i-1]).join(" ");
  if (source.url !== sudurnesjabaerHoursUrls[slug] || dateIn(source) < "2026-12-30" ||
      start !== lines.lastIndexOf(header) || end !== lines.lastIndexOf("Jólin 2027") ||
      body !== observances.map(row => row[1]).join(" ") || lines.includes(WINTER[slug].winterLine) ||
      lines.includes("Jólin 2026")) throw Error("Conflicting Suðurnesjabær calendars");
  const winter = gardur ? buildWeek(parseGardurWinterWeekday(updated)) : summerWeek("06:30-21:00");
  const hours = [
    regularHours("Vetraropnun","swim",winter,"2027-01-01","2027-05-31",source),
    regularHours("Sumaropnun","swim",summerWeek(gardur ? "06:00-21:00" : "06:30-21:00"),
      "2027-06-01", gardur ? "2027-08-22" : "2027-08-31",source),
  ];
  if (gardur) hours.push(regularHours("Sumaropnun","swim",summerWeek("06:00-08:00 og 14:30-21:00"),
    "2027-08-23","2027-08-31",source));
  const exceptions = observances.map(row => {
    const date = "2027-" + row[0];
    const value = row[gardur ? 2 : 3];
    return {from:date,to:date,kind:"swim",intervals:value ? [interval(value)] : []};
  });
  return {hours,exceptions};
}

// Preserve the previous source and the actual 2026 exceptions, particularly
// 31 December when the 2027 open/closed decisions reverse between towns.
function keepPreviousDecember(section, source, parsed) {
  if (parsed.hours[0].validFrom !== "2027-01-01") return true;
  if (section.hours.some(g => g.kind !== "swim" || g.source?.url !== source.url ||
      !["Vetraropnun","Sumaropnun"].includes(g.label))) return false;
  const previous = section.hours.filter(g => g.validFrom === "2026-09-01" && g.validTo >= "2026-12-31");
  if (previous.length > 1 || !previous.length && dateIn(source) < "2027-01-01") return false;
  if (previous.length) parsed.hours.unshift({...previous[0], validTo:"2026-12-31"});
  const retained = section.exceptions.filter(e => e.to <= "2027-01-01");
  if (!retained.some(e => e.from === "2027-01-01" && e.kind === "swim" && e.intervals?.length === 0)) {
    parsed.exceptions.unshift({from:"2027-01-01",to:"2027-01-01",kind:"swim",unconfirmed:true});
  }
  parsed.exceptions.unshift(...retained);
  return true;
}

export function parseSudurnesjabaerPool(html, source, slug) {
  if (!isSudurnesjabaerPool(slug)) throw new Error("Unknown Suðurnesjabær pool: " + slug);
  const today = dateIn(source);
  if (today < "2026-09-01" || today > "2027-08-31") {
    throw new Error("Suðurnesjabær timetable needs review for the next season");
  }
  const config = WINTER[slug];
  const $ = load(html);
  const lines = pageLines($);
  if (lines.includes("Jólin 2027")) return revisedSchedule(lines, source, slug);
  assertCapturedLines(lines, [config.winterLine, ...config.summerLines]);
  const week = buildWeek(config.parse(config.winterLine));
  const isGardur = slug === "gardur";
  const hours = [
    regularHours("Vetraropnun", "swim", week, "2026-09-01", "2027-05-31", source),
    regularHours("Sumaropnun", "swim", summerWeek(isGardur ? "06:00–21:00" : "06:30–21:00"),
      "2027-06-01", isGardur ? "2027-08-22" : "2027-08-31", source),
  ];
  if (isGardur) {
    hours.push(regularHours("Sumaropnun", "swim", summerWeek("06:00–08:00 og 14:30–21:00"),
      "2027-08-23", "2027-08-31", source));
  }
  const decisions = today <= "2027-01-01" || lines.includes("Jólin 2026") ? parseJolin2026(lines) : {};
  const exceptions = Object.entries(decisions).map(([day, perPool]) => ({
    from: day, to: day, kind: "swim", intervals: perPool[slug],
  }));
  return { hours, exceptions };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function sudurnesjabaerVenuesForRefresh() {
  return Object.entries(sudurnesjabaerPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseSudurnesjabaerPool(html, source, id), owns: keepPreviousDecember,
  }));
}
