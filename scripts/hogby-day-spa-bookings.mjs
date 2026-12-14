import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek } from "./swedish-timetable.mjs";

const origin = "https://www.timecenter.se";
const path = "/hogbyspaochkonferens/boka/time/";
const productPath = "/hogbyspaochkonferens/boka/info/";
const service = "61040";
const heading = "Högby Spa Och Konferens";
const serviceTitle = "Badpaket fm, em eller kväll";
const programme = "Badpaket";
const dateClock = /^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})$/u;
const dateOnly = /^20\d{2}-\d{2}-\d{2}$/u;
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript";
export const hogbyPackagePage = "https://spa.hogbygard.se/paket/badpaket/";
export const hogbyCalendarUrl = origin + path + "?rid=61040&tjid=&oid=&tidval=";

function one(params, key) {
  const values = params.getAll(key);
  if (values.length !== 1) throw Error("Unexpected Högby calendar parameter");
  return values[0];
}

function route(target, suffix) {
  return target.origin === origin && target.protocol === "https:" && target.pathname === suffix &&
    !target.hash && !target.username && !target.password && one(target.searchParams, "rid") === service;
}

function clock(value, date) {
  const result = dateClock.exec(value);
  if (!result || result[1] !== date || Number(result[2]) > 23 || Number(result[3]) > 59) {
    throw Error("Unexpected Högby package clock");
  }
  return Number(result[2]) * 60 + Number(result[3]);
}

export function parseHogbyCalendar(html, firstDate, referenceDate) {
  if (typeof html !== "string" || html.length > 524_288 || !dateOnly.test(firstDate) || !dateOnly.test(referenceDate)) {
    throw Error("Invalid Högby calendar input");
  }
  const $ = load(html);
  $("script,style,template,noscript").remove();
  const identity = $(".booking-summary .business-name").filter((_, node) => !$(node).closest(hidden).length);
  const title = $(".service").filter((_, node) => !$(node).closest(hidden).length);
  if (identity.length !== 1 || normal(identity.text()) !== heading ||
    title.length !== 1 || normal(title.text()) !== serviceTitle) throw Error("Missing exact Högby package identity");

  const days = $(".day[id]").filter((_, node) => !$(node).closest(hidden).length).toArray();
  if (days.length !== 7) throw Error("Unexpected Högby calendar edition length");
  const groups = [];
  for (const [index, node] of days.entries()) {
    const date = addDays(firstDate, index);
    if ($(node).attr("id") !== "d" + service + date.replaceAll("-", "").slice(2)) throw Error("Wrong Högby calendar date");
    const slots = $(node).find(".slot").filter((_, element) => !$(element).closest(hidden).length).toArray();
    if (slots.length > 12) throw Error("Too many Högby packages on a single date");
    const seen = new Set();
    const available = [];
    for (const slot of slots) {
      const row = $(slot);
      const event = row.find(".event-text");
      const link = row.children("a[href]");
      if (event.length !== 1 || normal(event.text()) !== programme || link.length !== 1 ||
        !link.attr("href")?.startsWith(productPath + "?")) throw Error("Unexpected Högby package layout");
      // Read the calendar's attributes only. A booking/info URL must never be fetched.
      const target = new URL(link.attr("href"), origin);
      if (!route(target, productPath) || one(target.searchParams, "date") !== date) throw Error("Foreign Högby package row");
      const start = clock(one(target.searchParams, "start"), date);
      const end = clock(one(target.searchParams, "end"), date);
      const key = start + ":" + end;
      if (start >= end || seen.has(key)) throw Error("Ambiguous Högby package windows");
      seen.add(key);
      if (!row.is(".closed,.booked") && normal(row.find(".event-info").text()) !== "Stängt") {
        if (normal(row.attr("class")) !== "slot fourrows") throw Error("Unknown Högby booking availability");
        available.push({ start, end, restricted: true, publicBookable: true });
      }
    }
    if (date < referenceDate || !available.length) continue;
    available.sort((a, b) => a.start - b.start || a.end - b.end);
    const week = emptyWeek();
    week[weekday(date)] = available;
    groups.push({ label: programme, kind: "swim", poolKind: "leisure", week, notes: [],
      bookingSlots: true, validFrom: date, validTo: date });
  }

  const links = $(".arrows a.arrow-right[href]").filter((_, node) => !$(node).closest(hidden).length);
  if (links.length !== 1) throw Error("Missing exact Högby next calendar link");
  const next = new URL(links.attr("href"), origin);
  if (!route(next, path) || one(next.searchParams, "date") !== addDays(firstDate, 7) ||
    one(next.searchParams, "today") !== referenceDate ||
    [...next.searchParams.keys()].some(key => !["rid", "tjid", "tidval", "period", "date", "today", "overview"].includes(key))) {
    throw Error("Unexpected Högby next calendar link");
  }
  return { groups, next: next.href };
}

