import { load } from "cheerio";
import { getDocumentProxy } from "unpdf";
import { addDays } from "../src/availability.ts";
import { weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const origin = "https://www.oasenbadmotion.com";
const indexUrl = origin + "/bokaschema";
const contactUrl = origin + "/kontakt--oeppettider";
const facilityPdf = origin + "/uploads/7if9Y7pp/ppettider2026-2027.pdf";
const allowedClosures = Array.from({ length: 3 }, (_, i) => addDays("2026-12-24", i)).concat("2027-01-01");
const titlePrefix = "Motionssim för medlemmar (PDF)";
const revisedWeek51 = origin + "/uploads/ALzLp3sR/BASSNGSCHEMAJULv.51.pdf";
const previousWeek51 = origin + "/uploads/Da6RslsU/BASSNGSCHEMAJULv.51.pdf";
const editions = [
  ["Julschema v 51", "ALzLp3sR/BASSNGSCHEMAJULv.51.pdf", "2026-12-14"],
  ["Julschema v 52", "kW6GKyOJ/BASSNGSCHEMAJULv.52.pdf", "2026-12-21"],
  ["Jul/nyårsschema v 53", "h6006yQZ/BASSNGSCHEMAJULv.53.pdf", "2026-12-28"],
  ["Jul/nyårsschema v 1", "5G3a9WUF/BASSNGSCHEMAJULv.1.pdf", "2027-01-04"],
].map(([label, path, from]) => ({ label, url: origin + "/uploads/" + path, from, to: addDays(from, 6) }));

const center = item => item.x + item.width / 2;
const clock = /^(\d{1,2})\.(\d{2})-(\d{1,2})\.(\d{2})$/u;
const activities = /^(?:Motionssim|Vattengympa[*]{1,2}|Vattentabata[*]{1,2}|Abonnerat[*]|Familjesim[*])$/u;
const closureDate = date => Number(date.slice(8)) + "/" + Number(date.slice(5, 7));
const knownPdf = ({ url, from, to, checkedAt, title, windows }, edition) =>
  (url === edition.url || edition.url === revisedWeek51 && url === previousWeek51) && from === edition.from && to === edition.to && Boolean(checkedAt) && title.startsWith(titlePrefix) &&
  windows?.every(row => row.publicLanes === null && row.activities[0] === "Motionssim med medlemskap");

function readClock(row) {
  const match = row.match(clock);
  if (!match) return;
  const [sh, sm, eh, em] = match.slice(1).map(Number);
  const start = sh * 60 + sm, end = eh * 60 + em;
  if (sh > 23 || eh > 23 || sm > 59 || em > 59 || start >= end) throw new Error("Invalid Oasen swim clock");
  return { start, end };
}

function groupRows(items) {
  const rows = [];
  for (const item of items.toSorted((a, b) => b.y - a.y)) {
    const row = rows.at(-1);
    if (row && Math.abs(row.y - item.y) <= 1.5) row.items.push(item);
    else rows.push({ y: item.y, items: [item] });
  }
  return rows.map(({ y, items }) => ({ y, text: items.sort((a, b) => a.x - b.x).map(({ text }) => text).join("") }));
}

export function parseOasenWeekItems(items, edition) {
  const leaders = weekdays.map(day => items.filter(item => item.text.toLowerCase() === day));
  const tail = items.filter(item => /^Vänligen tvätta dig med tvål och duscha dig utan badkläder innan bad[.]/u.test(item.text));
  if (leaders.some(list => list.length !== 1) || tail.length !== 1 ||
      !items.some(item => item.text === "www.oasenbadmotion.com")) throw new Error("Missing Oasen pool timetable layout");
  const headings = leaders.map(([item]) => item);
  const header = headings[0].y;
  const columns = headings.map(center);
  if (headings.some(item => Math.abs(item.y - header) > 2) ||
      columns.some((x, i) => i && (x - columns[i - 1] < 97 || x - columns[i - 1] > 103)) ||
      header - tail[0].y < 270) throw new Error("Ambiguous Oasen pool timetable columns");
  const body = columns.map(() => []);
  const dates = columns.map((x, i) => {
    const date = addDays(edition.from, i);
    const printed = items.filter(item => Math.abs(center(item) - x) <= 28 && header - item.y >= 8 &&
      header - item.y <= 19 && /^\d{1,2}\/\d{1,2}$/u.test(item.text));
    if (printed.length !== 1 || printed[0].text !== closureDate(date)) throw new Error("Wrong Oasen dated timetable");
    return date;
  });
  for (const item of items) {
    if (item.y >= header - 24 || item.y <= tail[0].y + 2) continue;
    const matches = columns.map((x, i) => Math.abs(x - center(item)) <= 48 ? i : -1).filter(i => i >= 0);
    if (matches.length !== 1) throw new Error("Ambiguous Oasen body cell");
    body[matches[0]].push(item);
  }
  const windows = [], closed = [];
  const wholePool = items.some(item => item.text === "* Under dessa tider är HELA poolen bokad för vattenträning alt simskola")
    && items.some(item => item.y <= tail[0].y + 2 && /motionssim utgår/iu.test(item.text));
  for (const [i, items] of body.entries()) {
    const date = dates[i];
    const rows = groupRows(items);
    if (rows.map(({ text }) => text).join("") === "STÄNGT") {
      if (!allowedClosures.includes(date)) throw new Error("Uncorroborated Oasen closure");
      closed.push(date);
      continue;
    }
    const pairs = [];
    if (date === "2026-12-18" && edition.url === revisedWeek51) {
      const row = rows.findIndex(({ text }) => text === "BASSÄNG");
      if (row < 0 || rows[row + 1]?.text !== "AVSTÄNGDMELLAN" || rows[row + 2]?.text !== "08.00-10.00" ||
        rows.filter(({ text }) => text === "BASSÄNG").length !== 1 || rows[row].y - rows[row + 2].y > 32) {
        throw new Error("Missing verified temporary Oasen pool closure");
      }
      pairs.push({ ...readClock(rows[row + 2].text), activity: "Tillfällig bassängstängning" });
      rows.splice(row, 3);
    }
    if (!rows.length || rows.length % 2 !== 0 || allowedClosures.includes(date)) throw new Error("Incomplete Oasen dated column");
    for (let j = 0; j < rows.length; j += 2) {
      const interval = readClock(rows[j].text);
      const activity = rows[j + 1].text;
      const gap = rows[j].y - rows[j + 1].y;
      if (!interval || gap < 10 || gap > 16 || !activities.test(activity)) throw new Error("Unknown or orphaned Oasen activity");
      pairs.push({ ...interval, activity });
    }
    const exact = (pair, start, end, activity) => pair.start === start && pair.end === end && pair.activity === activity;
    const add = (start, end) => windows.push({ date, start, end, publicLanes: null, activities: ["Motionssim med medlemskap"] });
    // The operator identifies * as whole-pool activity. Recover only the separately
    // reviewed non-conflicting intervals on these known editions.
    if (wholePool && ["2026-12-15", "2026-12-22", "2026-12-29"].includes(date) &&
      pairs.filter(row => row.start < 595 && row.end > 390).length === 2 &&
      pairs.some(row => exact(row, 390, 595, "Motionssim")) && pairs.some(row => exact(row, 570, 615, "Vattengympa*"))) {
      add(390, 570);
    }
    if (wholePool && date === "2027-01-02" && pairs.length === 3 &&
      exact(pairs[0], 540, 1050, "Motionssim") && exact(pairs[1], 730, 775, "Vattengympa*") &&
      exact(pairs[2], 780, 1050, "Motionssim")) {
      add(540, 730);
      add(780, 1050);
    }
    for (const pair of pairs) {
      if (pair.activity !== "Motionssim" || pairs.some(other => other !== pair && other.start < pair.end && pair.start < other.end)) continue;
      windows.push({ date, start: pair.start, end: pair.end, publicLanes: null, activities: ["Motionssim med medlemskap"] });
    }
  }
  if (!windows.length) throw new Error("Missing verified Oasen lap sessions");
  return { windows: windows.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start), closed };
}

