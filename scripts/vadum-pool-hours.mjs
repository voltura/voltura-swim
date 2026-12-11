import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const vadumId = "dk-vadum-svoemmehal";
const home = "https://www.vadumsvoemmehal.dk/";
export const vadumUrl = home + "abningstider";
const holiday = home + "lukkedage";
const morning = home + "morgensvomning";
const club = home + "svommeundervisning";

const editions = new Map([
  [vadumUrl, ["Åbningstider", "68d99cf1796262482e4070675c2da280a0751b943db90aacffcc4454b44f7d19"]],
  [holiday, ["Lukkedage", "fd4f747f82d34435e8fb32d25764b3f3ec829905fc3506fa6670ccfc9d6530c3"]],
  [morning, ["Morgensvømning", "4c425d02b9fe060c2623694e8dbda1f073ac3d9b97f6212a4b2392c92dd0228a"]],
  [club, ["Aalborg Svømmeklub", "bd020ea805bc638ff525d3cc4c82647b13d1a72785f0281b19a1408a032006d1"]],
  [home, ["Forside", "5ee0bda5788a3019b8ff2274243b7941839940058ce1728ce341c5716eefe315"]],
]);
const from = "2026-12-11";
const lastOrdinary = "2026-12-23";
const to = "2027-01-01";
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const span = (start, end) => ({ start, end });
const dates = Array.from({ length: 22 }, (_, i) => new Date(Date.UTC(2026, 11, 11 + i)));
const swimLabel = "Offentlig svømning";
const entryLabel = "Sidste indgang (dag og aften)";
const laneLabel = "Baner afsat til svømmere (25 m)";
const tidy = text => text.replace(/\s+/gu, " ").trim();

function verifyPage(url, html) {
  const [title, digest] = editions.get(url);
  const $ = load(html);
  const head = $("head");
  if (head.length !== 1 || head.children("title").length !== 1 || tidy(head.children("title").text()) !== title ||
      head.find('base,link[rel~="canonical" i],meta[property="og:url" i],meta[http-equiv="refresh" i]').length ||
      $("main .item-page").length !== 1) throw Error("Vadum page identity changed: " + url);
  // Pin normalized visible body text and media, not Joomla's ephemeral markup.
  // This includes announcements in sidebars or outside the usual article.
  $("script,style,template").remove();
  $("br").replaceWith(" ");
  const media = $("body img,body source,body object,body iframe,body video,body embed").toArray().map(node =>
    [node.name, ...["src", "srcset", "data-src", "data-srcset", "data", "poster", "alt"].map(key => node.attribs[key] ?? "")]);
  if (createHash("sha256").update(JSON.stringify([tidy($("body").text()), media])).digest("hex") !== digest) {
    throw Error("Vadum timetable or notice changed: " + url);
  }
}

function verifyRecord(facility, section, source) {
  const pool = section?.pools?.[0];
  const ownProgramme = group => group.source.url === vadumUrl &&
    [swimLabel, entryLabel].includes(group.label);
  if (source.url !== vadumUrl || calendar.format(new Date(source.checkedAt)) < from ||
      calendar.format(new Date(source.checkedAt)) > to ||
      facility?.id !== vadumId || facility.name !== "Vadum Svømmehal" || facility.municipality !== "Aalborg" ||
      facility.municipalityCode !== "851" || facility.operator !== "" || facility.directory !== "https://svomning.dk/haller/" ||
      facility.hotel || facility.upcoming || facility.sections.length !== 1 || facility.sections[0] !== section ||
      section.id !== vadumId || section.name !== facility.name || section.website !== home ||
      section.address !== "Søndermarken 20, 9430 Vadum" || section.environment !== "indoor" ||
      section.location?.length !== 2 || section.location[0] !== 57.1188414 || section.location[1] !== 9.8524738 ||
      section.reservationOnly || section.memberSwimming || section.statusRequired || section.outdoorStatusRequired || section.closure ||
      section.pools?.length !== 1 || pool.name !== "25 m bassin" || pool.kind !== "lap" || pool.length !== 25 ||
      pool.swimLength !== undefined || pool.restricted || pool.lanes !== 6 || (pool.quantity !== undefined && pool.quantity !== 1) ||
      section.holidays.length || !section.hours.every(ownProgramme) ||
      (section.hours.length !== 0 && (section.hours.length !== 2 || new Set(section.hours.map(group => group.label)).size !== 2)) ||
      section.exceptions.some(rule => rule.from !== rule.to || rule.from <= lastOrdinary || rule.from > to ||
        !["swim", "entry"].includes(rule.kind) || rule.label || rule.unconfirmed || rule.intervals?.length !== 0) ||
      (section.sources?.hours?.checkedAt && (!section.hours.length ||
        Date.parse(section.sources.hours.checkedAt) > Date.parse(source.checkedAt))) ||
      section.schedules.some(schedule => (schedule.title === laneLabel || schedule.url === vadumUrl) &&
        (schedule.title !== laneLabel || schedule.url !== vadumUrl || Date.parse(schedule.checkedAt) > Date.parse(source.checkedAt)))) {
    throw Error("Vadum catalogue identity or freshness needs review");
  }
}

