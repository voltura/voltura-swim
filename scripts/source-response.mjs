import { channel } from "node:diagnostics_channel";
const redirectStatuses = new Set([301, 302, 303, 307, 308]);
const sourceHost = url => url.hostname.replace(/^www\./u, "");
const officialUrl = url => url.protocol === "https:" && !url.port && !url.username && !url.password;

export const bookVisitHost = "online.bookvisit.com";
const bookVisitAliases = new Set([
  "boka.astadvingard.se",
  "boka.elisefarm.se",
  "boka.gastis.se",
  "boka.granso.se",
  "boka.himmelsbyspa.se",
  "boka.hogberga.se",
  "boka.lokabrunn.se",
  "boka.lundsbrunn.se",
  "boka.naasfabriker.se",
  "boka.ripan.se",
  "boka.ronnebybrunn.se",
  "boka.skepparholmen.se",
  "boka.starbyhotell.se",
  "boka.thewineryhotel.se",
  "boka.varbergskusthotell.se",
  "boka.varbergsstadshotell.com",
  "boka.welcomehotel.se",
  "bokning.djuronaset.com",
  "bokning.kallanhotel.com",
  "book.hotel1622.se",
  "book.hotellkust.se",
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
  "booking.ysb.se",
]);

export function sourceDownloadGroup(url) {
  const host = sourceHost(url);
  return bookVisitAliases.has(host) ? bookVisitHost : host;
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

export const sourceChecks = channel("voltura.swim.source");
export const sourceBodies = channel("voltura.swim.source.body");
const monitored = new WeakMap();

export async function fetchSourceResponse(url, options, request = fetch) {
  if (!sourceChecks.hasSubscribers && !sourceBodies.hasSubscribers) return requestSource(url, options, request);
  const target = new URL(url);
  const key = target.origin + target.pathname;
  try {
    const response = await requestSource(url, options, request);
    if (sourceBodies.hasSubscribers && response.status === 200 && !target.search &&
        (!options?.method || options.method === "GET") && !options?.body) monitored.set(response, key);
    sourceChecks.publish({ key, status: response.status, ok: response.ok });
    return response;
  } catch (error) {
    sourceChecks.publish({ key, status: error.cause?.code ?? error.name, ok: false });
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

export async function readSourceResponse(response, format) {
  const limit = format === "bytes" ? 10_000_000 : 12_000_000;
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
