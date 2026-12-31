import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

export const frederikshavnHoursUrl = "https://svommehal.frederikshavn.dk/aabningstider/";
export const frederikshavnChristmasPosterUrl = "https://svommehal.frederikshavn.dk/wp-content/uploads/2026/12/Julelukket-1-1.png";
const frederikshavnChristmasSha = "e147badb00f02b6c38ba281778caa874bc1963403ae575b5b04d0972c44126f8";
export const skagenHoursUrl = "https://skfc.dk/svoemmehal-aabningstider/";
export const skagenPosterUrl = "https://skfc.dk/wp-content/uploads/2026/05/Aabningstider2026_Alm_FB.jpg";
export const skagenChristmasPosterUrl = "https://skfc.dk/wp-content/uploads/2026/12/Aabningstider_jul2026_Facebook_rettet.jpg";
const skagenChristmasSha = "611d51a9135bea34923224ee3ab7b0c9a938f1edb1a6ff941abf77ff75b33943";
export const helsingoerStatusUrl = "https://helsingor.halbooking.dk/newlook/default.asp?f=skiftprefix&pid=02";
const skagenRulesUrl = "https://skfc.dk/info-svoemmehal/";
const posterSha = "47133da46259a0a183e94edc9f7fd95578108ac4e2978bb4d1fef5fc658a9a32";
const dayNames = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const seasonTitles = ["Vinter | 1. september – 31. maj", "Sommer | 1. juni – 31. august"];
const norm = text => text.replace(/\s+/gu, " ").trim();
const dayInDenmark = stamp => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(stamp));
const hours = (kind, label, week, validFrom, validTo, source) =>
  ({ kind, label, week, validFrom, validTo, source, notes: [] });
const pair = ([start, end]) => ({ start, end });
const entryWeek = (week, offset) => week.map(day => day
  .filter(span => span.end - offset > span.start).map(span => ({ start: span.start, end: span.end - offset })));
function christmasUnknown(year) {
  return [`${year}-12-24`, `${year}-12-25`, `${year}-12-26`, `${year}-12-31`, `${year+1}-01-01`]
    .flatMap(day => ["swim", "entry"].map(kind => ({ from: day, to: day, kind, unconfirmed: true })));
}

export function parseFrederikshavnPool(html, source) {
  const $ = load(html);
  if (norm($("main h1").text()) !== "Åbningstider i Frederikshavn Svømmehal" ||
      !/Billetsalget lukker 1 time før lukketid/u.test(norm($("main p").map((_, p) => $(p).text()).get().join(" ")))) {
    throw new Error("Frederikshavn page or last admission rule changed");
  }
  const today = dayInDenmark(source.checkedAt);
  const year = Number(today.slice(0,4)), month = Number(today.slice(5,7));
  const winterYear = month < 6 ? year - 1 : year;
  const dates = [[`${winterYear}-09-01`, `${winterYear+1}-05-31`], [`${year}-06-01`, `${year}-08-31`]];
  const schedules = seasonTitles.flatMap((title, season) => {
    const marker = $("main p").filter((_, p) => norm($(p).text()) === title);
    if (marker.length !== 1) throw new Error("Frederikshavn seasonal timetable missing or ambiguous");
    const rows = marker.closest(".elementor-widget").parent().find("p").map((_, p) => norm($(p).text())).get();
    if (rows.length !== 15 || rows[0] !== title) throw new Error("Frederikshavn timetable changed");
    const week = dayNames.map((day, i) => {
      const match = rows[i * 2 + 2].match(/^(\d{2})\.(\d{2}) [–-] (\d{2})\.(\d{2})$/u);
      if (rows[i * 2 + 1] !== day || !match) throw new Error("Incomplete Frederikshavn public week");
      const [h1,m1,h2,m2] = match.slice(1).map(Number);
      const start = h1*60+m1, end = h2*60+m2;
      if (m1 > 59 || m2 > 59 || end > 1440 || end-start <= 60) throw new Error("Invalid Frederikshavn public interval");
      return [{start,end}];
    });
    // The operator guarantees these two basins even when club bookings block the other pools.
    const guaranteed = ["Morskabsbassin", "Børnebassin"].map(poolName => ({
      ...hours("swim", poolName, week, ...dates[season], source), poolName, poolKind: "leisure",
      notes: ["Se bassinreservationer for adgang til 25 m-bassinet og øvebassinet."],
    }));
    return [...guaranteed,
      hours("entry", "Sidste indgang", entryWeek(week,60), ...dates[season], source)];
  });
  return { hours: schedules, exceptions: christmasUnknown(winterYear) };
}

const frederikshavnChristmasInEffect = checkedAt => {
  const local = dayInDenmark(checkedAt);
  return local >= "2026-12-01" && local <= "2027-01-01";
};

