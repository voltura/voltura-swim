import { load } from "cheerio";
import { addDays, holidayDates } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { makeGroup } from "./swedish-timetable.mjs";

const id = "villa-foresta-acqua-di-foresta";
export const villaForestaSpaFaq = "https://villaforesta.se/faq";
const host = "https://boka.villaforesta.se";
const packageId = "66279cfa-785f-4e8f-831a-0f4a1b2fbde6";
const channel = "a2c31f9c-7d97-482b-a720-a9cd92e99f24";
const category = "10021c54-a904-45c0-a9b1-df98904c9f73";
export const villaForestaSpaCanonical = host + "/sv/extras/" + packageId;
export const villaForestaSpaProduct = villaForestaSpaCanonical + "?" + new URLSearchParams({ channelid: channel, category });
const name = "Dagspa och kvällsspa";
const exactCanonical = ($, url) => $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
const publicFaq = "main .faq-item:has(> button:contains('Kan jag boka spaentré utan att bo på hotellet?')) .faq-inner p";

function bookingLink(href) {
  if (!URL.canParse(href, villaForestaSpaFaq)) return false;
  const url = new URL(href, villaForestaSpaFaq);
  return url.origin === host && url.pathname === "/extras" &&
    url.searchParams.get("channelid") === channel && url.searchParams.get("category") === category;
}

function readObject(text, offset) {
  let depth = 0, quoted = false, escape = false;
  for (let i = offset; i < Math.min(text.length, offset + 120000); i++) {
    const char = text[i];
    if (quoted) {
      if (escape) escape = false;
      else if (char === "\\") escape = true;
      else if (char === "\"") quoted = false;
    } else if (char === "\"") quoted = true;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return JSON.parse(text.slice(offset, i + 1));
  }
  return null;
}

function packageObjects($) {
  const marker = '{"addOnPackageId":"' + packageId + '"';
  const products = [];
  for (const script of $("script").toArray()) {
    const content = $(script).html()?.trim() ?? "";
    if (!content.startsWith("self.__next_f.push([1,")) continue;
    if (content.length > 1000000) return [];
    const match = /^self\.__next_f\.push\((\[1,.*\])\);?$/su.exec(content);
    if (!match) continue;
    const [, flight] = JSON.parse(match[1]);
    if (typeof flight !== "string") continue;
    let offset = -1;
    while ((offset = flight.indexOf(marker, offset + 1)) !== -1) {
      const row = readObject(flight, offset);
      if (!row || products.length >= 5) return [];
      products.push(row);
    }
  }
  return products;
}

const clock = String.raw`(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})`;
const titleTime = new RegExp("^" + "(?:Dagspa|Kvällsspa) " + clock + "$", "iu");
const weekdays = new RegExp("^" + "(Mån[-–]tors|Fre[-–]sön) " + clock + "$", "iu");
const interval = (parts, start) => [
  +parts[start] * 60 + +parts[start + 1], +parts[start + 2] * 60 + +parts[start + 3],
];
const validInterval = (span, parts, start) => +parts[start] <= 23 && +parts[start + 2] <= 23 &&
  +parts[start + 1] < 60 && +parts[start + 3] < 60 && span[1] - span[0] === 180;

export function parseVillaForestaSpaSessions(publicHtml, productHtml) {
  if (publicHtml.length > 1200000 || productHtml.length > 1200000) return null;
  const official = load(publicHtml), vendor = load(productHtml), evidence = official(publicFaq);
  if (!exactCanonical(official, villaForestaSpaFaq) || evidence.length !== 1 ||
      !/^Självklart, utöver våra hotellpaket med spa, erbjuder vi även dagspa[.] Njut av tre timmar med tillgång till hela spaupplevelsen/u.test(normal(evidence.text())) ||
      !evidence.find("a[href]").toArray().some(node => bookingLink(official(node).attr("href"))) ||
      !exactCanonical(vendor, villaForestaSpaCanonical) || vendor("h1").length !== 1 ||
      normal(vendor("h1").text()) !== "Spaentré" ||
      vendor("meta[property='og:site_name']").attr("content") !== "Villa Foresta") return null;
  let products;
  try { products = packageObjects(vendor); } catch { return null; }
  const [prod] = products;
  if (!prod || products.some(item => JSON.stringify(item) !== JSON.stringify(prod)) ||
      prod.addOnPackageId !== packageId || normal(prod.name ?? "") !== "Spaentré" || prod.isDynamic !== true ||
      !/^Tre timmar av värme, vatten och stillhet väntar i Acqua di Foresta\b/u.test(normal(prod.description ?? "")) ||
      !Array.isArray(prod.connectedAddOns) || !prod.connectedAddOns.length || prod.connectedAddOns.length > 12) return null;
  const seen = new Set(), groups = [[], []];
  for (const item of prod.connectedAddOns) {
    if (item?.addOnType !== "Spa" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu.test(item.addOnId ?? "") ||
        seen.has(item.addOnId)) return null;
    seen.add(item.addOnId);
    const label = titleTime.exec(normal(item.name ?? ""));
    if (!label) return null;
    if (!item.description) continue; // An undated booking option is not a weekday timetable.
    const day = weekdays.exec(normal(item.description));
    if (!day) return null;
    const slots = interval(label, 1), described = interval(day, 2);
    if (!validInterval(slots, label, 1) || !validInterval(described, day, 2) ||
        slots[0] !== described[0] || slots[1] !== described[1]) return null;
    const group = groups[/^mån/iu.test(day[1]) ? 0 : 1];
    if (group.some(x => slots[0] < x.end && slots[1] > x.start)) return null;
    group.push({ start: slots[0], end: slots[1], restricted: true, publicBookable: true });
  }
  if (groups.some(group => !group.length)) return null;
  groups.forEach(group => group.sort((a, b) => a.start - b.start));
  return Array.from({ length: 7 }, (_, index) => groups[index < 4 ? 0 : 1]);
}

const ownedHours = group => group.label === name && group.source.url === villaForestaSpaProduct;
const ownedOverride = item => item.label === name && item.kind === "swim";
function bookedHolidays(today) {
  const year = +today.slice(0, 4), horizon = addDays(today, 180);
  return [...Object.values(holidayDates(year)), ...Object.values(holidayDates(year + 1))]
    .filter(date => date >= today && date <= horizon).map(date => ({
      from: date, to: date, kind: "swim", label: name, unconfirmed: true,
    }));
}

export async function collectVillaForestaSpa(section, previous, fetchOfficial, trySource, checkedAt, today) {
  if (section.id !== id) return;
  const [faq, sales] = await Promise.all([villaForestaSpaFaq, villaForestaSpaProduct].map(url =>
    trySource(url, () => fetchOfficial(url))));
  const live = faq !== undefined && sales !== undefined;
  const week = live ? parseVillaForestaSpaSessions(faq, sales) : null;
  const group = week ? { ...makeGroup({ label: name, kind: "swim" }, week, { url: villaForestaSpaProduct, checkedAt }), weeklyBookingSlots: true }
    : !live ? previous?.hours?.find(ownedHours) : null;
  section.hours = section.hours.filter(group => !ownedHours(group));
  section.exceptions = section.exceptions.filter(item => !ownedOverride(item));
  if (group) {
    section.hours.push(group);
    section.exceptions.push(...bookedHolidays(today));
    section.sources.hours = group.source;
  } else if (section.sources.hours.url === villaForestaSpaProduct) {
    section.sources.hours = { url: villaForestaSpaFaq, checkedAt: "" };
  }
}
