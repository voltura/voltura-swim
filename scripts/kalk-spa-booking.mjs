import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, localClock, weekday } from "../src/availability.ts";
import { bookingHidden, emptyWeek } from "./swedish-timetable.mjs";

export const kalkBookingPage = "https://www.kalkbyfacefairy.se/boka?valj=entre";
const endpoint = "https://www.kalkbyfacefairy.se/api/availability";
const duration = 4 * 60;

export function kalkDateUrl(date) {
  const parsed = new Date(date);
  if (!/^20\d{2}-\d{2}-\d{2}$/u.test(date) || !Number.isFinite(parsed.valueOf()) ||
      parsed.toISOString().slice(0, 10) !== date) throw new Error("Invalid Kalk booking date");
  return endpoint + "?datum=" + date + "&personer=1";
}

export function validateKalkPublicProduct(html) {
  const $ = load(html);
  const heading = $("main h1");
  const products = $("main button").filter((_, node) =>
    !$(node).closest(bookingHidden).length && $(node).find("h3").length === 1 &&
    normal($(node).find("h3").text()) === "Spa-entré");
  const copy = products.find("p").toArray().map(node => normal($(node).text()));
  if (heading.length !== 1 || normal(heading.text()) !== "Boka tid" || products.length !== 1 ||
      !copy.some(text => /4 timmars vistelse med pool, bastu och relax/iu.test(text))) {
    throw new Error("Unverified Kalk public four-hour spa product");
  }
}

export function parseKalkAvailability(json, source, date) {
  if (source.url !== kalkDateUrl(date) || !json || Array.isArray(json) || json.fel ||
      typeof json.open !== "boolean" || !Array.isArray(json.slots) || json.slots.length > 24) {
    throw new Error("Unrecognized Kalk booking response");
  }
  if (!json.open) {
    if (json.reason === "closed_date" && json.slots.length === 0) return { closed: true, slots: [] };
    if (json.reason === "outside_horizon" && json.slots.length === 0) return { closed: false, slots: [] };
    throw new Error("Unverified Kalk closure");
  }
  if (json.reason !== undefined) throw new Error("Conflicting Kalk booking response");
  const slots = [];
  const starts = new Set();
  for (const slot of json.slots) {
    if (!slot || typeof slot.available !== "boolean" || typeof slot.localTime !== "string" ||
        typeof slot.startsAt !== "string" || !/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:00[.]000Z$/u.test(slot.startsAt) ||
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(slot.localTime)) throw new Error("Invalid Kalk booking slot");
    const time = new Date(slot.startsAt);
    if (!Number.isFinite(time.valueOf()) || time.toISOString() !== slot.startsAt) throw new Error("Invalid Kalk booking timestamp");
    const { date: localDate, minute } = localClock(time);
    const [hour, mins] = slot.localTime.split(":").map(Number);
    if (localDate !== date || minute !== hour * 60 + mins || minute + duration > 1440 ||
        starts.has(minute)) throw new Error("Conflicting Kalk date, clock or duplicate slot");
    starts.add(minute);
    if (slot.available) slots.push({ start: minute, end: minute + duration, restricted: true, publicBookable: true });
  }
  return { closed: false, slots: slots.sort((a,b) => a.start - b.start) };
}

const label = "Spaentré, 4 timmar";

export async function fetchKalkDate(url) {
  const parsed = new URL(url);
  if (url !== kalkDateUrl(parsed.searchParams.get("datum") ?? "")) throw new Error("Unrecognized Kalk booking URL");
  const response = await fetch(url,{redirect:"error",signal:AbortSignal.timeout(8000)});
  if (!response.ok || response.url !== url || !/^application\/json\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("HTTP " + response.status + " for Kalk booking calendar");
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty Kalk booking response");
  const chunks = [];
  let bytes = 0;
  try {
    for (let result = await reader.read(); !result.done; result = await reader.read()) {
      bytes += result.value.byteLength;
      if (bytes > 65_536) {
        await reader.cancel();
        throw new Error("Kalk booking response exceeds its size limit");
      }
      chunks.push(result.value);
    }
  } finally { reader.releaseLock(); }
  return new TextDecoder().decode(Buffer.concat(chunks,bytes));
}

export async function collectKalkPublicBookings(section, previous, today, stamp, fetchOfficial, trySource, readDate = fetchKalkDate) {
  if (section.id !== "kalk-spa-face-fairy" || !section.reservationOnly ||
      !section.booking?.some(item => item.url === kalkBookingPage)) return section;
  const dates = [today, addDays(today, 1), addDays(today, 2)];
  const retained = new Map((previous?.hours ?? []).filter(h =>
    h.label === label && h.validFrom === h.validTo && dates.includes(h.validFrom) &&
    h.source.url === kalkDateUrl(h.validFrom)).map(h => [h.validFrom, h]));
  const verified = await trySource(kalkBookingPage, async () => {
    validateKalkPublicProduct(await fetchOfficial(kalkBookingPage));
    return true;
  });
  const hours = [];
  let closedToday;
  let skipRemaining = false;
  for (const date of dates) {
    const url = kalkDateUrl(date);
    const source = {url, checkedAt:stamp};
    const result = !verified || skipRemaining ? undefined : await trySource(url, async () => {
      try {
        const body = await readDate(url);
        if (typeof body !== "string" || Buffer.byteLength(body) > 65_536) throw new Error("Unrecognized Kalk booking body");
        return parseKalkAvailability(JSON.parse(body),source,date);
      } catch (error) {
        if (/\b429\b/u.test(String(error?.message))) skipRemaining = true;
        throw error;
      }
    });
    if (result === undefined) {
      const prior = retained.get(date);
      if (prior) hours.push(prior);
      if (prior && date === today && previous.closure?.from === date && previous.closure?.to === date &&
          previous.closure?.url === url) closedToday = previous.closure;
      continue;
    }
    if (!result.closed && !result.slots.length) continue;
    const week = emptyWeek();
    week[weekday(date)] = result.slots;
    hours.push({ label, kind:"swim", facilityOnly:true, bookingSlots:true,
      validFrom:date, validTo:date, week, source, notes:[] });
    if (result.closed && date === today) closedToday = {
      from:date, to:date, text:"Stängt enligt bokningskalendern", url,
    };
  }
  const verifiedSource = (closedToday && hours.find(h=>h.source.url===closedToday.url)?.source) ??
    hours.map(h => h.source).sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt))[0];
  return {
    ...section, hours, closure: closedToday,
    sources: { ...section.sources, hours: verifiedSource ?? {url:kalkBookingPage,checkedAt:""} },
  };
}