// The official opening-hours page includes this poster in its holiday popup.
// The reviewed dates are scoped to this edition, not a generic yearly rule.
export function frederikshavnChristmasExceptions() {
  const dates = Array.from({ length: 14 }, (_, day) => new Date(Date.UTC(2026, 11, 19 + day)).toISOString().slice(0, 10));
  return dates.flatMap(from => {
    const open = from >= "2026-12-27" && from <= "2026-12-30";
    return ["swim", "entry"].map(kind => ({
      from, to: from, kind, ...(open ? { floor: 540, cap: kind === "swim" ? 1020 : 960 } : { intervals: [] }),
    }));
  });
}
function assertFrederikshavnChristmasLink(html) {
  const $ = load(html);
  const links = $(".hustle-popup .hustle-image > img").filter((_, node) =>
    [$(node).attr("src"), $(node).attr("data-lazy-src")].includes(frederikshavnChristmasPosterUrl));
  if (links.length !== 1) throw new Error("Frederikshavn holiday poster link changed; re-review");
}

export async function fetchFrederikshavnChristmas({ source, html, fetchImpl = globalThis.fetch }) {
  if (!frederikshavnChristmasInEffect(source.checkedAt)) return undefined;
  assertFrederikshavnChristmasLink(html);
  const response = await fetchSourceResponse(frederikshavnChristmasPosterUrl, { signal: AbortSignal.timeout(12000) },
    (destination, options) => fetchImpl(destination.href, options));
  if (!response.ok || !/^image\/png\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Frederikshavn reviewed holiday poster unavailable");
  }
  return readSourceResponse(response, "bytes");
}

export function parseFrederikshavnPublishedHours(html, source, id, christmasPoster) {
  if (id !== "dk-frederikshavn-svoemmehal" || source.url !== frederikshavnHoursUrl) {
    throw new Error("Unexpected Frederikshavn venue or source");
  }
  const regular = parseFrederikshavnPool(html, source);
  if (!frederikshavnChristmasInEffect(source.checkedAt)) return regular;
  assertFrederikshavnChristmasLink(html);
  if (!christmasPoster || createHash("sha256").update(christmasPoster).digest("hex") !== frederikshavnChristmasSha) {
    throw new Error("Frederikshavn holiday poster changed; re-review");
  }
  // The same official page gives a one-hour ticket-sale cutoff without
  // a holiday exception. Do not extend these slots to reserved lap lanes or sauna.
  const exceptions = frederikshavnChristmasExceptions();
  for (const date of exceptions.filter(e => e.floor !== undefined)) {
    const weekday = (new Date(date.from).getUTCDay() + 6) % 7;
    const winter = regular.hours.filter(group => group.kind === date.kind && group.validFrom <= date.from && date.from <= group.validTo);
    if (!winter.length || winter.some(group => !group.week[weekday].some(span => span.start <= date.floor && span.end >= date.cap))) {
      throw new Error("Frederikshavn regular timetable no longer supports reviewed holiday scope");
    }
  }
  // Narrow the in-season schedule; exact positive exceptions would also
  // activate out-of-season summer rows and duplicate the admission window.
  return { ...regular, exceptions,
    hoursSupplement: { ...source, url: frederikshavnChristmasPosterUrl } };
}

function skagenPosterLink(html) {
  const $ = load(html);
  const links = [skagenPosterUrl, skagenChristmasPosterUrl].flatMap(url => $(".fusion-imageframe img").toArray().filter(img => {
    const candidates = ($(img).attr("srcset") ?? "").split(",").map(candidate => candidate.trim().split(/\s+/u)[0]);
    return $(img).attr("src") === url || candidates.includes(url);
  }).map(() => url));
  if (links.length !== 1) throw new Error("Skagen timetable poster changed or is missing; re-review");
  return links[0];
}
export async function fetchSkagenPoster({ fetchImpl = globalThis.fetch, html } = {}) {
  const url = skagenPosterLink(html);
  const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(12000) },
    (destination, options) => fetchImpl(destination.href, options));
  if (!response.ok || !/^image\/jpeg\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Skagen reviewed timetable poster unavailable");
  }
  const poster = await readSourceResponse(response, "bytes");
  const rules = await fetchNordicSource(skagenRulesUrl, { fetchImpl, retries: 0 });
  return { poster, rules };
}