async function pdfItems(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length > 750_000 ||
      new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("Unrecognized Oasen PDF");
  const document = await getDocumentProxy(bytes);
  try {
    if (document.numPages !== 1) throw new Error("Unrecognized Oasen document layout");
    const page = await document.getPage(1);
    const { items } = await page.getTextContent();
    return items.filter(item => item.str?.trim()).map(item => ({
      text: normal(item.str), x: item.transform[4], y: item.transform[5], width: item.width,
    }));
  } finally {
    await document.loadingTask.destroy();
  }
}

function publishedIndex(html, url) {
  const $ = load(html);
  if ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== url ||
      !/(?:Oasen Bad & Motion|Bassängschema)/u.test(normal($("title").text()))) throw new Error("Unrecognized Oasen index");
  return $;
}

function editionLinks(html) {
  const $ = publishedIndex(html, indexUrl);
  const main = $('[role="main"]');
  const headline = main.find("h1");
  const anchor = main.find("p").filter((_, node) => normal($(node).text()) === "Se vårt bassängschema");
  const scope = anchor.parent().parent();
  if (headline.length !== 1 || normal(headline.text()) !==
      "Här bokar du din gruppträning på land & i vatten, se även simtider i bassängschemat hos Oasen Bad & Motion" ||
      anchor.length !== 1 || !scope.find("p").toArray().some(node => normal($(node).text()) === "Våra bokningsregler för Gruppträning")) {
    throw new Error("Missing readable Oasen schedule section");
  }
  return { $, links: scope.find("a[href]") };
}

