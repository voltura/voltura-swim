import { channel } from "node:diagnostics_channel";
import { AsyncLocalStorage } from "node:async_hooks";
import { setTimeout as delay } from "node:timers/promises";
const redirectStatuses = new Set([301, 302, 303, 307, 308]);
const sourceHost = url => url.hostname.replace(/^www\./u, "");
const officialUrl = url => url.protocol === "https:" && !url.port && !url.username && !url.password;

export const bookVisitHost = "online.bookvisit.com";
const bookVisitAliases = new Set([
  "boka.astadvingard.se",
  "boka.elisefarm.se",
  "boka.farnaherrgard.se",
  "boka.gastis.se",
  "boka.granso.se",
  "boka.grinda.se",
  "boka.himmelsbyspa.se",
  "boka.hogberga.se",
  "boka.hogbobrukshotell.se",
  "boka.hooksherrgard.se",
  "boka.lokabrunn.se",
  "boka.lovik.se",
  "boka.lundsbrunn.se",
  "boka.mossbylund.se",
  "boka.naasfabriker.se",
  "boka.ripan.se",
  "boka.ronnebybrunn.se",
  "boka.skepparholmen.se",
  "boka.starbyhotell.se",
  "boka.thewineryhotel.se",
  "boka.trosastadshotell.se",
  "boka.varbergskusthotell.se",
  "boka.varbergsstadshotell.com",
  "boka.villaforesta.se",
  "boka.welcomehotel.se",
  "bokning.badhotellet.com",
  "bokning.djuronaset.com",
  "bokning.kallanhotel.com",
  "book.hotel1622.se",
  "book.hotellkust.se",
  "book.slottsholmen.com",
  "book.storhogna.se",
  "booking.carlia.com",
  "booking.ellerybeachhouse.com",
  "booking.hjortviken.se",
  "booking.jacyzhotel.com",
  "booking.kusthotelletstyrso.se",
  "booking.marstrands.se",
  "booking.maryhillestate.com",
  "booking.seasonhotel.se",
  "booking.steamhotel.se",
  "booking.strandbaden.se",
  "booking.willowhotel.se",
  "booking.ysb.se",
  "staying.hotelrivierastrand.se",
]);

export function sourceDownloadGroup(url) {
  const host = sourceHost(url);
  return bookVisitAliases.has(host) ? bookVisitHost : host;
}

// The Swedish publisher serializes BookVisit downloads. Its branded domains
// share a cooldown. Keep server-requested pauses separate from ordinary
// request spacing so a 429 cannot drain the remaining queue in milliseconds.
// The 15-minute Swedish import also needs time for its non-booking sources.
export function bookVisitPacing(now = Date.now, pause = delay) {
  const cutoff = now() + 720_000;
  let extraPauseBudget = 180_000;
  let nextStart = 0, retryAt = 0;
  let scheduled = Promise.resolve();
  return {
    throttle(retryAfter) {
      retryAt = Math.max(retryAt, now() + (retryAfter ?? 30_000));
    },
    beforeRequest(url) {
      // The public date picker can ask for two months concurrently while the
      // HTML queue is active. Reserve each start in order and recheck any
      // new Retry-After received during a spacing delay.
      const start = scheduled.then(async () => {
        while (now() < Math.max(nextStart, retryAt)) {
          const current = now();
          const extra = Math.max(0, retryAt - Math.max(current, nextStart));
          if (extra > extraPauseBudget || extra && retryAt > cutoff) {
            throw sourceDownloadError({status:429},"BookVisit requested a later retry for " + url);
          }
          extraPauseBudget -= extra;
          await pause(Math.max(nextStart, retryAt) - current);
        }
        nextStart = now() + 3_250;
      });
      scheduled = start.catch(() => {});
      return start;
    },
  };
}

export function retryAfterMilliseconds(value, now = Date.now()) {
  const header = value?.trim() ?? "";
  if (/^\d+$/u.test(header)) return Number(header) * 1000;
  const target = /^[A-Z]{3},\s/iu.test(header) ? Date.parse(header) : NaN;
  return Number.isFinite(target) ? Math.max(0, target - now) : undefined;
}

export class SourceWriteRedirect extends Error {
  constructor(source, destination) {
    super("Unexpected redirect for a source write at " + source.origin + source.pathname);
    this.destination = destination.href;
  }
}

// Preserve the existing diagnostic/cause on download failure, while giving
// narrowly reviewed callers a typed signal for a transient transport error.
// A parser error, permanent HTTP response or unsafe redirect is never marked.
const transientSourceError = Symbol("transient source transport");
const temporaryNetworkCodes = new Set(["EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET"]);
export function sourceDownloadError(error, message) {
  const wrapped = new Error(message, { cause: error.cause });
  const transient = error.status !== undefined ? [408, 429, 500, 502, 503, 504].includes(error.status)
    : error.name === "TimeoutError" || temporaryNetworkCodes.has(error.cause?.code);
  if (transient) Object.defineProperty(wrapped, transientSourceError, { value: true });
  return wrapped;
}