export function buildReviewedSkagenWeek(source) {
  const today = dayInDenmark(source.checkedAt);
  if (today < "2026-10-19" || today > "2026-12-31") throw new Error("No reviewed Skagen timetable edition for today");
  // Monday through Sunday, as shown on Aabningstider2026_Alm_FB.jpg.
  const week = [
    [[1140,1260]], [[360,480]], [[600,720]], [[360,480],[1140,1260]],
    [[840,1020]], [[600,780]], [[600,780]],
  ]
    .map(day => day.map(pair));
  const posterSource = { ...source, url: skagenPosterUrl };
  const entry = hours("entry","Sidste indgang",entryWeek(week,45),"2026-10-19","2026-12-31",{ ...source, url: skagenRulesUrl });
  entry.notes = ["Ticket sales end 45 minutes before the posted closing time. The pool and sauna must be vacated 15 minutes before closing."];
  return { hours: [hours("swim","Offentlig svømning",entryWeek(week,15),"2026-10-19","2026-12-31",posterSource), entry],
    exceptions: christmasUnknown(2026) };
}

// Operator's holiday poster supersedes the ordinary poster, and does not
// prove any recurring week after 3 January. Its labelled dates are exact.
export function buildReviewedSkagenChristmas(source) {
  const today = dayInDenmark(source.checkedAt);
  if (today < "2026-12-20" || today > "2027-01-03") throw new Error("No reviewed Skagen holiday timetable for today");
  const from = "2026-12-20", to = "2027-01-03";
  const posterSource = { ...source, url: skagenChristmasPosterUrl };
  const entry = hours("entry", "Sidste indgang", Array(7).fill(null), from, to, { ...source, url: skagenRulesUrl });
  entry.notes = ["Ticket sales end 45 minutes before the posted closing time. The pool and sauna must be vacated 15 minutes before closing."];
  const swim = hours("swim", "Offentlig svømning", Array(7).fill(null), from, to, posterSource);
  const closed = new Set(["2026-12-20", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
  const dates = Array.from({ length: 15 }, (_, i) => new Date(Date.UTC(2026, 11, 20 + i)).toISOString().slice(0, 10));
  const exceptions = dates.flatMap(from => {
    const spans = closed.has(from) ? [] : from === "2026-12-21" ? [[600,780],[1140,1260]] : [[600,780]];
    return [["swim",15],["entry",45]].map(([kind,offset]) => ({
      from, to: from, kind, intervals: spans.map(([start,end]) => ({ start, end: end-offset })),
    }));
  });
  return { hours: [swim, entry], exceptions, hoursSupplement: posterSource };
}

export function parseSkagenPool(html, source, id, { poster, rules } = {}) {
  if (id !== "dk-skagen-kultur-og-fritidscenter" || source.url !== skagenHoursUrl) throw new Error("Unexpected Skagen venue or source");
  // Use only the exact full-size poster linked by the operator.
  const url = skagenPosterLink(html);
  const expected = url === skagenChristmasPosterUrl ? skagenChristmasSha : posterSha;
  if (!poster || createHash("sha256").update(poster).digest("hex") !== expected) {
    throw new Error("Skagen timetable poster changed or is missing; re-review");
  }
  const ruleText = norm(load(rules ?? "")("body").text());
  if (!ruleText.includes("Billetsalget stopper 45 min. før lukketid") ||
      !ruleText.includes("Svømmehal og sauna skal forlades 15 min. før lukketid")) {
    throw new Error("Skagen swim or admission cutoff rule changed; re-review");
  }
  return url === skagenChristmasPosterUrl ? buildReviewedSkagenChristmas(source) : buildReviewedSkagenWeek(source);
}

export function parseHelsingoerStatus(html, source) {
  const $ = load(html);
  // The legacy booking page may replace a non-UTF-8 letter with U+FFFD.
  // Allow it only at the two expected letter positions in the exact identity.
  const identities = $("h1").map((_, h) => norm($(h).text())).get();
  if (!identities.length || !identities.every(name => /^Helsing[ø�]r Sv[ø�]mmearena$/u.test(name))) {
    throw new Error("Wrong Helsingør venue page");
  }
  const statusHeading = $("h2,h3,h4").filter((_, h) => norm($(h).text()) === "DRIFTSINFORMATION");
  let scope = statusHeading.first().parent();
  if (!norm(scope.text()).includes("ventilationen")) scope = scope.parent();
  if (statusHeading.length !== 1 ||
      !/Sv[ø�]mmearenaen har desv[æ�]rre lukket p[å�] grund af udfordringer med ventilationen\./u.test(norm(scope.text()))) {
    throw new Error("Helsingør closure notice changed; re-review before publishing reopening hours");
  }
  const today = dayInDenmark(source.checkedAt);
  return { hours: [hours("swim","Offentlig svømning",Array.from({length:7},()=>[]),today,today,source)],
    exceptions: [], closure: { from: today, to: today, url: source.url, text: "Closed for ventilation work. The operator has not announced a reopening date." } };
}
