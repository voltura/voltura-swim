import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { bookingHidden, emptyWeek } from "./swedish-timetable.mjs";
import { addDays, weekday } from "../src/availability.ts";

const page = "https://gullringenssimhall.eu/om";
export const gullringenHolidayImage = "https://impro.usercontent.one/appid/oneComWsb/domain/gullringenssimhall.eu/media/gullringenssimhall.eu/onewebmedia/Jul%20och%20ny%C3%A5r_v1.jpg?etag=W%2F%2214ee51-1a265b35408%22&sourceContentType=image%2Fjpeg&rotate=270&ignoreAspectRatio&resize=583%2B437&extract=14%2B40%2B569%2B389&quality=85";
const hash = "34e5918a1afb6276ce736a409d1648c283d6d85bf82883cf6c1d833ef4ca3486";
const revised = "https://impro.usercontent.one/appid/oneComWsb/domain/gullringenssimhall.eu/media/gullringenssimhall.eu/onewebmedia/20261223_075941_v1.jpg?etag=W%2F%2218bbd5-1a2a1b5adc0%22&sourceContentType=image%2Fjpeg&rotate=270&ignoreAspectRatio&resize=569%2B427&extract=0%2B37%2B569%2B389&quality=85";
const revisedHash = "aa2959ed5a14c86f66e68e49d3e93c30d9419559abdfaa1ef8cffcb65158d0c7";
const firstReview = "2026-12-01", last = "2027-01-16";
const dates = ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"];
const label = "Simhall", title = "Jul- och nyårsöppettider";
const note = "Jul- och nyårsöppettiderna 14 december–16 januari finns i simhallens bildschema. Ordinarie tider och aktiviteter återkommer vecka 3.";
export const gullringenOrdinaryResume = "2027-01-18";
// The poster repeats the "Vecka 51" heading over the next block. The
// named holidays are explicit, but omit that block's unnamed open dates.
// These published hall windows are not water hours or last admission.
const hallNotes = [
  ["2026-12-19", "Simhallens öppettider 14–19 december: mån 14–19, tis 08–20, ons 09–20, tors–fre 09–19, lör 09–13."],
  ["2027-01-02", "Simhallens öppettider 28 december–2 januari: mån 14–19, tis 08–13, ons 09–15, lör 09–13."],
  ["2027-01-09", "Simhallens öppettider 4–9 januari: mån 13–19, tis 08–15, tors–fre 09–19, lör 09–13."],
  ["2027-01-16", "Simhallens öppettider 11–16 januari: mån 14–19, tis 08–20, ons 09–20, tors–fre 09–19, lör 09–13."],
];
const definedHoliday = h => h.source?.url === revised ||
  h.source?.url === gullringenHolidayImage && h.validFrom === h.validTo && dates.includes(h.validFrom);

function edition($) {
  const img = $("img[src]").filter((_, x) => [gullringenHolidayImage, revised].includes($(x).attr("src")) &&
    !$(x).closest(bookingHidden).length);
  if (img.length !== 1) return;
  const url = img.attr("src");
  const stamp = url === revised ? "21" : "15";
  if ($("p").filter((_, x) => normal($(x).text()) === "Hemsidan uppdaterades " + stamp + " December 2026" &&
      !$(x).closest(bookingHidden).length).length !== 1) return;
  return url;
}

// The replacement corrects week 52 and explicitly restarts normal
// activities in week 3. The handwritten end time on 30 December is
// ambiguous. Leave that day, and the unlisted Sundays, unconfirmed.
export function gullringenRevisedHours(source, today) {
  const ordinary = [[14, 19], [8, 20], [9, 20], [9, 19], [9, 19], [9, 13]];
  return [
    ["2026-12-14", ordinary],
    ["2026-12-21", [[14, 19], [8, 20], [9, 13], [], [], []]],
    ["2026-12-28", [[14, 19], [8, 20], null, [], [], [9, 13]]],
    ["2027-01-04", [[13, 19], [8, 15], [], [9, 19], [9, 19], [9, 13]]],
    ["2027-01-11", ordinary],
  ].flatMap(([validFrom, rows]) => {
    const validTo = addDays(validFrom, 5);
    if (validTo < today) return [];
    const week = [...rows, null].map(range => {
      if (!range?.length) return range;
      const [start, end] = range.map(hour => hour * 60);
      return [{ start, end: end - 30 }];
    });
    return [{ label, kind: "swim", facilityOnly: true, source, validFrom, validTo, week,
      notes: ["Simhallen stänger 30 minuter efter badtidens slut."] }];
  });
}

