import { createHash } from "node:crypto";
import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id = "dk-forum-faaborg-svoemmehal";
const url = "https://forumfaaborg.dk/https-forumfaaborg-dk-wp-content-uploads-2025-01-aabningstider-i-svoemmehallen-fra-6-januar-2025-pdf/";
const directory = "https://forumfaaborg.dk/wp-content/uploads/2026/";
const documents = [
  ["Aktuelle åbningstider", "11/SVH_efteraar2026_rettet.pdf", "3c9be51ec7f2ddbfa723abcfd7910df090c4e1e5d797283c6235be69db1df612"],
  ["Juleferien 2026", "12/Juleferie27_opdateret.pdf", "273566fa52a97407d7d672139e8ca2bc3c6eedcc4064f5e8633411ff8c43a970"],
  ["2027", "12/2027.pdf", "b763c2eb96cfc4e752998880bbcb33d987140f56a96cdddd66392c7f40ab5197"],
];
const week = [
  [
    [[600,800],[1400,1530],[1900,2100]], [[600,1000],[1100,1300],[1400,1600]],
    [[1000,1300]], [[600,1000],[1400,1600],[1900,2100]], [[600,1000],[1100,1200]],
    [[600,900],[1200,1430]], [[1000,1430]],
  ],
  [
    [[600,800],[1200,1500],[1900,2100]], [[600,900],[1200,1300]],
    [[800,1000],[1400,1600]], [[600,900],[1900,2100]], [[600,800],[1100,1300]],
    [[600,900],[1200,1430]], [[1000,1430]],
  ],
];
const groups = [
  { label: "25 m bassin", poolName: "25 m bassin", poolLength: 25 },
  { label: "Varmtvandsbassin", poolName: "Varmtvandsbassin" },
];
const minute = clock => Math.floor(clock / 100) * 60 + clock % 100;
const intervals = slots => slots.map(([start, end]) =>
  ({ start: minute(start), end: minute(end) - (start < 1000 ? 15 : 30) }));
const normalize = text => text.replace(/\s+/gu, " ").trim();

async function checkPdf($, [title, file, expected], fetchImpl) {
  const address = directory + file;
  const links = $("main a[href]").filter((_, node) => normalize($(node).text()) === title);
  if (links.length !== 1 || new URL(links.attr("href"), url).href !== address) {
    throw new Error("Forum Faaborg timetable link changed: " + address);
  }
  const response = await fetchSourceResponse(address, { signal: AbortSignal.timeout(12_000) },
    (destination, options) => fetchImpl(destination.href, options));
  if (!response.ok || response.url && response.url !== address ||
      !/^application\/pdf\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error(`Forum Faaborg timetable response HTTP ${response.status}: ${address}`);
  }
  const bytes = await readSourceResponse(response, "bytes");
  if (createHash("sha256").update(bytes).digest("hex") !== expected) {
    throw new Error("Forum Faaborg timetable PDF changed: " + address);
  }
}

// This independent facility review must keep its own timestamp. A later
// timetable download cannot refresh temperature measurements.
const measurements = {
  url: "https://forumfaaborg.dk/om-svoemmehal/",
  checkedAt: "2026-12-30T04:28:01.204Z",
};
function faaborgDetails(facility, section, parsed) {
  const [lap] = section.pools;
  if (facility.id !== id || facility.municipalityCode !== "430" || section.id !== id ||
    section.website !== "https://forumfaaborg.dk/svoemmehal/" ||
    !(Date.parse(parsed.hours[0].source.checkedAt) >= Date.parse(measurements.checkedAt)) ||
    section.pools.length !== 1 || section.poolCount || lap.name !== "25 m bassin" || lap.length !== 25 ||
    lap.kind !== "lap" || lap.lanes !== 6 || lap.temperature !== undefined ||
    section.sources.poolMeasurements?.url !== "https://svomning.dk/haller/haller_info.php?id=156&tilf=111" ||
    !(Date.parse(section.sources.poolMeasurements.checkedAt) < Date.parse(measurements.checkedAt))) return;
  section.pools = [
    { ...lap, temperature: [27, 27], temperatureSource: measurements },
    { name: "Børnebassin", kind: "leisure", temperature: [30, 30], temperatureSource: measurements },
    { name: "Varmtvandsbassin", temperature: [32.5, 32.5], temperatureSource: measurements },
  ];
  section.sources.poolMeasurements = measurements;
}

export const faaborgPool = {
  id, url, applyDetails: faaborgDetails,
  async collect({ fetchImpl, source, facility, section }) {
    if (facility.name !== "Forum Faaborg Svømmehal" || section.id !== id || !section.website?.startsWith("https://forumfaaborg.dk/")) {
      throw new Error("Unexpected Forum Faaborg catalogue destination");
    }
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
    if (today < "2026-10-19" || today > "2027-02-14") throw new Error("Forum Faaborg timetable needs a new edition");
    const $ = load(await fetchNordicSource(url, { fetchImpl }));
    if (normalize($("main h1").text()) !== "Åbningstider Svømmehal" || !$("body").text().includes("forumfaaborg.dk")) {
      throw new Error("Unexpected Forum Faaborg timetable page: " + url);
    }
    const periods = [
      ["2026-10-19", "2026-12-20"], ["2026-12-21", "2027-01-03"], ["2027-01-04", "2027-02-14"],
    ].map(([from, to], index) => ({ from, to, index })).filter(period => period.to >= today);
    await Promise.all(periods.map(({ index }) => checkPdf($, documents[index], fetchImpl)));
    return faaborgProgramme(periods, source);
  },
};

export function faaborgProgramme(periods, source) {
  const hours = periods.flatMap(({ from, to, index }) => groups.map((group, basin) => ({
    ...group, kind: "swim", validFrom: from, validTo: to,
    source: { ...source, url: directory + documents[index][1] },
    notes: index === 1 ? [] : ["Ved morgen- og aftensvømning er der kun motionssvømning uden leg og kun observation uden livredder."],
    week: index === 1 ? Array.from({ length: 7 }, () => []) : week[basin].map(intervals),
  })));
  const christmasDays = {
    "2026-12-21": [[1000,1430]], "2026-12-22": [[600,900],[1000,1430]], "2026-12-27": [[1000,1430]],
    "2026-12-28": [[1000,1430]], "2026-12-29": [[600,900],[1000,1430]],
  };
  const christmas = periods.some(({ index }) => index === 1) ? Array.from({ length: 14 }, (_, offset) => {
    const date = addDays("2026-12-21", offset);
    return { from: date, to: date, kind: "swim", intervals: intervals(christmasDays[date] ?? []) };
  }) : [];
  return { hours, exceptions: [...christmas,
    // Only the 25 m pool is rented on Tuesday. The Saturday rental
    // starts at noon, leaving both early sessions intact.
    { from: "2027-01-12", to: "2027-01-12", kind: "swim", label: groups[0].label,
      intervals: intervals([[600,1000],[1400,1600]]) },
    { from: "2027-02-06", to: "2027-02-06", kind: "swim", intervals: intervals([[600,900]]) },
  ] };
}
