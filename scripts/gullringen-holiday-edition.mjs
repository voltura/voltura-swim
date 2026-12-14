import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { emptyWeek } from "./swedish-timetable.mjs";

const page = "https://gullringenssimhall.eu/om";
export const gullringenHolidayImage = "https://impro.usercontent.one/appid/oneComWsb/domain/gullringenssimhall.eu/media/gullringenssimhall.eu/onewebmedia/Jul%20och%20ny%C3%A5r_v1.jpg?etag=W%2F%2214ee51-1a265b35408%22&sourceContentType=image%2Fjpeg&rotate=270&ignoreAspectRatio&resize=583%2B437&extract=14%2B40%2B569%2B389&quality=85";
const hash = "34e5918a1afb6276ce736a409d1648c283d6d85bf82883cf6c1d833ef4ca3486";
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
const definedHoliday = h => h.source?.url === gullringenHolidayImage && h.validFrom === h.validTo && dates.includes(h.validFrom);

export function gullringenReviewedOrdinary($, url) {
  const heading = $("p,h2,h3,h4").filter((_, x) => /^Ordinarie (?:Öppettider|Öppertider)$/iu.test(normal($(x).text())));
  if (!heading.length) return undefined;
  if (heading.length !== 1 || url !== page || $("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== page ||
    $("h1,h2,h3").filter((_, x) => normal($(x).text()) === "Välkomna till Gullringens Simhall").length !== 1 ||
    !$("img[src]").toArray().some(x => $(x).attr("src") === gullringenHolidayImage) ||
    !$("p").toArray().some(x => normal($(x).text()) === "Hemsidan uppdaterades 10 December 2026")) {
    throw Error("Missing Gullringen reviewed ordinary edition");
  }
  return heading[0];
}

export async function fetchGullringenOpening(url, fetchOfficial) {
  const html = await fetchOfficial(url);
  const $ = load(html);
  if (gullringenReviewedOrdinary($, url)) verifyGullringenHolidayImage(html, await fetchOfficial(gullringenHolidayImage, "bytes"));
  return html;
}

export function verifyGullringenHolidayImage(html, bytes) {
  const $ = load(html);
  const heading = $("h1,h2,h3").filter((_, x) => normal($(x).text()) === "Välkomna till Gullringens Simhall");
  const image = $("img[src]").filter((_, x) => $(x).attr("src") === gullringenHolidayImage);
  if (heading.length !== 1 || image.length !== 1 || bytes?.byteLength !== 29_364 ||
      createHash("sha256").update(bytes).digest("hex") !== hash) {
    throw new Error("Unreviewed Gullringen holiday image");
  }
}

export async function collectGullringenHoliday(section, previous, today, stamp, fetchOfficial, trySource) {
  if (section.id !== "gullringens-simhall") return;
  const old = previous?.hours.filter(h=>definedHoliday(h)&&h.validFrom>=today) ?? [];
  const oldNote = previous?.visit?.notes.includes(note);
  section.hours = section.hours.filter(h=>!definedHoliday(h));
  if (section.closure?.url === gullringenHolidayImage) delete section.closure;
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
    if (!$("img[src]").toArray().some(x=>$(x).attr("src")===gullringenHolidayImage)) {
      throw new Error("Missing Gullringen holiday image");
    }
    verifyGullringenHolidayImage(html, await fetchOfficial(gullringenHolidayImage,"bytes"));
    return true;
  });
  const source = {url:gullringenHolidayImage,checkedAt:stamp};
  const hours = reviewed ? dates.filter(date => date >= today).map(date => ({
    label, kind: "swim", validFrom: date, validTo: date, week: emptyWeek().map(() => []), source, notes: [],
  })) : old;
  if (reviewed || oldNote) {
    const published = hallNotes.filter(([until, text]) => until >= today && (reviewed || previous?.visit?.notes.includes(text)))
      .map(([, text]) => text);
    section.visit = {notes:[...notes,note,...published],links:[...links,{url:page,title}]};
  }
  section.hours.push(...hours);
  const closed = hours.find(h => h.kind === "swim" && h.validFrom === today);
  if (closed) {
    section.closure = {from:today,to:today,text:"Stängt enligt simhallens jul- och nyårsschema",url:gullringenHolidayImage};
    section.sources.hours = closed.source;
  }
}
