import { load } from "cheerio";
import { extractText } from "unpdf";
import { addOverride, clockRanges, dateOf } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const archive = "https://flen.se/kommun--politik/kommuntidning-glimten";
const title = "Jul- och nyårsöppet i simhallen";
const knownClosures = new Map([
  ["julafton och juldagen", [[12, 24], [12, 25]]],
  ["nyårsafton och nyårsdagen", [[12, 31], [1, 1]]],
]);
const documentUrl = value => {
  if (!value || !URL.canParse(value, archive)) return;
  const url = new URL(value, archive);
  if (url.origin === new URL(archive).origin && !url.search && !url.hash &&
      url.pathname.startsWith("/download/") && url.pathname.toLowerCase().endsWith(".pdf")) return url.href;
};

export function flenHolidayDocument(html, year) {
  const $ = load(html);
  if (normal($("main h1").text()) !== "Kommuntidning Glimten") throw new Error("Unrecognized Glimten archive");
  const edition = new RegExp("^Nr 4 [-–] " + year + "$", "u");
  const links = $("main a[href]").toArray().filter(node => edition.test(normal($(node).text())));
  const matches = [...new Set(links.map(node => documentUrl($(node).attr("href"))))];
  if (matches.length !== 1 || !matches[0]) throw new Error("Missing exact Glimten winter issue");
  return matches[0];
}

export function flenHolidayDates(pages, year) {
  const found = pages.flatMap((page, index) => {
    const lines = page.split("\n").map(normal);
    return lines.flatMap((line, at) => line === title ? [{ lines: lines.slice(at + 1), page: index + 1 }] : []);
  });
  if (found.length !== 1) throw new Error("Missing Glimten swim holiday schedule");
  const { lines, page } = found[0];
  const dates = new Map();
  for (const line of lines) {
    const parts = line.match(/^([^:]+):\s*[.\s]*(kl[.]?\s+.+|stängt)$/iu);
    if (!parts) {
      if (/^(?:\d{1,2}\s+(?:december|januari)|Julafton\b|Nyårsafton\b)/iu.test(line)) {
        throw new Error("Unrecognized dated Flens holiday row");
      }
      break;
    }
    const label = parts[1].toLowerCase();
    const intervals = clockRanges(parts[2]);
    if (!intervals || intervals.length > 1) throw new Error("Ambiguous Flens holiday time");
    const paired = knownClosures.get(label);
    const matches = paired?.map(([month, day]) => dateOf(day + "/" + month, year + "-12-01", year + (month === 1 ? 1 : 0)))
      ?? [dateOf(label, year + "-12-01", year + (label.includes("januari") ? 1 : 0))];
    for (const day of matches) {
      if (!day || dates.has(day) || day < year + "-12-15" || day > (year + 1) + "-01-10" ||
          paired && intervals.length) throw new Error("Invalid Flens holiday schedule scope");
      dates.set(day, intervals);
    }
  }
  if (dates.size < 5 || !dates.has((year + 1) + "-01-06") || ![...dates.values()].some(intervals => intervals.length)) {
    throw new Error("Incomplete Flens holiday schedule");
  }
  return { page, dates };
}

export async function collectFlenHolidayHours(section, previous, html, today, stamp, fetchOfficial, trySource) {
  const monthDay = today.slice(5);
  const year = Number(today.slice(0, 4)) - (monthDay <= "01-10" ? 1 : 0);
  if (monthDay > "01-10" && monthDay < "11-20") return;
  const [leisure, lap, entry] = section.hours;
  if (leisure?.label !== "Allmänt bad" || lap?.label !== "Motionssim" || entry?.kind !== "entry") return;
  const opening = html && load(html);
  const text = opening && normal(opening("main").text());
  const lead = Number(text && text.match(/Kassan stänger alltid (\d{1,2}) min innan badtidens slut/iu)?.[1]);
  const prior = previous?.sources.status;
  const keepsCurrentEdition = prior?.url && URL.canParse(prior.url) &&
    documentUrl(prior.url.split("#")[0]) && prior.url.includes("Glimten") &&
    prior.checkedAt >= year + "-11-20" && prior.checkedAt <= (year + 1) + "-01-10T23:59:59Z";
  const from = year + "-12-15", to = (year + 1) + "-01-10";
  const groupLabels = new Set([leisure.label, lap.label, entry.label]);
  const retained = keepsCurrentEdition && previous.exceptions.filter(x => x.from >= from && x.to <= to && groupLabels.has(x.label));
  const exact = lead > 0 && await trySource(archive, async () => {
    const pdf = flenHolidayDocument(await fetchOfficial(archive), year);
    const bytes = await fetchOfficial(pdf, "bytes");
    const { text } = await extractText(bytes.slice());
    const { page, dates } = flenHolidayDates(text, year);
    if (retained && retained.some(row => row.from >= today && !dates.has(row.from))) {
      throw new Error("Incomplete replacement for previously published Flens holiday hours");
    }
    const url = pdf + "#page=" + page;
    const exceptions = [];
    for (const [day, intervals] of dates) {
      addOverride(exceptions, leisure, day, intervals);
      if (!intervals.length) addOverride(exceptions, lap, day, []);
      else exceptions.push({ from: day, to: day, label: lap.label, kind: lap.kind, unconfirmed: true });
      addOverride(exceptions, entry, day, intervals.flatMap(window =>
        window.end - lead > window.start ? [{ start: window.start, end: window.end - lead }] : []));
    }
    return { exceptions, source: { url, checkedAt: stamp } };
  });
  const selected = exact || (retained?.length ? { exceptions: retained, source: prior } : undefined);
  if (!selected) return;
  const keys = new Set(selected.exceptions.map(x => JSON.stringify([x.from, x.to, x.kind, x.label])));
  section.exceptions = [...section.exceptions.filter(x => !keys.has(JSON.stringify([x.from, x.to, x.kind, x.label]))), ...selected.exceptions];
  section.sources.status = selected.source;
  section.visit ??= { notes: [], links: [] };
  if (!section.visit.links.some(x => x.url === selected.source.url)) section.visit.links.push({ title, url: selected.source.url });
}
