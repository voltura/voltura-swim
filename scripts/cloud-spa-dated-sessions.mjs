import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { cloudSpaDayVisitUrl } from "./cloud-spa-day-visit.mjs";
import { normal } from "./stockholm.mjs";
import { emptyWeek, makeGroup } from "./swedish-timetable.mjs";

export const cloudSpaPublicPage = "https://www.hotellostersund.se/spa";
const facility = "hotell-ostersund-cloud-spa";
const title = "Dagspa vuxen – förbokade pass";
const weekendPrefix = "Dagspa för vuxna fredag–lördag:";
const childPrefix = "Separat dagspa för barn:";
const extras = new URL(cloudSpaDayVisitUrl);
const product = date => cloudSpaDayVisitUrl + "?date=" + date;
const clockStamp = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d):00$/u;

export function cloudPublicSlotPage(html) {
  const $ = load(html);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== cloudSpaPublicPage ||
      $("h1").length !== 1 || normal($("h1").text()) !== "Cloud Spa") return null;
  const card = $("div:has(>h3)").filter((_, node) =>
    $(node).children("h3").filter((_, h) => normal($(h).text()) === "En hel dag på Cloud").length === 1);
  if (card.length !== 1) return null;
  const slot = card.children("p").filter((_, node) => /^Slottider:?$/u.test(normal($(node).text())));
  const options = slot.next("div").children("span").toArray().flatMap(node => {
    const text = normal($(node).text());
    const match = /^(\d\d) [-–] (\d\d)$/u.exec(text);
    return match && +match[1] < +match[2] && +match[2] <= 23
      ? [{ start: +match[1] * 60, end: +match[2] * 60 }] : [];
  });
  const friday = card.children("p").toArray().map(node => normal($(node).text())).find(text =>
    /^Fre – lör erbjuds sista slottiden 20 – 23[.]/u.test(text));
  if (slot.length !== 1 || options.length !== 4 || new Set(options.map(x => x.start)).size !== 4) return null;
  const amount = card.find("p").filter((_, node) => normal($(node).text()) === "Fre – lör").next("p").text();
  const price = /^\d{3,4} kr$/u.exec(normal(amount))?.[0];
  const jacuzzi = $("p").toArray().filter(node => normal($(node).text()) === "Dubbla jacuzzis inomhus").length === 1;
  return { options, friday: Boolean(friday), weekendRate: price ? Number.parseInt(price, 10) : null, jacuzzi };
}

const publishedSlots = (menu, date) => [4, 5].includes(weekday(date)) && menu.friday
  ? menu.options.map(x => x.start === 1200 ? { ...x, end: 1380 } : x) : menu.options;

export function parseCloudDatedProduct(html, today, date, menu) {
  if (typeof html !== "string" || html.length > 500000) return null;
  const $ = load(html);
  if ($("title").length !== 1 || normal($("title").text()) !== "Hotell Östersund - Dagaktiviteter") return null;
  const scripts = $("script:not([src])").toArray().flatMap(node =>
    [...$(node).text().matchAll(/ReservationOrder\.OnLoad\((\{[\s\S]*?\})\);/gu)]);
  if (scripts.length !== 1) return null;
  let body;
  try { body = JSON.parse(scripts[0][1]); } catch { return null; }
  if (typeof body.HotelDate !== "string" || body.HotelDate.slice(0, 10) !== today || body.SelectedDate !== date + "T00:00:00" ||
      !Array.isArray(body.ItemGroups) || !Array.isArray(body.Items)) return null;
  const group = body.ItemGroups.filter(x => x?.WareGroupNumber === 39);
  if (group.length !== 1 || group[0].Title !== "Spa") return null;
  const day = weekday(date), weekend = day === 4 || day === 5;
  const sku = weekend ? 1565 : 1327, expected = weekend ? "Dagspa vuxen fre-lör" : "Dagspa vuxen sön-tors";
  const adult = body.Items.filter(x => x?.WareNumber === sku);
  const proper = (row, name) => row?.WareGroupNumber === 39 && row.Title === name &&
    Number.isInteger(row.Price) && row.Price === row.PriceNoDiscount && row.Price >= 100 && row.Price <= 2000 &&
    typeof row.Description === "string" && /\bCloud\b/iu.test(row.Description);
  if (adult.length !== 1 || !proper(adult[0], expected) || !Array.isArray(adult[0].DeliveryHours) ||
      adult[0].DeliveryHours.length > 12) return null;
  const intervals = [];
  const eligible = publishedSlots(menu, date);
  for (const window of adult[0].DeliveryHours) {
    if (window.WareNumber !== sku || window.RuleType !== 28) return null;
    const start = clockStamp.exec(window.From ?? ""), end = clockStamp.exec(window.To ?? "");
    if (!start || !end || start[1] !== date || end[1] !== date) continue;
    const a = +start[2] * 60 + +start[3], b = +end[2] * 60 + +end[3];
    if (eligible.some(x => x.start === a && x.end === b)) {
      if (intervals.some(x => x.start === a)) return null;
      intervals.push({ start: a, end: b, restricted: true, publicBookable: true });
    }
  }
  intervals.sort((a, b) => a.start - b.start);
  const kids = body.Items.filter(x => x?.WareNumber === 1067);
  const child = kids.length === 1 && proper(kids[0], "Dagspa barn") &&
    /\bbarn mellan 5-14 år [(]barn under 5 år går in gratis[)]/u.test(normal(kids[0].Description))
    ? kids[0].Price : null;
  return { intervals, weekendRate: weekend && adult[0].Price === menu.weekendRate ? menu.weekendRate : null, child };
}
const ownGroup = group => {
  if (group.label !== title || group.validFrom !== group.validTo || !URL.canParse(group.source?.url ?? "")) return false;
  const url = new URL(group.source.url);
  return url.origin === extras.origin && url.pathname === extras.pathname && url.href === product(group.validFrom);
};