export function gullringenReviewedOrdinary($, url) {
  const heading = $("p,h2,h3,h4").filter((_, x) => /^Ordinarie (?:Öppettider|Öppertider)$/iu.test(normal($(x).text())));
  if (!heading.length) return undefined;
  if (heading.length !== 1 || url !== page || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== page ||
    $("h1,h2,h3").filter((_, x) => normal($(x).text()) === "Välkomna till Gullringens Simhall").length !== 1 ||
    !edition($)) {
    throw Error("Missing Gullringen reviewed ordinary edition");
  }
  return heading[0];
}

export async function fetchGullringenOpening(url, fetchOfficial) {
  const html = await fetchOfficial(url);
  const $ = load(html);
  if (gullringenReviewedOrdinary($, url)) verifyGullringenHolidayImage(html, await fetchOfficial(edition($), "bytes"));
  return html;
}

export function verifyGullringenHolidayImage(html, bytes) {
  const $ = load(html);
  const heading = $("h1,h2,h3").filter((_, x) => normal($(x).text()) === "Välkomna till Gullringens Simhall");
  const asset = edition($);
  const updated = asset === revised;
  if (heading.length !== 1 || !asset || bytes?.byteLength !== (updated ? 27_800 : 29_364) ||
      createHash("sha256").update(bytes).digest("hex") !== (updated ? revisedHash : hash) ||
      updated && !$("p").toArray().some(x => normal($(x).text()) === "Gå upp ur bassängen senast 30 minuter innan stängning")) {
    throw new Error("Unreviewed Gullringen holiday image");
  }
}

export async function collectGullringenHoliday(section, previous, today, stamp, fetchOfficial, trySource) {
  if (section.id !== "gullringens-simhall") return;
  const old = previous?.hours.filter(h=>definedHoliday(h)&&h.validTo>=today) ?? [];
  const oldNote = previous?.visit?.notes.includes(note);
  section.hours = section.hours.filter(h=>!definedHoliday(h));
  if ([gullringenHolidayImage, revised].includes(section.closure?.url)) delete section.closure;
  const knownNotes = new Set([note, ...hallNotes.map(([, text]) => text)]);
  const notes = (section.visit?.notes ?? []).filter(value => !knownNotes.has(value));
  const links = (section.visit?.links ?? []).filter(value=>value.title!==title);
  if (today < firstReview || today > last) {
    if (section.visit) section.visit = { notes, links };
    return;
  }
  const reviewed = await trySource(page, async () => {
    const html = await fetchOfficial(page);
    // Check that the exact asset is still linked before downloading it.
    const $ = load(html);
    const asset = edition($);
    if (!asset || !gullringenReviewedOrdinary($, page)) {
      throw new Error("Missing Gullringen holiday image");
    }
    verifyGullringenHolidayImage(html, await fetchOfficial(asset,"bytes"));
    return asset;
  });
  const source = {url:reviewed,checkedAt:stamp};
  const hours = reviewed === revised ? gullringenRevisedHours(source, today) : reviewed ? dates.filter(date => date >= today).map(date => ({
    label, kind: "swim", validFrom: date, validTo: date, week: emptyWeek().map(() => []), source, notes: [],
  })) : old;
  if (reviewed || oldNote) {
    const published = reviewed === revised ? [] : hallNotes.filter(([until, text]) => until >= today && (reviewed || previous?.visit?.notes.includes(text)))
      .map(([, text]) => text);
    section.visit = {notes:[...notes,note,...published],links:[...links,{url:page,title}]};
  }
  section.hours.push(...hours);
  const closed = hours.find(h => h.kind === "swim" && h.validFrom <= today && h.validTo >= today && h.week[weekday(today)]?.length === 0);
  if (closed) {
    section.closure = {from:today,to:today,text:"Stängt enligt simhallens jul- och nyårsschema",url:closed.source.url};
    section.sources.hours = closed.source;
  }
}
