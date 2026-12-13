import { load } from "cheerio";
import { getDocumentProxy } from "unpdf";
import { lines, makeGroup } from "./swedish-timetable.mjs";

export const campRipanAdmissionPage = "https://ripan.se/spa/oppettider/";
const root = "https://ripan.se/wp-content/uploads/2026/";
const editions = [
  { url: root + "11/A4_Oppettider_Host_2_2026_WEBB.pdf", from: "2026-11-02", to: "2026-12-13",
    printed: "november2–december13", heading: 452, left: 315, right: 429,
    rows: [["sön–tors/sun–thu", 20], ["barn/children", 37], ["fre–lör/fri–sat", 63], ["barn/children", 79]],
    groups: [0, 0, 0, 0, 2, 2, 0], children: [1, 1, 1, 1, 3, 3, 1] },
  { url: root + "12/A4_Oppettider_Vinter_2026_2027_WEBB.pdf", from: "2026-12-14", to: "2027-03-14",
    printed: "december142026–march142027", heading: 384, left: 319, right: 447,
    rows: [["dagligen/daily", 23], ["barn/children", 42]],
    groups: Array(7).fill(0), children: Array(7).fill(1) },
];
const compact = value => value.replace(/\s+/gu, "").toLowerCase();
const clock = /^(\d{2})\.(\d{2})–(\d{2})\.(\d{2})$/u;
const one = (items, condition, message) => {
  const matches = items.filter(condition);
  if (matches.length !== 1) throw Error(message);
  return matches[0];
};

export function campRipanPdfWeek(items, url) {
  const edition = editions.find(item => item.url === url);
  if (!edition) throw Error("Unreviewed Camp Ripan PDF edition");
  const contents = items.filter(item => item.str?.trim()).map(i => ({ text: compact(i.str), x: i.transform[4], y: i.transform[5] }));
  one(contents, row => row.y > 580 && row.text === edition.printed, "Missing Camp Ripan printed dates");
  const heading = one(contents, row => row.text === "auroraspa" && Math.abs(row.x - edition.left) <= 3 &&
    Math.abs(row.y - edition.heading) <= 3, "Missing Camp Ripan spa column");
  const intervals = edition.rows.map(([label, distance]) => {
    const line = one(contents, row => Math.abs(row.x - heading.x) <= 3 && Math.abs(heading.y - row.y - distance) <= 3 &&
      row.text === label, "Unrecognized Camp Ripan spa row: " + label);
    const time = one(contents, row => Math.abs(row.x - edition.right) <= 5 && Math.abs(row.y - line.y) <= 3 && clock.test(row.text),
      "Missing or ambiguous Camp Ripan spa time: " + label);
    const [, sh, sm, eh, em] = time.text.match(clock).map(Number);
    const start = sh * 60 + sm, end = eh * 60 + em;
    if (sh > 23 || eh > 23 || sm > 59 || em > 59 || start >= end) throw Error("Invalid Camp Ripan spa time");
    return { start, end };
  });
  const week = edition.groups.map(index => [intervals[index]]);
  const childWeek = edition.children.map(index => intervals[index]);
  if (childWeek.some((period, day) => period.start < week[day][0].start || period.end > week[day][0].end)) {
    throw Error("Camp Ripan child times fall outside the spa day");
  }
  return { week, childWeek, from: edition.from, to: edition.to, url };
}

async function pdfWeek(bytes, url) {
  if (!(bytes instanceof Uint8Array) || bytes.length > 4_000_000 ||
    new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw Error("Unexpected Camp Ripan PDF response");
  const pdf = await getDocumentProxy(bytes);
  try {
    if (pdf.numPages !== 1) throw Error("Unrecognized Camp Ripan document");
    const page = await pdf.getPage(1);
    const { items } = await page.getTextContent();
    return campRipanPdfWeek(items, url);
  } finally { await pdf.loadingTask.destroy(); }
}

export async function fetchCampRipanHours(url, today, fetchOfficial) {
  if (url !== campRipanAdmissionPage) throw Error("Wrong Camp Ripan admission source");
  const active = editions.filter(edition => edition.to >= today);
  const html = await fetchOfficial(url);
  const $ = load(html);
  if ($('link[rel="canonical"]').attr("href") !== url ||
      !lines($, $("main h3")).includes("Pris för icke boende gäster") ||
      !lines($, $("main p")).some(line => / annars är det drop-in i mån av plats som gäller[.]/u.test(line))) {
    throw Error("Missing Camp Ripan public day admission");
  }
  const schedules = await Promise.all(active.map(async edition => pdfWeek(await fetchOfficial(edition.url, "bytes"), edition.url)));
  return { schedules };
}

export function parseCampRipanSpaHours(published, venue, source, today) {
  const formatClock = value => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  const active = published.schedules?.filter(schedule => schedule.to >= today) ?? [];
  const hours = active.map(({ from, to, week, childWeek, url }) => {
    const notes = [...new Set(childWeek.map(({ start, end }) => `${formatClock(start)}–${formatClock(end)}`))];
    return { ...makeGroup(venue.groups[0], week, { ...source, url }), validFrom: from, validTo: to,
      notes: ["Barntid: " + notes.join(" / ") + ". Förbokning rekommenderas. Drop-in i mån av plats."] };
  });
  return { hours, reservationOnly: false, hoursSource: hours.find(group => group.validFrom <= today)?.source ??
    hours[0]?.source ?? { ...source, checkedAt: "" } };
}
