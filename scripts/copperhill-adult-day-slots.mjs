import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { emptyWeek } from "./swedish-timetable.mjs";

export const copperhillDaySpa = "https://www.copperhill.se/spa/dagspa-spapaket/";
export const copperhillEntrance = "https://copperhill.try.be/offerings/categories/68edf6f40912bba08b034b28/spa-entrance";
const root = new URL(copperhillEntrance).origin;
const label = "Förbokad spaentré (vuxen)";
const days = 14;
const offers = [
  ["69c3b7e2a35e5848590dc5b1", "06:00", "08:00", 2],
  ["672e304be1ecf93861032435", "08:00", "10:00", 2],
  ["672e3115df89688d840ad788", "10:00", "13:00", 3],
  ["672e3269741e080631089be6", "13:00", "15:00", 2],
  ["672e32b71747d105ee02a1fd", "15:00", "17:00", 2],
];
const familyLabel = "Förbokad Kids Pool Club (barn med målsman)";
const familyOffers = [
  ["672e343c98e0a527710e95e4", "08:00", "10:00", 2],
  ["672f2fb83f2a49883a0c53f8", "15:00", "17:00", 2],
];
// The 13–15 children listing currently advertises four hours: do not infer
// a two-hour visit or publish it until the operator's product agrees.
const spaPage = "https://www.copperhill.se/spa/";
const minutes = clock => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript,.elementor-hidden-desktop.elementor-hidden-tablet.elementor-hidden-mobile";

export function copperhillInventoryUrl(id, first) {
  if (![...offers, ...familyOffers].some(([known]) => known === id) || !/^20\d{2}-\d{2}-\d{2}$/u.test(first) ||
      !Number.isFinite(Date.parse(first)) || new Date(first).toISOString().slice(0, 10) !== first) {
    throw Error("Unexpected Copperhill inventory key");
  }
  const query = new URLSearchParams({ date_from: first, date_to: addDays(first, days - 1), offering_id: id,
    offering_type: "session", quantity: "1" });
  return root + "/shop/item-availability/offering-dates?" + query;
}

function assertLinked(primary, category) {
  const op = load(primary);
  const catalog = load(category);
  if (op("link[rel=canonical]").attr("href") !== copperhillDaySpa ||
    normal(op("h1").first().text()) !== "Dagspa & spapaket" ||
    !op("a[href]").toArray().some(node =>
      !op(node).closest(hidden).length && op(node).attr("href") === copperhillEntrance &&
      normal(op(node).text()) === "Boka spaentré") ||
    catalog("h1").length !== 1 || normal(catalog("h1").text()) !== "Spa Entrance") {
    throw Error("Missing exact Copperhill day-spa sources");
  }
  for (const [id, start, end, hours] of offers) {
    const slug = `external-${start.replace(":", "")}-${end.replace(":", "")}-adult`;
    const card = catalog(`a[href="${root}/items/${id}/${slug}"]`).filter((_, node) =>
      !catalog(node).closest(hidden).length);
    if (card.length !== 1 || normal(card.find(".font-heading").text()) !== `External ${start}-${end} | Adult` ||
      !card.find(".text-gray-500").toArray().some(node => normal(catalog(node).text()) === `Lasts ${hours} hours`)) {
      throw Error("Missing or conflicting Copperhill adult package");
    }
  }
}

export function parseCopperhillAdultDates(result, first) {
  if (result?.meta?.currency !== "sek" || !Array.isArray(result.data) || result.data.length !== days) {
    throw Error("Unexpected Copperhill inventory edition");
  }
  const byDate = new Map(result.data.map(row => [row?.date, row]));
  const accepted = [];
  for (let offset = 0; offset < days; offset++) {
    const date = addDays(first, offset);
    const row = byDate.get(date);
    if (typeof row?.has_availability !== "boolean" || row.bookable_from !== null || row.bookable_to !== null ||
      row.has_availability && (!Number.isSafeInteger(row.price_from) || row.price_from < 1)) {
      throw Error("Invalid Copperhill date availability");
    }
    if (row.has_availability) accepted.push(date);
  }
  return accepted;
}

async function readInventory(id, today) {
  const url = copperhillInventoryUrl(id, today);
  const response = await fetch(url, { method: "GET", headers: { Accept: "application/json" },
    redirect: "error", credentials: "omit", signal: AbortSignal.timeout(8000) });
  if (response.status !== 200 || response.redirected || response.url !== url ||
    !/^application\/json(?:;|$)/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("Unexpected Copperhill inventory response");
  }
  const reader = response.body?.getReader();
  if (!reader) throw Error("Missing Copperhill inventory body");
  let total = 0;
  const parts = [];
  try {
    for (let next; !(next = await reader.read()).done;) {
      total += next.value.byteLength;
      if (total > 48_000) {
        await reader.cancel();
        throw Error("Copperhill inventory response exceeds the limit");
      }
      parts.push(next.value);
    }
  } finally { reader.releaseLock(); }
  return JSON.parse(Buffer.concat(parts, total).toString("utf8"));
}

