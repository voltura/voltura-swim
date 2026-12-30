import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

export const slagelsePricesUrl = "https://svoemmehal.slagelse.dk/da/retningslinjer-priser-og-faciliteter/";
export const slagelseHolidayUrl = "https://svoemmehal.slagelse.dk/da/abningstider/abningstider-i-juleferien-20262027/";
const destinations = new Map([
  ["dk-slagelse-svoemmehal", ["Slagelse Svømmehal", "Slagelse Kommune", "330", "Slagelse Svømmehal", "Antvorskov Alle 133, 4200 Slagelse", "indoor", false]],
  ["dk-korsoer-svoemmehal", ["Korsør Svømmehal", "Slagelse Kommune", "330", "Korsør Svømmehal", "Nor Alleen 1, 4220 Korsør", "indoor", false]],
]);
const allowed = new Set([slagelsePricesUrl, slagelseHolidayUrl]);
const normal = value => String(value).replace(/\s+/gu, " ").trim();

function identity(html, url, title) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i],base").length || $("link[rel=canonical]").length !== 1 ||
      $("link[rel=canonical]").attr("href") !== url ||
      normal($("head title").text()) !== title + " - Slagelse og Korsør svømmehal" ||
      $("main h1").length !== 1 || normal($("main h1").text()) !== title)
    throw Error("Slagelse/Korsør page identity changed");
  return $;
}

async function recoverPage(target, run, signal) {
  const { stdout } = await run(process.platform === "win32" ? "curl.exe" : "curl", [
    "--disable", "--fail", "--silent", "--show-error", "--max-time", "8", "--max-filesize", "2000000",
    "-A", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "-H", "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "-H", "Accept-Language: da-DK,da;q=0.9,en;q=0.8", "--proto", "=https", "--max-redirs", "0",
    "--write-out", "\n%{http_code}\t%{num_redirects}\t%{url_effective}\t%{content_type}", target,
  ], { encoding: "utf8", maxBuffer: 2_000_000, timeout: 10_000, windowsHide: true, signal });
  const split = stdout.lastIndexOf("\n");
  const [status, redirects, effective, type] = stdout.slice(split + 1).split("\t");
  if (split < 1 || status !== "200" || redirects !== "0" || effective !== target || !/^text\/html(?:;|$)/iu.test(type))
    throw Error("Slagelse/Korsør fallback rejected response");
  const html = stdout.slice(0, split);
  identity(html, target, target === slagelsePricesUrl ? "Retningslinjer, priser og faciliteter" : "Åbningstider i juleferien 2026/2027");
  return html;
}

// Lenovo returned 403 for ordinary public reads, 200 for these two exact
// pages with desktop headers. Never forward an arbitrary operator URL.
export function withSlagelseFallback(request, run = promisify(execFile)) {
  const recovered = new Map();
  return async (target, options) => {
    const response = await request(target, options);
    if (!allowed.has(target) || response.status !== 403 || response.url !== target || response.redirected ||
        (options?.method ?? "GET") !== "GET") return response;
    await response.body?.cancel();
    if (!recovered.has(target)) recovered.set(target, recoverPage(target, run, options?.signal));
    return new Response(await recovered.get(target), { headers: { "content-type": "text/html; charset=utf-8" } });
  };
}

function matches(facility, section) {
  return facility.sections.length === 1 && facility.id === section.id &&
    section.website === "https://svoemmehal.slagelse.dk/" &&
    matchesNordicReviewPin(facility, section, destinations.get(section.id));
}

const ticket = { title: "Entré", scope: "Enkeltbillet",
  url: slagelsePricesUrl, prices: ["Voksen 52 kr.", "Barn fra 4 år 52 kr.", "Barn 0–3 år gratis", "Pensionist 52 kr."],
  terms: ["Børn under 8 år skal være i selskab med en badende voksen.", "Handicapledsager i følge med personer med handicap: Gratis."] };