export function isTransientSourceError(error) {
  return error?.[transientSourceError] === true;
}

// Physical Finland runs on 2027-01-02 repeatedly exhausted the source
// budget on this exact origin (54 connect failures in the prior 85 minutes).
// A native probe confirmed UND_ERR_CONNECT_TIMEOUT, not an HTTP or parser
// error. Defer only this origin following two distinct connection failures;
// a successful half-open response immediately restores normal fetching.
const holidayClubOrigin = "https://www.holidayclubresorts.com";
const holidayClubCooldownMs = 120_000;
const holidayClubScope = new AsyncLocalStorage();
export async function withFinnishHolidayClubCooldown(operation, {
  clock = () => performance.now(), report = console.warn,
} = {}) {
  const state = { clock, report, paths: new Map(), until: 0, probing: false, deferred: 0, opened: 0, recovered: 0 };
  try { return await holidayClubScope.run(state, operation); }
  finally {
    if (state.deferred) report("Finnish Holiday Club origin cooldown: deferred " + state.deferred +
      " requests, " + state.opened + " cooldowns, " + state.recovered + " successful recovery probes. No source was renewed by a deferral.");
  }
}
function cooldownError(state) {
  state.deferred++;
  const error = new Error("Holiday Club source deferred after repeated connection timeouts");
  error.name = "SourceOriginCooldown";
  Object.defineProperty(error, transientSourceError, { value: true });
  return error;
}
function enterHolidayClubCooldown(target, options) {
  const state = holidayClubScope.getStore();
  if (!state || target.origin !== holidayClubOrigin || !officialUrl(target) ||
      (options?.method && options.method !== "GET") || options?.body) return undefined;
  const now = state.clock();
  if (state.until > now || state.probing) throw cooldownError(state);
  const probe = state.until > 0;
  if (probe) state.probing = true;
  return { state, probe };
}
function holidayClubOutcome(gate, target, error) {
  if (!gate) return;
  const { state, probe } = gate;
  if (probe) state.probing = false;
  const now = state.clock();
  if (!error) {
    if (state.until > 0) state.recovered++;
    state.until = 0;
    state.paths.clear();
    return;
  }
  // HTTP responses (including 429), body timeouts, parse errors and other
  // failures never open this circuit. Those retain existing exact behavior.
  if (error.cause?.code !== "UND_ERR_CONNECT_TIMEOUT") {
    if (probe) { state.until = 0; state.paths.clear(); }
    return;
  }
  if (!probe && state.until > now) return; // already-open in-flight request
  for (const [path, at] of state.paths) if (now-at > holidayClubCooldownMs) state.paths.delete(path);
  state.paths.set(target.pathname, now);
  if (probe || state.paths.size >= 2) {
    state.until = now + holidayClubCooldownMs;
    state.paths.clear();
    state.opened++;
  }
}

export const sourceChecks = channel("voltura.swim.source");
export const sourceBodies = channel("voltura.swim.source.body");
export const sourceLatencies = channel("voltura.swim.source.latency");
const monitored = new WeakMap();

export async function fetchSourceResponse(url, options, request = fetch) {
  const target = new URL(url);
  // A deferred request never reaches sourceChecks, so it cannot be counted
  // as an attempted network fetch or successful source observation.
  const gate = enterHolidayClubCooldown(target, options);
  const timed = sourceLatencies.hasSubscribers;
  if (!gate && !sourceChecks.hasSubscribers && !sourceBodies.hasSubscribers && !timed) return requestSource(url, options, request);
  const started = timed ? performance.now() : 0;
  const key = target.origin + target.pathname;
  const latency = ok => {
    if (timed) sourceLatencies.publish({host:sourceDownloadGroup(target), ms:Math.max(0,performance.now()-started), ok});
  };
  try {
    const response = await requestSource(url, options, request);
    holidayClubOutcome(gate, target);
    if (sourceBodies.hasSubscribers && response.status === 200 && !target.search &&
        (!options?.method || options.method === "GET") && !options?.body) monitored.set(response, key);
    sourceChecks.publish({ key, status: response.status, ok: response.ok });
    latency(response.ok);
    return response;
  } catch (error) {
    holidayClubOutcome(gate, target, error);
    sourceChecks.publish({ key, status: error.cause?.code ?? error.name, ok: false });
    latency(false);
    throw error;
  }
}

async function requestSource(url, options, request) {
  const source = new URL(url);
  let destination = source;
  const visited = new Set();
  for (let hop = 0; hop < 6; hop++) {
    if (!officialUrl(destination) || sourceHost(destination) !== sourceHost(source)) {
      throw new Error("Unapproved official source destination: " + destination.origin);
    }
    const key = destination.origin + destination.pathname + destination.search;
    if (visited.has(key)) {
      throw new Error("Official source redirect loop at " + destination.origin + destination.pathname);
    }
    visited.add(key);
    const response = await request(destination, { ...options, redirect: "manual" });
    if (!redirectStatuses.has(response.status)) return response;
    await response.body?.cancel();
    const location = response.headers.get("location");
    if (!location) throw new Error("Official source redirect is missing a destination");
    const next = new URL(location, destination);
    if (options.method && options.method !== "GET") throw new SourceWriteRedirect(destination, next);
    destination = next;
  }
  throw new Error("Too many redirects for the official source");
}