function weekLink({ $, links }, edition) {
  const named = links.filter((_, node) => normal($(node).text()) === edition.label);
  const pinned = links.filter((_, node) => URL.parse($(node).attr("href"), indexUrl)?.href === edition.url);
  if (!named.length && !pinned.length) return false;
  if (named.length !== 1 || pinned.length !== 1 || named[0] !== pinned[0]) throw new Error("Unexpected Oasen week link");
  return true;
}

function exactLink($, selector, label, base, expected) {
  const links = $(selector).filter((_, node) => normal($(node).text()) === label);
  if (links.length === 0) return false;
  if (links.length !== 1 || URL.parse(links.attr("href"), base)?.href !== expected) throw new Error("Unexpected Oasen PDF link");
  return true;
}

async function verifyHolidayEdition(fetchOfficial) {
  const $ = publishedIndex(await fetchOfficial(contactUrl), contactUrl);
  const identity = $("h1").filter((_, item) => normal($(item).text()) === "Oasen Bad & Motion");
  if (identity.length !== 1 || !exactLink($, 'a[download][data-track-action="file_download"][href]', "Öppettider", contactUrl, facilityPdf)) {
    throw new Error("Missing current Oasen year proof link");
  }
  const text = (await pdfItems(await fetchOfficial(facilityPdf, "bytes"))).map(item => item.text);
  const heading = text.indexOf("ÖPPETTIDER STORHELGER 2026-2027");
  const dec = text.indexOf("2026:", heading);
  const jan = text.indexOf("2027:", dec);
  if (heading < 0 || dec <= heading || jan <= dec ||
      !text.slice(dec + 1, jan).includes("24-26/12: STÄNGT") || !text.slice(jan + 1).includes("1/1: STÄNGT") ||
      !text.includes("Gjörwellsgatan 34, 112 60 Stockholm") ||
      !text.includes("(bassängen stänger alltid 30 min tidigare)")) throw new Error("Wrong Oasen holiday year or identity");
  return true;
}

export async function collectOasenMemberSchedule(indexHtml, prior, today, stamp, fetchOfficial, trySource, refresh = true) {
  const current = editions.filter(edition => edition.to >= today);
  if (!current.length) return [];
  const fallback = edition => prior?.schedules.find(schedule => knownPdf(schedule, edition));
  const view = indexHtml && await trySource(indexUrl, () => editionLinks(indexHtml));
  if (!view) return current.flatMap(edition => fallback(edition) ?? []);
  const linked = await Promise.all(current.map(async edition => ({ edition,
    present: await trySource(edition.url, () => weekLink(view, edition)),
  })));
  const active = linked.filter(item => item.present !== false);
  if (!active.length) return [];
  if (!refresh) return active.flatMap(({ edition }) => fallback(edition) ?? []);
  const validYear = active.some(item => item.present) && await trySource(contactUrl, () => verifyHolidayEdition(fetchOfficial));
  if (!validYear) return active.flatMap(({ edition }) => fallback(edition) ?? []);
  const schedules = [];
  for (const { edition, present } of active) {
    const entry = present && await trySource(edition.url, async () => {
      const { windows, closed } = parseOasenWeekItems(await pdfItems(await fetchOfficial(edition.url, "bytes")), edition);
      const suffix = closed.length ? " · Stängt " + closed.map(closureDate).join(", ") : "";
      return { title: titlePrefix + suffix, url: edition.url, from: edition.from, to: edition.to, checkedAt: stamp, windows };
    });
    const schedule = entry || fallback(edition);
    if (schedule) schedules.push(schedule);
  }
  return schedules;
}
