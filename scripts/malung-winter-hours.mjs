import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { bookingHidden } from "./swedish-timetable.mjs";

const page = "https://malung-salen.se/kultur-och-fritid/simhallen";
const posters = [
  ["https://malung-salen.se/images/200.7fbe442f1a298512691f3e/1797866637367/Bass%C3%A4ngtider%20m%C3%A5n-ons%20utan%20simskola.jpg",
    "9235121565fea1b30b59e21df5455cbf0dc23b55e5a33927e6b23cc77c4dbb90"],
  ["https://malung-salen.se/images/200.38e8b5fa1a0421c38b97b93/1787839678053/Bass%C3%A4ngtider%20tors-s%C3%B6n%20HT%2026.jpg",
    "e8ac69d2435b239285d8bd2d6a28c837fa87fa8ffbfda15e51e3ab7b54a9684b"],
];
const through = "2027-01-17"; // Sunday of ISO week 2, the last advertised week.

function linked($, today) {
  const title = $("main h2#h-Bassangtiderv522");
  const block = title.closest(".sv-text-portlet").nextAll();
  const images = block.filter(".sv-image-portlet").children("img[src]");
  const canonical = $("link[rel=canonical]");
  return today >= "2026-12-29" && today <= through &&
    canonical.length === 1 && URL.parse(canonical.attr("href"), page)?.href === page &&
    normal($("main h1").text()) === "Simhallen" &&
    $("meta[name='rek:moddate']").attr("content") === "2026-12-29T12:44:17.000Z" &&
    title.length === 1 && !title.closest(bookingHidden).length && normal(title.text()) === "Bassängtider v.52-2" &&
    normal(block.first().text()) === "Under loven kan avvikelser i bassängtiderna förekomma." &&
    images.length === posters.length && posters.every(([url], index) =>
      !images.eq(index).closest(bookingHidden).length && URL.parse(images.eq(index).attr("src"), page)?.href === url);
}

export async function verifyMalungPosters(html, today, fetchOfficial, trySource) {
  if (!linked(load(html), today)) return;
  for (const [url, digest] of posters) {
    const verified = await trySource(url, async () => {
      const bytes = await fetchOfficial(url, "bytes");
      if (createHash("sha256").update(bytes).digest("hex") !== digest) throw Error("Changed Malung swimming timetable");
      return true;
    });
    if (!verified) return false;
  }
  return true;
}

// The day headings give public opening times. Lane assignments, school
// lessons and the separate relaxation timetable do not set these times.
// Every day up to 6 January has an exact override in the HTML calendar.
export function malungWinterWeek($, today, source, table, verified, previous) {
  const [group] = table.hours;
  if (verified !== true || source.url !== page || !linked($, today)) {
    if (today > group.validTo || previous?.hours.some(item => item.source.url === page &&
      item.validTo === through && item.validTo >= today)) {
      throw Error("Unverified Malung winter swimming posters");
    }
    return table;
  }
  const split = () => [{ start: 360, end: 540 }, { start: 900, end: 1200 }];
  group.week = [[{ start: 600, end: 1200 }], split(), [], split(),
    [{ start: 600, end: 1140 }], [{ start: 540, end: 900 }], [{ start: 540, end: 900 }]];
  group.validTo = through;
  return table;
}