function mayRenew(section, checkedAt, planning) {
  if (!section.admission?.length) return true;
  const [previous] = section.admission;
  const elapsed = Date.parse(checkedAt) - Date.parse(previous.checkedAt);
  return section.admission.length === 1 && isDeepStrictEqual(previous, { ...ticket, checkedAt: previous.checkedAt }) &&
    elapsed >= (planning ? 0 : 12 * 60 * 60_000);
}
export function slagelsePricePage(market, facility, checkedAt, planning) {
  const s = facility.sections[0];
  if (market !== "dk" || !destinations.has(facility.id) || !matches(facility, s) ||
      s.closure || s.memberSwimming || !mayRenew(s, checkedAt, planning)) return;
  return { sectionId: s.id, url: slagelsePricesUrl, keys: ["admission"] };
}

function panel($, title) {
  const groups = $("main .c-accordion-group").filter((_, node) =>
    normal($(node).children("header").find("h2").text()) === "Billetter og personlig kort");
  if (groups.length !== 1) throw Error("Slagelse/Korsør ticket group changed");
  const button = groups.children("button.c-accordion-header").filter((_, node) => normal($(node).text()) === title);
  const target = button.attr("aria-controls");
  const answer = button.next("div.c-accordion-panel");
  if (button.length !== 1 || !target || answer.length !== 1 || answer.attr("id") !== target ||
      button.attr("aria-disabled") !== "false" || button.closest("[hidden],[inert],[disabled],[aria-hidden=true i]").length ||
      answer.attr("role") !== "region") throw Error("Slagelse/Korsør ticket panel changed: " + title);
  // Only this panel is deliberately expandable. Nested hidden/struck evidence
  // is never read, and price selection is an exact published edition check.
  const content = answer.clone();
  content.find("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).remove();
  content.find("script,style,noscript,template,svg,del,s,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  return normal(content.text());
}

export function applySlagelsePrice(page, section, html, checkedAt) {
  const pin = destinations.get(section.id);
  if (page.sectionId !== section.id || page.url !== slagelsePricesUrl || !pin || section.name !== pin[3] ||
      section.address !== pin[4] || section.environment !== pin[5] ||
      section.website !== "https://svoemmehal.slagelse.dk/" || section.reservationOnly ||
      !mayRenew(section, checkedAt, false)) return;
  const $ = identity(html, page.url, "Retningslinjer, priser og faciliteter");
  if (panel($, "Børn") !== "Børn: 0 - 3 år: 0 kr. Børn fra 4 år enkeltbillet: 52 kr." ||
      panel($, "Voksen") !== "Voksen enkeltbillet: 52 kr. 10-tursklippekort: 438 kr. Månedskort (Personligt kort): 438 kr. Morgensvømning - halvårskort (Personligt kort): 1464 kr. * Halvårskort (Personligt kort): 2168 kr. Årskort (Personligt kort): 3641 kr. *Morgensvømning tilbydes hverdage kl. 5.30–7.40 og i weekenden kl. 7.00–9.00." ||
      panel($, "Pensionist") !== "Enkeltbillet: 52 kr. 10-turs klippekort: 438 kr. Månedskort (personligt kort): 260 kr. * Halvårskort (personligt kort): 848 kr. * *Pensionistkortene gælder i alle offentlige åbningstider og pensionistsvømning for pensionister, førtidspensionist, efterløn og personer over 65 år." ||
      panel($, "Ledsager") !== "Handicapledsager i følge med personer med handicap: Gratis" ||
      !$("main li").toArray().some(node => normal($(node).text()) === "Børn under 8 år må kun benytte svømmehallen i selskab med en badende voksen."))
    throw Error("Slagelse/Korsør ticket edition changed");
  section.admission = [{ ...structuredClone(ticket), checkedAt }];
}

const holidayStart = "2026-12-19";
const holidayEnd = "2027-01-03";
const holidayRows = [
  ["19.–20. dec.", "07.00–15.30", "07.00–15.30", "2026-12-19", "2026-12-20"],
  ["21.–23. dec.", "05.30–16.30", "05.30–16.30", "2026-12-21", "2026-12-23"],
  ["24. dec.", "Lukket", "Lukket", "2026-12-24", "2026-12-24"],
  ["25.–26. dec.", "09.00–13.00", "Lukket", "2026-12-25", "2026-12-26"],
  ["27. dec.", "07.00–15.30", "07.00–15.30", "2026-12-27", "2026-12-27"],
  ["28.–30. dec.", "05.30–16.30", "05.30–16.30", "2026-12-28", "2026-12-30"],
  ["31. dec.", "Lukket", "Lukket", "2026-12-31", "2026-12-31"],
  ["1. jan.", "Lukket", "Lukket", "2027-01-01", "2027-01-01"],
  ["2.–3. jan.", "07.00–15.30", "07.00–15.30", "2027-01-02", "2027-01-03"],
];
const holidayTitle = "Åbningstider i juleferien 2026/2027";
const holidayLead = "Fra lørdag den 19. december 2026 til og med søndag den 3. januar 2027 har Slagelse og Korsør Svømmehal ændrede åbningstider.";
const holidayNotes = ["Alle bassiner og faciliteter er åbne med undtagelse af 3-metervippen, som midlertidigt er ude af drift.",
  "Den 21.–23. og 28.–30. december kl. 08.30–12.30 er tre baner reserveret til svømmeklubbens ferietræning. De resterende tre baner er forbeholdt motionssvømning."];
const visible = $ => {
  $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).remove();
};
function holidayProgramme(id, source) {
  const column = id === "dk-slagelse-svoemmehal" ? 1 : 2;
  const minute = value => { const [hour, min] = value.split(".").map(Number); return hour * 60 + min; };
  const hours = [{ label: "Offentlig svømning", kind: "swim", facilityOnly: true, week: Array(7).fill(null), notes: [],
    source, validFrom: holidayStart, validTo: holidayEnd }];
  const exceptions = holidayRows.map(row => {
    const [start, end] = row[column].split("–");
    return { from: row[3], to: row[4], kind: "swim", intervals: row[column] === "Lukket" ? [] : [{ start: minute(start), end: minute(end) }] };
  });
  return { hours, exceptions };
}
function holidayOwned(section, now) {
  const previous = section.sources.hours;
  if (section.closure || section.memberSwimming || section.reservationOnly || section.notices?.length ||
      section.holidays?.length || section.sources.hoursSupplement) return false;
  if (!section.hours.length && !section.exceptions.length) return !previous.checkedAt && previous.url === section.website;
  if (previous.url !== slagelseHolidayUrl || !(Date.parse(previous.checkedAt) <= now.getTime())) return false;
  const expected = holidayProgramme(section.id, previous);
  return isDeepStrictEqual(section.hours, expected.hours) && isDeepStrictEqual(section.exceptions, expected.exceptions);
}

// The school-year and normal timetable were not available from the live
// operator. Do not extrapolate these holiday opening times into January.
export function slagelseHolidayRoute(facility, now) {
  const section = facility.sections[0];
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(now);
  if (!destinations.has(facility.id) || !matches(facility, section) || !holidayOwned(section, now) ||
      day < holidayStart || day > holidayEnd) return;
  return { id: facility.id, url: slagelseHolidayUrl, through: holidayEnd, shareEvidence: true,
    matches: (f, s) => matches(f, s) && holidayOwned(s, now),
    parse: parseSlagelseHoliday };
}

export function parseSlagelseHoliday(html, source, id) {
  if (!destinations.has(id) || source.url !== slagelseHolidayUrl) throw Error("Wrong Slagelse/Korsør holiday venue");
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (day < holidayStart || day > holidayEnd) throw Error("Outside verified Slagelse/Korsør holiday period");
  const $ = identity(html, source.url, holidayTitle);
  visible($);
  const table = $("main table");
  const rows = table.find("tr").toArray().map(row => $(row).children("th,td").toArray().map(cell => normal($(cell).text())));
  const paragraphs = $("main p").toArray().map(node => normal($(node).text()));
  if (table.length !== 1 || !isDeepStrictEqual(rows, [["Dato", "Slagelse", "Korsør"], ...holidayRows.map(row => row.slice(0, 3))]) ||
      ![holidayLead, ...holidayNotes].every(text => paragraphs.includes(text)))
    throw Error("Slagelse/Korsør holiday table or notice changed");
  return holidayProgramme(id, source);
}
