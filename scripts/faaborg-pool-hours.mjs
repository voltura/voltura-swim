import { createHash } from "node:crypto";
import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id = "dk-forum-faaborg-svoemmehal";
const url = "https://forumfaaborg.dk/https-forumfaaborg-dk-wp-content-uploads-2025-01-aabningstider-i-svoemmehallen-fra-6-januar-2025-pdf/";
const directory = "https://forumfaaborg.dk/wp-content/uploads/2026/11/";
const documents = [
  ["Aktuelle åbningstider", "SVH_efteraar2026_rettet.pdf", "3c9be51ec7f2ddbfa723abcfd7910df090c4e1e5d797283c6235be69db1df612"],
  ["Juleferien 2026", "nytaar.pdf", "1f9aea7545cbc7621d45822fde6f8d6f291b408f43977edb603c1f050cb0172a"],
  ["2027", "Aabningstider-i-svoemmehallen27-1.pdf", "9faa78c94cf7873495ebb6fdae36e14d551b17619ef37a990300a76f14b5483d"],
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

export const faaborgPool = {
  id, url,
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
    const hours = periods.flatMap(({ from, to, index }) => groups.map((group, basin) => ({
      ...group, kind: "swim", validFrom: from, validTo: to,
      source: { ...source, url: directory + documents[index][1] },
      notes: [], week: index === 1 ? Array.from({ length: 7 }, () => []) : week[basin].map(intervals),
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
      { from: "2027-01-19", to: "2027-01-19", kind: "swim", label: groups[0].label,
        intervals: intervals([[600,1000],[1400,1600]]) },
      { from: "2027-02-06", to: "2027-02-06", intervals: [] },
    ] };
  },
};