export async function collectCopperhillAdultSlots(section, prior, today, checkedAt, fetchOfficial, trySource, read = readInventory) {
  if (section.id !== "copperhill-level-spa") return section;
  const matches = group => group.kind === "swim" && group.label === label && group.facilityOnly &&
    group.source.url === copperhillEntrance && group.validFrom === group.validTo;
  const lastGood = (prior?.hours ?? []).filter(group => matches(group) &&
    group.validFrom >= today && group.validTo <= addDays(today, days - 1));
  const candidate = await trySource(copperhillEntrance, async () => {
    const [primary, category] = await Promise.all([fetchOfficial(copperhillDaySpa), fetchOfficial(copperhillEntrance)]);
    assertLinked(primary, category);
    const available = new Map();
    // Keep this small and sequential. A partially read edition must not
    // silently erase choices in its failed product or renew their stamps.
    for (const [id, start, end] of offers) {
      for (const date of parseCopperhillAdultDates(await read(id,today),today)) {
        const row = available.get(date) ?? [];
        row.push({ start: minutes(start), end: minutes(end), restricted: true, publicBookable: true });
        available.set(date, row);
      }
    }
    return [...available.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([date, intervals]) => {
      const week = emptyWeek();
      week[weekday(date)] = intervals;
      return { label, kind: "swim", facilityOnly: true, notes: [], week,
        validFrom: date, validTo: date, source: { url: copperhillEntrance, checkedAt } };
    });
  });
  const adult = candidate ?? lastGood;
  const matchesFamily = group => group.kind === "swim" && group.label === familyLabel &&
    group.facilityOnly && group.source.url === copperhillEntrance && group.validFrom === group.validTo;
  const priorFamily = (prior?.hours ?? []).filter(group => matchesFamily(group) &&
    group.validFrom >= today && group.validTo <= addDays(today, days - 1)).map(group => {
    // Older uncommitted candidate editions carried the reservation-only
    // group flag. Dated public offers do not imply that all visits need booking.
    const { bookingSlots: _bookingOnly, ...datedOffer } = group;
    return datedOffer;
  });
  const family = candidate !== undefined ? await trySource(copperhillEntrance, async () => {
    const [main, category] = await Promise.all([fetchOfficial(spaPage), fetchOfficial(copperhillEntrance)]);
    const page = load(main), catalog = load(category);
    if (page("link[rel=canonical]").attr("href") !== spaPage ||
        page("p").toArray().filter(node => normal(page(node).text()) ===
          "Barn (3-14 år) i målsmans sällskap är välkomna kl. 08.00-10.00 samt 13.00-17.00. Småbarn behöver ha badblöja.").length !== 1 ||
        normal(catalog("h1").text()) !== "Spa Entrance") return null;
    const available = new Map();
    for (const [id, start, end, duration] of familyOffers) {
      const slug = `external-${start.replace(":", "")}-${end.replace(":", "")}-children`;
      const card = catalog(`a[href="${root}/items/${id}/${slug}"]`).filter((_, node) => !catalog(node).closest(hidden).length);
      if (card.length !== 1 || normal(card.find(".font-heading").text()) !== `External ${start}-${end} | Children` ||
          !card.find(".text-gray-500").toArray().some(node => normal(catalog(node).text()) === `Lasts ${duration} hours`))
        return null;
      const a = minutes(start), b = minutes(end);
      for (const date of parseCopperhillAdultDates(await read(id,today),today)) {
        // Both independently bookable products must be present for that date.
        // This is not a guarantee of checkout capacity for a combined party.
        if (!candidate.some(group => group.validFrom === date && group.week[weekday(date)]
          ?.some(window => window.start === a && window.end === b))) continue;
        const row = available.get(date) ?? [];
        row.push({ start:a, end:b, restricted:true, publicBookable:true, note:"Barn 3–14 år med målsman. Kontrollera båda biljetterna i bokningen." });
        available.set(date,row);
      }
    }
    return [...available.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([date, intervals]) => {
      const week = emptyWeek();
      week[weekday(date)] = intervals;
      return { label:familyLabel, kind:"swim", facilityOnly:true, notes:[], week,
        validFrom:date, validTo:date, source:{ url:copperhillEntrance, checkedAt } };
    });
  }) : undefined;
  const fallbackFamily = candidate === undefined ? priorFamily : priorFamily.flatMap(group => {
    const week = emptyWeek(), date = group.validFrom;
    const allowed = candidate.find(item => item.validFrom === date)?.week[weekday(date)] ?? [];
    week[weekday(date)] = group.week[weekday(date)]?.filter(window => allowed.some(item => item.start === window.start && item.end === window.end)) ?? [];
    return week[weekday(date)].length ? [{ ...group, week }] : [];
  });
  // These optional booking offers are not a general swimming timetable, a
  // closure, or a reservation requirement for all visitors.
  return { ...section, hours: [...section.hours.filter(group => !matches(group) && !matchesFamily(group)),
    ...adult, ...(family === null ? [] : family ?? fallbackFamily)] };
}