const desktop = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "sv-SE,sv;q=0.9,en;q=0.8",
};

function calendarTarget(target) {
  const params = target.searchParams;
  const allowed = ["rid", "tjid", "tidval", "oid", "period", "date", "today", "overview"];
  if (target.href.length > 280 || !route(target, path) || params.has("date") !== params.has("today")) return false;
  return [...params.keys()].every(key => {
    if (!allowed.includes(key) || params.getAll(key).length !== 1) return false;
    if (key === "rid") return true;
    return key === "date" || key === "today" ? dateOnly.test(params.get(key)) : params.get(key) === "";
  });
}

function decodeCalendar(bytes, contentType) {
  const declaration = contentType.match(/charset\s*=\s*["']?([\w-]+)/iu)?.[1] ??
    bytes.subarray(0, 2048).toString("ascii").match(/<meta[^>]*\bcharset\s*=\s*["']?([\w-]+)/iu)?.[1];
  if (!/^(?:iso-8859-1|windows-1252|utf-8)$/iu.test(declaration ?? "")) throw Error("Unexpected Högby calendar character set");
  return new TextDecoder(declaration, { fatal: true }).decode(bytes);
}

async function readHogbyWithDesktopCurl(target) {
  // Lenovo and Windows verified this exact public calendar with the normal Swedish desktop curl profile.
  // No redirect flag, cookies, or local curl configuration; all parameter values have been validated above.
  const curl = process.platform === "win32" ? "curl.exe" : "curl";
  const args = ["--disable", "--fail", "--silent", "--show-error", "--max-time", "12", "--max-filesize", "524288",
    "--proto", "=https", "--write-out", "\n%{http_code}\t%{num_redirects}\t%{url_effective}\t%{content_type}",
    "-A", desktop["User-Agent"], "-H", "Accept: " + desktop.Accept, "-H", "Accept-Language: " + desktop["Accept-Language"],
    "-H", "Upgrade-Insecure-Requests: 1",
    "-H", 'Sec-CH-UA: "Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
    "-H", "Sec-CH-UA-Mobile: ?0", "-H", 'Sec-CH-UA-Platform: "Windows"',
    "-H", "Sec-Fetch-Dest: document", "-H", "Sec-Fetch-Mode: navigate",
    "-H", "Sec-Fetch-Site: none", "-H", "Sec-Fetch-User: ?1", target.href];
  const { stdout } = await promisify(execFile)(curl, args, { encoding: "buffer", maxBuffer: 530_000, timeout: 14_000, windowsHide: true });
  const metadataStart = stdout.lastIndexOf(10);
  if (metadataStart < 1 || metadataStart > 524_288) throw Error("Unexpected Högby calendar size");
  const [status, redirects, effective, contentType] = stdout.subarray(metadataStart + 1).toString("ascii").split("\t");
  if (status !== "200" || redirects !== "0" || effective !== target.href || !/^text\/html(?:;|$)/iu.test(contentType ?? "")) {
    throw Error("Unexpected Högby desktop calendar response");
  }
  return decodeCalendar(stdout.subarray(0, metadataStart), contentType);
}

export async function fetchHogbyCalendar(url, request = fetch, desktopReader = readHogbyWithDesktopCurl) {
  const target = new URL(url);
  if (!calendarTarget(target)) throw Error("Refusing non-calendar Högby URL");
  const opts = { method: "GET", redirect: "error", credentials: "omit" };
  const get = headers => request(target.href, { ...opts, headers, signal: AbortSignal.timeout(12_000) });
  const response = await get({ "User-Agent": "VolturaSwim/1.0 (+https://swim.voltura.se)" });
  if (response.status === 403 && !response.redirected && response.url === target.href) {
    await response.body?.cancel();
    return desktopReader(target);
  }
  if (response.status !== 200 || response.redirected || response.url !== target.href ||
    !/^text\/html(?:;|$)/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("Unexpected Högby calendar HTTP " + response.status);
  }
  const length = response.headers.get("content-length");
  if (Number(length) > 524_288) {
    await response.body?.cancel();
    throw Error("Högby calendar response too large");
  }
  const reader = response.body?.getReader();
  if (!reader) throw Error("Missing Högby calendar response");
  const chunks = [];
  let size = 0;
  try {
    for (let result = await reader.read(); !result.done; result = await reader.read()) {
      size += result.value.byteLength;
      if (size > 524_288) {
        await reader.cancel();
        throw Error("Högby calendar response too large");
      }
      chunks.push(result.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = Buffer.concat(chunks, size);
  return decodeCalendar(bytes, response.headers.get("content-type") ?? "");
}

function primaryLinksCalendar(html) {
  const $ = load(html);
  if ($('link[rel="canonical"]').attr("href") !== hogbyPackagePage ||
    $("h1").length !== 1 || normal($("h1").text()) !== programme) {
    throw Error("Missing exact Högby operator page");
  }
  return $("a[href]").toArray().filter(node => normal($(node).text()) === "Boka direkt!" &&
    $(node).attr("href") === hogbyCalendarUrl && !$(node).closest(hidden).length).length === 1;
}

function keptCalendarWeek(previous, first, to, reference, url, reuseEdition = false) {
  const priorUrl = value => {
    if (value === url) return true;
    if (!reuseEdition) return false;
    try {
      const target = new URL(value);
      return calendarTarget(target) && target.searchParams.get("date") === first;
    } catch { return false; }
  };
  return (previous?.hours ?? []).filter(group =>
    group.kind === "swim" && group.label === programme && group.bookingSlots === true &&
    group.validFrom === group.validTo && group.validFrom >= first && group.validTo <= to &&
    group.validFrom >= reference && priorUrl(group.source.url) &&
    group.week[weekday(group.validFrom)]?.length &&
    group.week[weekday(group.validFrom)].every(interval => interval.restricted && interval.publicBookable));
}

export async function collectHogbyPackageWindows(primary, previous, reference, stamp, trySource, read = fetchHogbyCalendar) {
  const linked = primary ? await trySource(hogbyPackagePage, () => primaryLinksCalendar(primary)) : undefined;
  const lastGood = () => {
    const urls = new Set((previous?.hours ?? []).flatMap(group => {
      if (!group.bookingSlots || group.label !== programme || group.kind !== "swim") return [];
      try { return calendarTarget(new URL(group.source.url)) ? [group.source.url] : []; }
      catch { return []; }
    }));
    return [...urls].flatMap(url => keptCalendarWeek(previous, reference, addDays(reference, 13), reference, url));
  };
  // A changed/missing CTA is an unverified route, not proof the package
  // was withdrawn. Remove prior options only when the exact valid dated
  // calendar was actually readable and no longer offers them.
  if (!linked) return lastGood();

  const first = await trySource(hogbyCalendarUrl, async () => {
    const html = await read(hogbyCalendarUrl);
    const $ = load(html);
    const day = $(".day[id]").filter((_, node) => !$(node).closest(hidden).length).first().attr("id");
    const start = Array.from({ length: 7 }, (_, offset) => addDays(reference, -offset)).find(candidate =>
      day === "d" + service + candidate.replaceAll("-", "").slice(2));
    if (!start) throw Error("Högby calendar is not the current week");
    return { parsed: parseHogbyCalendar(html, start, reference), start };
  });
  if (!first) return lastGood();
  const nextStart = addDays(first.start, 7);
  const next = await trySource(first.parsed.next, async () =>
    parseHogbyCalendar(await read(first.parsed.next), nextStart, reference));
  const sourced = (result, url) => result.groups.map(group => ({ ...group, source: { url, checkedAt: stamp } }));
  const a = sourced(first.parsed, hogbyCalendarUrl);
  const b = next ? sourced(next, first.parsed.next) :
    keptCalendarWeek(previous, nextStart, addDays(nextStart, 6), reference, first.parsed.next, true);
  return [...a, ...b];
}

export function applyHogbyPackageWindows(section, datedGroups) {
  if (section.id !== "hogby-spa" || section.reservationOnly !== true) return;
  const bookingDate = group => group.label === programme && group.kind === "swim" && group.bookingSlots === true &&
    group.validFrom === group.validTo && group.source.url.startsWith(origin + path + "?");
  const programmeInterval = interval => {
    const { publicBookable: _oldEnvelope, ...remaining } = interval;
    return remaining;
  };
  // The brochure still describes the facility/programme, but its illustrative weekly clocks
  // are not standalone inventory after a date-specific source has been adopted.
  section.hours = section.hours.filter(group => !bookingDate(group)).map(group =>
    group.kind === "swim" && group.label === programme && group.source.url === hogbyPackagePage
      ? { ...group, week: group.week.map(day => day?.map(programmeInterval) ?? null) } : group);
  section.exceptions = section.exceptions.map(row =>
    row.kind === "swim" && row.label === programme && row.intervals
      ? { ...row, intervals: row.intervals.map(programmeInterval) } : row);
  section.hours.push(...datedGroups);
  const newest = datedGroups.map(group => group.source).sort((a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt))[0];
  if (newest) section.sources = { ...section.sources, hours: newest };
}