// The municipal guidance for Landbadet (11,428,573 bytes) and Norsjö
// (11,943,264 bytes), and Östhammar adopted tariffs (11,513,961 bytes),
// appear in these exact long public documents.
// Bound them by the existing text limit, with the normal PDF cap elsewhere.
const largeVisitorDocuments = new Set([
  "https://www.osthammar.se/globalassets/dokument/moteshandlingar/kommunfullmaktige/2026/2026-12-15/protokoll-kf-2026-12-15.pdf",
  "https://www.uddevalla.se/download/18.41021bd81a04241005f6093/1788504836960/Kultur%20och%20fritidsn%C3%A4mndens%20kallelse%2010%20september%202026.pdf",
  "https://norsjo.se/wp-content/uploads/2022/10/samtalsunderlag-om-simning-och-bad-a5-folder.pdf",
]);

export async function readSourceResponse(response, format) {
  const municipalPdf = format === "bytes" && response.status === 200 && largeVisitorDocuments.has(response.url)
    && /^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type") ?? "");
  // Only this exact adopted municipal meeting attachment is 15,723,074
  // bytes. Its collector checks the reviewed SHA-256 and reuses genuine
  // proof for up to 23 hours; no broader byte limit or extra retries.
  const borasTariff = format === "bytes" && response.status === 200 &&
    response.url === "https://www.boras.se/download/18.320be1bb1a0862bc6e0501ef/1790232363014/Fritids-%20och%20folkh%C3%A4lson%C3%A4mnden%202026-09-22%20handlingar.pdf" &&
    /^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type") ?? "");
  // An exact road authority report measures the small natural Hellulaug
  // basin on page 25. This known 18,266,670 byte PDF is a weekly physical
  // evidence check, never a routine tariff request. Keep every other cap.
  const hellulaugGeometry = format === "bytes" && response.status === 200 &&
    response.url === "https://vesturbyggd.oneportal.is/meetingsearch2/displaydocument.aspx?filename=Vegager%C3%B0in_60_34-38_Mau_2020.03.16_Matsskyrsla_hluti-2.pdf.pdf&itemid=FVw0oBrRUGCtUkJHkX_ug&meetingid=xbGQ1z0OwkS6xJnZKOOPNw1" &&
    /^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type") ?? "");
  // Only the archived Hrunalaug archaeological survey (14,175,561 bytes),
  // alongside the current owner's exact historic pool identity.
  const hrunalaugGeometry = format === "bytes" && response.status === 200 &&
    response.url === "https://skraning.minjastofnun.is/Verkefni_2285.pdf" &&
    /^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type") ?? "");
  const limit = hellulaugGeometry ? 19_000_000 : hrunalaugGeometry ? 15_000_000 : borasTariff ? 16_000_000 : format === "bytes" && !municipalPdf ? 10_000_000 : 12_000_000;
  const reader = response.body?.getReader();
  const chunks = [];
  let total = 0;
  if (reader) {
    try {
      for (let result = await reader.read(); !result.done; result = await reader.read()) {
        total += result.value.byteLength;
        if (total > limit) {
          await reader.cancel();
          throw new Error("Official source response exceeds its size limit");
        }
        chunks.push(result.value);
      }
    } finally {
      reader.releaseLock();
    }
  }
  const bytes = Buffer.concat(chunks, total);
  if (format === "json") return JSON.parse(new TextDecoder().decode(bytes));
  const text = format === "bytes" ? undefined : decodeSource(response,bytes);
  const key = monitored.get(response);
  if (key) {
    monitored.delete(response);
    const contentType = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    sourceBodies.publish({key, base:response.url || key, contentType, bytes, text});
  }
  return text ?? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function decodeSource(response, bytes) {
  const text = new TextDecoder().decode(bytes);
  if (!text.includes("\uFFFD")) return text;
  const contentType = response.headers.get("content-type") ?? "";
  const headerCharset = contentType.match(/;\s*charset\s*=\s*["']?([\w-]+)/iu)?.[1];
  const htmlCharset = /^text\/html\b/iu.test(contentType)
    ? text.slice(0, 2048).match(/<meta\b[^>]*?\bcharset\s*=\s*["']?([\w-]+)/iu)?.[1] : undefined;
  const charset = headerCharset ?? htmlCharset ?? "";
  if (/^iso-8859-15$/iu.test(charset)) return new TextDecoder("iso-8859-15").decode(bytes);
  return /^(?:windows-1252|iso-8859-1)$/iu.test(charset) ? new TextDecoder("windows-1252").decode(bytes) : text;
}

export const sourceDiagnostic = value => String(value).replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, " ").slice(0, 400);
