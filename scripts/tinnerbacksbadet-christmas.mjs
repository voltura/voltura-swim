import { load } from "cheerio";

const openingUrl = "https://www.medley.se/tinnerbacksbadet/oppettider/";
const editionUrl = "https://www.medley.se/aktuellt/jullov-pa-tinnerbacksbadet/";
const first = "2026-12-09";
const last = "2027-01-01";
const dates = ["2026-12-24", "2026-12-25", "2026-12-31", last];
const title = "Jul- och nyårstider för simhallen";
const text = value => value.replace(/\s+/gu, " ").trim();
const visible = ($, node) => !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length;
const datePair = [
  /^24\/12 julafton och 31\/12 nyårsafton:$/iu,
  /^25\/12 juldagen och 1\/1 nyårsdagen:$/iu,
];
const timePair = [
  /^Simhall, gym och relax öppet (\d{2}[.:]\d{2})\s*[-–]\s*(\d{2}[.:]\d{2})$/iu,
  /^Simhall och gym\s*[-–]\s*(\d{2}[.:]\d{2})\s*[-–]\s*(\d{2}[.:]\d{2})$/iu,
];

function range(line, pattern) {
  const found = pattern.exec(line);
  if (!found) return;
  const minutes = value => {
    const [hour, part] = value.split(/[.:]/u).map(Number);
    return hour < 24 && part < 60 ? hour * 60 + part : NaN;
  };
  const start = minutes(found[1]), end = minutes(found[2]);
  return start < end ? { start, end } : undefined;
}

function readEdition(opening, article, sitemap) {
  const $ = load(opening), news = load(article), index = load(sitemap, { xml: true });
  if ($("link[rel=canonical]").attr("href") !== openingUrl ||
      news("link[rel=canonical]").attr("href") !== editionUrl) return;
  const datesInIndex = index("url").filter((_, node) =>
    index(node).children("loc").toArray().some(loc => text(index(loc).text()) === openingUrl));
  const modified = text(datesInIndex.children("lastmod").text());
  if (datesInIndex.length !== 1 || datesInIndex.children("lastmod").length !== 1 ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u.test(modified) ||
      modified.slice(0, 10) < first || modified.slice(0, 10) > last) return;
  const a = news("main article");
  if (a.length !== 1 || !text(a.find("h1").text()).startsWith("Jullov på Tinnerbäcksbadet!") ||
      !(a.find("time").attr("datetime") ?? news("main time").attr("datetime") ?? "").startsWith("2026-12-09T") ||
      !a.find("h2,h3,p").toArray().some(node =>
        visible(news, node) && /^21 december\s*[-–]\s*6 januari$/iu.test(text(news(node).text())))) return;
  const panels = $("main .fact-box > div").filter((_, node) => visible($, node) &&
    $(node).children("h4").toArray().some(h => text($(h).text()) === "Simhall"));
  const headers = panels.children("h3").filter((_, h) =>
    /^Avv?ikande öppettider jul och nyår$/iu.test(text($(h).text())));
  if (panels.length !== 1 || headers.length !== 1) return;
  const lines = headers.nextUntil("h3,h4", "p").toArray().filter(node => visible($, node))
    .map(node => text($(node).text()));
  const parsed = datePair.map((pattern, i) => {
    const hits = lines.map((line, at) => pattern.test(line) ? at : -1).filter(at => at !== -1);
    return hits.length === 1 ? range(lines[hits[0] + 1] ?? "", timePair[i]) : undefined;
  });
  if (parsed.some(item => !item)) return;
  return dates.map((date, index) => ({ date, interval: parsed[index % 2] }));
}

export async function collectTinnerbacksbadetChristmas(section, prior, today, { opening, sitemap, fetchOfficial, trySource }) {
  if (section.id !== "medley-tinnerbacksbadet" || today < first || today > last) return;
  const main = section.hours.filter(group => group.kind === "swim" && group.label === "Simhall");
  if (main.length !== 1) return;
  const current = await trySource(editionUrl, async () => {
    const rows = readEdition(opening, await fetchOfficial(editionUrl), sitemap ?? "");
    if (!rows) throw new Error("Missing matching Tinnerbäcksbadet holiday edition");
    return rows;
  });
  const isEvidence = (notice, date) => notice.url === openingUrl && notice.text === title &&
    notice.from === date && notice.to === date;
  for (const date of dates.filter(date => date >= today)) {
    const existing = section.exceptions.some(row => row.from <= date && date <= row.to &&
      (!row.kind || row.kind === "swim") && (!row.label || row.label === "Simhall"));
    if (existing) continue;
    const interval = current?.find(row => row.date === date)?.interval
      ?? (prior?.notices?.some(notice => isEvidence(notice, date))
        ? prior.exceptions?.find(row => row.from === date && row.to === date &&
          row.kind === "swim" && row.label === "Simhall" && row.intervals?.length === 1)?.intervals[0]
        : undefined);
    if (!interval) continue;
    section.exceptions.push({ from: date, to: date, label: "Simhall", kind: "swim", intervals: [{ ...interval }] });
    // The building envelope can narrow named swim timetables, never extend them.
    // Reception, gym, relax and unrelated programmes keep their own evidence.
    section.exceptions.push({ from: date, to: date, kind: "swim", floor: interval.start, cap: interval.end });
    section.notices.push({ from: date, to: date, text: title, url: openingUrl });
  }
}
