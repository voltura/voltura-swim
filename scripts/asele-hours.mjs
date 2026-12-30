import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";
import { addOverride, bookingHidden, clockRanges, emptyWeek, isoWeekStart, lines, makeGroup } from "./swedish-timetable.mjs";
import { parseSeason } from "./swedish-spa-season.mjs";

const page = "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/simhall/";
const poster = "https://www.asele.se/media/jxvp2tbn/julens-oppettider-simhallen.png?width=640&height=905&format=webp&v=1dd910ef634ad80";
const digest = "8ef6aaf8a2c1ce237bf16b1536104f85fb9888cd0b1191d69310235076f3af0a";
const first = "2026-12-21", last = "2027-01-08";
const holidayOpen = new Set(["2026-12-21", "2026-12-22", "2026-12-28", "2026-12-29", "2026-12-30",
  "2027-01-04", "2027-01-05", "2027-01-07", "2027-01-08"]);

function linked($, today) {
  if (today < "2026-12-01" || today > last || $("link[rel=canonical]").attr("href") !== page ||
      normal($("main h1").text()) !== "Simhall" || $("meta[http-equiv=refresh i]").length) return false;
  const image = $("main .article__text .rte-block h2").filter((_, node) =>
    normal($(node).text()) === "Jullovets öppettider").next("img.rte-image");
  return image.length === 1 && !image.closest(bookingHidden).length && URL.parse(image.attr("src"), page)?.href === poster;
}

export async function verifyAselePoster(html, today, fetchOfficial, trySource) {
  if (!linked(load(html), today)) return;
  return trySource(poster, async () => {
    const bytes = await fetchOfficial(poster, "bytes");
    if (bytes?.byteLength !== 84_714 || createHash("sha256").update(bytes).digest("hex") !== digest) {
      throw new Error("Unreviewed Åsele Christmas timetable");
    }
    return true;
  });
}

// The poster ends on Friday 8 January. The ordinary programme explicitly
// starts in ISO week 2. Do not fill the weekend between the two editions.
export function parseAsele($, venue, source, today, verified, previous) {
  const title = $("main .article__text h3").filter((_, node) =>
    /^Ordinarie öppettider från v\.\d{1,2} 20\d{2}:$/u.test(normal($(node).text())) && !$(node).closest(bookingHidden).length);
  if (!title.length && !previous?.hours?.length && !linked($, today)) return parseSeason($, venue, source, today);
  const day = normal(title.text()).match(/^Ordinarie öppettider från v\.(\d{1,2}) (20\d{2}):$/u);
  const period = day && isoWeekStart(Number(day[2]), Number(day[1]));
  const content = title.next("p");
  const rows = lines($, content.clone().find(bookingHidden).remove().end());
  const prefixes = ["Måndag: Allmänhetens bad kl. ", "Motionssim från 16 år kl. ", "Onsdag: Allmänhetens bad kl. ",
    "Motionssim från 16 år kl. ", "Fredag: Plask och lek för föräldralediga med barn kl. ", "Allmänhetens bad kl. ",
    "Lördag: Allmänhetens bad kl. "];
  if (source.url !== page || $("link[rel=canonical]").attr("href") !== page || normal($("main h1").text()) !== "Simhall" ||
      !day || Number(day[1]) < 1 || Number(day[1]) > 52 || title.length !== 1 || content.closest(bookingHidden).length ||
      rows.length !== prefixes.length || !rows.every((row, i) => row.startsWith(prefixes[i]) &&
        /^\d\d:\d\d[-–]\d\d:\d\d\.?$/u.test(row.slice(prefixes[i].length)))) throw Error("Incomplete Åsele public programme");
  const times = rows.map(row => clockRanges(row.replace(/\.$/u, ""))[0]);
  for (const i of [1, 3, 5]) {
    if (times[i].start < times[i - 1].end) throw Error("Overlapping Åsele sessions");
  }
  for (const i of [1, 3]) Object.assign(times[i], { restricted: true, note: "Motionssim från 16 år." });
  Object.assign(times[4], { restricted: true, note: "Plask och lek för föräldralediga med barn." });
  const week = [times.slice(0, 2), null, times.slice(2, 4), null, times.slice(4, 6), [times[6]], null];
  const hours = [{ ...makeGroup({ label: "Simhall", kind: "swim" }, week, source), validFrom: period }];
  const exceptions = [];
  if (today <= last && period === "2027-01-11") {
    if (verified !== true || !linked($, today)) throw Error("Unverified Åsele Christmas timetable");
    const holiday = { ...makeGroup({ label: "Jullov", kind: "swim" }, emptyWeek(),
      { url: poster, checkedAt: source.checkedAt }), validFrom: first, validTo: last };
    hours.unshift(holiday);
    for (let date = first; date <= last; date = addDays(date, 1)) {
      addOverride(exceptions, holiday, date, holidayOpen.has(date) ? [{ start: 600, end: 840 }] : []);
    }
  }
  return { hours, exceptions };
}
