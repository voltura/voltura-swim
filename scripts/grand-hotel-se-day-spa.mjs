import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { makeGroup } from "./swedish-timetable.mjs";

export const grandDaySpaProduct = "https://spa.grandhotel.se/reservations/template/988/";
const endpoint = new URL("availability/", grandDaySpaProduct).href;
const label = "Nordiska badet de luxe";
const productName = /^Nordic Bath de Luxe 1 person$/iu;
const noSlots = /^Unfortunately there are no available appointments within the selected time range[.] Please select another day!$/iu;
const opening = /^([01]\d|2[0-3]):([0-5]\d)$/u;
const closing = /^(?:([01]\d|2[0-3]):([0-5]\d)|24:00)$/u;

function asMinutes(text, re) {
  const match = text.match(re);
  return match && (text === "24:00" ? 1440 : 60 * Number(match[1]) + Number(match[2]));
}

export function parseGrandDaySpaSlots(html) {
  const $ = load(html);
  const items = $(".availability");
  if (!items.length && noSlots.test(normal($("body").text()))) return [];
  if (!items.length || items.length > 12) throw new Error("Unrecognized Grand Hôtel day-spa inventory");
  const intervals = items.toArray().map(node => {
    const row = $(node), booking = row.find(".book-button"), price = normal(row.find(".price").text());
    const from = normal(row.find(".time .from").text()), to = normal(row.find(".time .to").text());
    const start = asMinutes(from, opening), end = asMinutes(to, closing);
    const advertised = price.match(/^SEK (\d+(?:[.]\d{2})?) VAT included$/u);
    if (!productName.test(normal(row.find(".name").text())) || booking.length !== 1 ||
        booking.attr("data-from") !== from || booking.attr("data-to") !== to || booking.is("[disabled],[aria-disabled='true']") ||
        !advertised || !/^\d+(?:[.]\d{1,2})?$/u.test(booking.attr("data-price") ?? "") ||
        Number(booking.attr("data-price")) !== Number(advertised[1]) || Number(advertised[1]) <= 0 ||
        start === null || end === null || end <= start) throw new Error("Wrong or ambiguous Grand Hôtel day-spa booking slot");
    return { start, end };
  }).sort((a,b) => a.start-b.start || a.end-b.end);
  if (new Set(intervals.map(x => x.start + ":" + x.end)).size !== intervals.length) {
    throw new Error("Duplicate Grand Hôtel day-spa booking slots");
  }
  return intervals;
}

function requestFor(date) {
  const [year, month, day] = date.split("-").map(Number);
  const url = new URL(endpoint);
  url.search = new URLSearchParams({day,month,year,templateId:19456,time:"Anytime",amount:1});
  return url.href;
}

export async function collectGrandDaySpa(section, prior, today, stamp, fetchOfficial, trySource) {
  // Eight exact civil dates, no login, no redirects and no reservation state changes.
  // A failed date must not update its previously verified timestamp.
  const dates = Array.from({ length: 8 }, (_,offset) => addDays(today,offset));
  const groups = [];
  for (let i=0; i<dates.length; i+=2) {
    const batch = await Promise.all(dates.slice(i,i+2).map(async date => {
      const url = requestFor(date);
      const current = await trySource(url, async () => parseGrandDaySpaSlots(await fetchOfficial(url,"text",{redirect:"error"})));
      if (!current) return prior?.hours.find(h => h.label === label && h.kind === "swim" &&
        h.validFrom === date && h.validTo === date && h.bookingSlots === true && h.source.url === grandDaySpaProduct);
      if (!current.length) return undefined;
      const week = Array(7).fill(null);
      week[weekday(date)] = current.map(interval => ({...interval, restricted:true, publicBookable:true}));
      return {...makeGroup({ label, kind:"swim" }, week, {url:grandDaySpaProduct, checkedAt:stamp}),
        facilityOnly:true, bookingSlots:true, validFrom:date, validTo:date};
    }));
    groups.push(...batch.filter(Boolean));
  }
  section.hours = groups;
  if (groups.length) {
    const check = groups.map(group => group.source.checkedAt).sort()[0];
    section.sources.hours = {url:grandDaySpaProduct, checkedAt:check};
  } else if (section.sources.hours?.url === grandDaySpaProduct) {
    section.sources.hours = {url:grandDaySpaProduct, checkedAt:""};
  }
}
