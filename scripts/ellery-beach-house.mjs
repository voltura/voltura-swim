import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, makeGroup } from "./swedish-timetable.mjs";

// Ellery Beach House, Coco Beach Club (ellerybeachhouse.com/beach-club/).
// The Indoor Pool is the year-round swim programme. Its precise hours are in
// the beach-club FAQ: Sunday–Thursday 08.00–23.00 and Friday–Saturday
// 08.00–00.00 (to midnight). clockRanges cannot express a 00:00 end, so this
// parser maps a 00:00 end to 24:00 explicitly. The other pools (Pink Roof,
// Courtyard, outdoor pool, havsbastu) have their own hours on the same page
// and are not wired as separate programmes.
function textLines($, selector) {
  return $(selector).toArray().flatMap(element => {
    const copy = $(element).clone();
    copy.find("br").replaceWith("\n");
    copy.find("p,li,h2,h3").each((_, child) => { $(child).prepend("\n"); $(child).append("\n"); });
    return copy.text().split("\n").map(normal).filter(Boolean);
  });
}

const dayRange = /^(Söndag–torsdag|Fredag–lördag):\s*(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/u;

export const cocoPass = "https://booking.ellerybeachhouse.com/extras/9979b0cb-70e4-4a4f-9c43-d6ba1a4712ff?channelId=fc8167b5-1656-4caf-9602-66175f123f57&langId=1";
export const cocoDayPage = "https://www.ellerybeachhouse.com/beach-club/day-passes/";
const cocoCanonical = "https://booking.ellerybeachhouse.com/sv/extras/9979b0cb-70e4-4a4f-9c43-d6ba1a4712ff";

function canon($, url) {
  return $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
}

function publicCocoHours($, venue, source, landing) {
  const identity = /^COCO ENTRÉ fr\. \d{3,4} kr$/u;
  if (source.url !== cocoPass || !venue.reservationOnly || !landing || !canon($, cocoCanonical) ||
      !canon(landing, cocoDayPage) || !identity.test(normal($("h1").text())) || $("h1").length !== 1 ||
      normal(landing("main h1").text()) !== "Dagspa i Stockholm på Coco Beach Club") {
    throw new Error("Unrecognized exact public Coco Entré product");
  }
  const offer = landing("main a[href]").toArray().some(x => !landing(x).closest(bookingHidden).length &&
    landing(x).attr("href") === cocoPass && normal(landing(x).text()) === "Boka Dagsentré");
  const daily = landing("main .fusion-text p").toArray().some(x => !landing(x).closest(bookingHidden).length &&
    normal(landing(x).text()).startsWith("Coco Day Pass kan bokas alla dagar, begränsat antal platser per dag."));
  const schema = $('script[type="application/ld+json"]').toArray().flatMap(x => {
    try { return [JSON.parse($(x).text())]; } catch { return []; }
  });
  const products = schema.filter(item => item?.["@type"] === "Product");
  const business = schema.filter(item => item?.["@type"] === "LodgingBusiness");
  if (!offer || !daily || products.length !== 1 || products[0].name !== normal($("h1").text()) ||
      business.length !== 1 || business[0].name !== "Ellery Beach House" ||
      business[0].url !== cocoPass.split("?")[0] || typeof products[0].description !== "string") {
    throw new Error("Missing linked Coco public day-pass scope");
  }
  const matches = [...products[0].description.matchAll(/^<B>ENTRÉ (MORNING|DAY|EVENING)\s*<\/B>\s*\r?\n• Beach Club access kl\. (\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2})\s*$/gmu)];
  const rows = matches.map(([, title, times]) => [title, clockRanges(times)?.[0]]);
  if (rows.map(([title]) => title).join(",") !== "MORNING,DAY,EVENING" ||
      rows.some(([, interval], index) => !interval || index > 0 && interval.start < rows[index - 1][1].end)) {
    throw new Error("Incomplete or conflicting Coco public day-pass times");
  }
  const intervals = rows.map(([, interval]) => ({ ...interval, restricted: true, publicBookable: true }));
  return { hours: [makeGroup(venue.groups[0], Array.from({ length: 7 }, () => intervals), source)] };
}

export function parseElleryBeachHouse($, venue, source, _today, landing) {
  if (venue.hoursCalendarUrl === cocoDayPage) return publicCocoHours($, venue, source, landing);
  const rows = textLines($, $("body"));
  // "Indoor Pool" appears twice: once in the pool list (with a single
  // "Alla dagar" line) and once in the FAQ (with the precise Sunday–Thursday /
  // Friday–Saturday split). Use the FAQ occurrence.
  const ranges = rows.flatMap((row, index) => row === "Indoor Pool"
    ? rows.slice(index + 1, index + 4).map(next => next.match(dayRange)).filter(Boolean) : []);
  if (ranges.length !== 2) throw new Error("Missing Ellery Beach House Indoor Pool hours");
  const week = Array.from({ length: 7 }, () => []);
  for (const [, days, startHour, startMinute, endHour, endMinute] of ranges) {
    const start = Number(startHour) * 60 + Number(startMinute);
    let end = Number(endHour) * 60 + Number(endMinute);
    if (end === 0) end = 1440;
    if (!(start < end && end <= 1440)) throw new Error("Invalid Ellery Beach House pool hours");
    const covered = days === "Söndag–torsdag" ? [6, 0, 1, 2, 3] : [4, 5];
    for (const day of covered) week[day] = [{ start, end }];
  }
  if (week.some(day => !day.length)) throw new Error("Incomplete Ellery Beach House pool hours");
  const spec = venue.groups[0];
  return { hours: [{ label: spec.label, kind: spec.kind, week, source, notes: [] }] };
}