export async function collectCloudSpaDatedSessions(section, prior, fetchOfficial, trySource, checkedAt, today) {
  if (section.id !== facility) return;
  const menu = await trySource(cloudSpaPublicPage, async () => cloudPublicSlotPage(await fetchOfficial(cloudSpaPublicPage)));
  const old = prior?.hours?.filter(ownGroup) ?? [];
  const dates = Array.from({ length: 8 }, (_, index) => addDays(today, index));
  const results = menu ? await Promise.all(dates.map(async date => [date, await trySource(product(date), async () =>
    parseCloudDatedProduct(await fetchOfficial(product(date)), today, date, menu))])) : [];
  const todayData = results[0]?.[1];
  const retained = menu === null || todayData ? [] : old.filter(x => x.validFrom === today).flatMap(group => {
    if (menu === undefined) return [group];
    const day = weekday(today), allowed = publishedSlots(menu, today);
    const intervals = (group.week[day] ?? []).filter(window =>
      allowed.some(slot => slot.start === window.start && slot.end === window.end));
    const week = emptyWeek();
    week[day] = intervals;
    return intervals.length ? [{ ...group, week }] : [];
  });
  const own = results.flatMap(([date, data]) => {
    if (data === undefined) return date === today ? [] : old.filter(item => item.validFrom === date);
    if (!data?.intervals.length) return [];
    const week = emptyWeek();
    week[weekday(date)] = data.intervals;
    return [{ ...makeGroup({ label: title, kind: "swim" }, week, { url: product(date), checkedAt }),
      validFrom: date, validTo: date, facilityOnly: true, bookingSlots: true }];
  });
  section.hours = section.hours.filter(item => !ownGroup(item));
  const verified = [...retained, ...own, ...(menu === undefined ? old.filter(x => x.validFrom !== today && dates.includes(x.validFrom)) : [])];
  section.hours.push(...verified);
  if (verified.length) section.sources.hours = {
    url: cloudSpaPublicPage, checkedAt: verified.map(x => x.source.checkedAt).sort().at(-1),
  };
  const notes = (section.visit?.notes ?? []).filter(x => !x.startsWith(weekendPrefix) && !x.startsWith(childPrefix));
  const links = (section.visit?.links ?? []).filter(x => x.title !== "Officiell pris- och passöversikt på Cloud Spa");
  const weekend = results.find(([, row]) => row?.weekendRate)?.[1]?.weekendRate;
  const child = results.find(([, row]) => row?.child)?.[1]?.child;
  const interrupted = menu === undefined || results.some(([, row]) => row === undefined);
  const knownLink = prior?.visit?.links.some(x => x.url === cloudSpaPublicPage && x.title === "Officiell pris- och passöversikt på Cloud Spa");
  const oldNote = prefix => interrupted && knownLink && prior.visit.notes.find(x => x.startsWith(prefix));
  const w = weekend ? weekendPrefix + " " + weekend + " kr enligt operatören." : oldNote(weekendPrefix);
  const c = child ? childPrefix + " " + child + " kr för barn 5–14 år. Barn under 5 år går in gratis." : oldNote(childPrefix);
  if (w) notes.push(w);
  if (c) notes.push(c);
  if (w || c) links.push({ title: "Officiell pris- och passöversikt på Cloud Spa", url: cloudSpaPublicPage });
  if (section.visit || notes.length || links.length) section.visit = { notes, links };
  const name = "Jacuzzier inomhus";
  section.pools = section.pools.filter(x => x.name !== name);
  if (menu?.jacuzzi || menu === undefined && prior?.pools?.some(x => x.name === name && x.quantity === 2)) {
    section.pools.push({ name, kind: "leisure", quantity: 2 });
  }
}