async function fetchExact(url, fetchImpl) {
  const result = await fetchSourceResponse(url, { signal: AbortSignal.timeout(10000), headers: { accept: "text/html" } },
    (destination, options) => {
      if (destination.href !== url) throw Error("Vadum source redirected");
      return fetchImpl(destination.href, options);
    });
  if (result.url !== url || result.status !== 200 || !/^text\/html\b/iu.test(result.headers.get("content-type") ?? "")) {
    await result.body?.cancel();
    throw Error("Vadum exact official source unavailable");
  }
  return readSourceResponse(result, "text");
}

async function fetchVadumEvidence({ html, source, facility, section, fetchImpl }) {
  verifyRecord(facility, section, source);
  verifyPage(vadumUrl, html);
  await Promise.all([holiday, morning, club, home].map(async url => verifyPage(url, await fetchExact(url, fetchImpl))));
  return true;
}

function parseVadumHours(html, source, id, verified) {
  if (id !== vadumId || verified !== true) throw Error("Vadum supporting pages not verified");
  verifyPage(vadumUrl, html);
  const early = { ...span(480, 580), restricted: true, note: "Morgensvømning: seneste indgang ikke oplyst" };
  const entry = [null, [span(840,1140)], [span(840,1200)], [span(840,1140)], null, [span(540,840)], null];
  const swim = [
    [early], [early, span(840,1180)], [span(840,1240)], [early, span(840,1180)], null, [span(540,880)], null,
  ];
  const notes = [
    "Morgensvømning mandag, tirsdag og torsdag kl. 08.00–09.40. Ud af omklædningen kl. 10.00. Seneste indgang om morgenen er ikke oplyst.",
    "Ved dag- og aftensvømning lukker billetsalg og døre en time før hallen. Op af vandet 20 minutter før hallen lukker.",
    "Banetallene viser offentlig tildeling, ikke hvor mange baner der er fri for andre svømmere. Klubbens vejledende tider kan ændres.",
  ];
  const days = dates.map(d => d.toISOString().slice(0, 10));
  const exceptions = days.filter(date => date > lastOrdinary)
    .flatMap(date => ["swim", "entry"].map(kind => ({ from: date, to: date, kind, intervals: [] })));
  const windows = dates.filter(d => d.toISOString().slice(0, 10) <= lastOrdinary).flatMap(d => {
    const date = d.toISOString().slice(0, 10), weekday = d.getUTCDay();
    const make = (start, end, publicLanes) => ({ date, start, end, publicLanes, activities: [] });
    if (weekday === 1) return [make(480, 555, 2)];
    // The operator's two pages disagree on the last clock time; use only
    // their common portion, without guessing the number beyond it.
    if (weekday === 2) return [make(540, 580, 2), make(990, 1155, 3)];
    if (weekday === 4) return [make(540, 580, 2), make(990, 1170, 3)];
    return [];
  });
  return {
    hours: [
      { label: swimLabel, kind: "swim", poolLength: 25, week: swim, validFrom: from, validTo: to, notes, source },
      { label: entryLabel, kind: "entry", week: entry, validFrom: from, validTo: to, notes: [], source },
    ],
    exceptions,
    hoursSupplement: { ...source, url: holiday },
    laneSchedule: { title: laneLabel, url: vadumUrl, from, to: lastOrdinary, length: 25, windows, checkedAt: source.checkedAt },
  };
}

export const vadumPool = { id: vadumId, url: vadumUrl, parse: parseVadumHours, extra: fetchVadumEvidence };
