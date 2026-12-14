import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { minutes } from "./swedish-timetable.mjs";

const days = 15;
const title = "Bastu: öppettider";
const closedPrefix = "Bastun är stängd:";
const service = "https://microservices.goteborg.se/ua/sdw-service/";
const portal = "https://goteborg.se/wps/portal";
const details = {
  lundbybadet: ["201561810792", "623c220cc73922183f70df56"],
  hammarbadet: ["2015711052442", "636df570118251387cc65b75"],
  "askims-simhall": ["20156301710382", "6360fb44118251387cf301c5"],
  "karra-simhall": ["201562383302", "636e303f118251387ccab187"],
};

export function goteborgSaunaSource(id) {
  return Object.hasOwn(details, id) ? portal + "/enheter/" + id + "/oppettider" : null;
}

function readFunction(id, html) {
  const page = load(html);
  const [canonicalId, functionId] = details[id];
  const canonical = new URL(page('link[rel="canonical"]').attr("href") ?? goteborgSaunaSource(id));
  const headings = page("main h2").filter((_, node) => /^bastun?$/iu.test(normal(page(node).text())));
  const matches = headings.closest(".component-control").next().find("[data-settings]");
  const config = matches.length === 1 ? JSON.parse(matches.attr("data-settings") ?? "null") : null;
  if (canonical.origin + canonical.pathname !== portal || canonical.searchParams.get("uri") !== "gbglnk:" + canonicalId ||
      normal(page("main h1").text()) !== "Öppettider" || headings.length !== 1 || config?.id !== functionId ||
      config.serviceUrl !== service || config.isFunction !== true || config.type !== "week") {
    throw new Error("Unrecognized Göteborg sauna source");
  }
  return functionId;
}

const clock = value => {
  const m = /^(\d\d):(\d\d)$/u.exec(value);
  return m ? minutes(m[1], m[2]) : NaN;
};

function readCalendar(json, today) {
  if (!Array.isArray(json?.entries) || json.entries.length !== days) throw new Error("Incomplete Göteborg sauna calendar");
  const windows = [], closed = [];
  for (const [offset, day] of json.entries.entries()) {
    const expected = addDays(today, offset);
    const items = day?.entries;
    const entry = items?.[0];
    const visit = entry?.visit;
    if (day?.date !== expected || !Array.isArray(items) || items.length !== 1 ||
        entry.type !== "function" || entry.name !== "Bastu" || normal(entry.comment ?? "") ||
        typeof visit?.open !== "boolean" || !Array.isArray(visit.times) ||
        (visit.open ? !visit.times.length || visit.times.length > 4 : visit.times.length)) {
      throw new Error("Unrecognized Göteborg sauna calendar day");
    }
    if (!visit.open) {
      closed.push(expected);
      continue;
    }
    let previousEnd = -1;
    for (const raw of visit.times) {
      const start = clock(raw.start), end = clock(raw.end);
      if (!(start >= previousEnd && start < end && end <= 1440)) throw new Error("Conflicting Göteborg sauna hours");
      const audience = normal(raw.comment ?? "").replace(/^\((.*)\)$/u, "$1");
      const remark = normal(visit.comment ?? "");
      if ([audience, remark].some(x => x.length > 100)) throw new Error("Invalid Göteborg sauna audience note");
      const activities = ["Bastu", ...new Set([remark, audience].filter(Boolean))];
      windows.push({ date: expected, start, end, publicLanes: null, activities });
      previousEnd = end;
    }
  }
  return { windows, closed };
}

export async function collectGoteborgSauna(section, previous, id, today, stamp, fetchOfficial, trySource) {
  const url = goteborgSaunaSource(id);
  if (!url) return;
  const priorEntry = previous?.schedules?.find(item => item.title === title && item.url === url && item.to >= today);
  const result = await trySource(url, async () => {
    const functionId = readFunction(id, await fetchOfficial(url));
    const query = new URLSearchParams({ functionId, date: today, daysForward: String(days) });
    return readCalendar(await fetchOfficial(service + "calendar?" + query, "json"), today);
  });
  const closureNote = text => text.startsWith(closedPrefix);
  // An all-closed calendar has no schedule windows. Capture its dates before
  // mutating a section that can also be the last-good input.
  const priorNotes = previous?.visit?.notes?.filter(closureNote) ?? [];
  const retained = priorNotes.flatMap(note => {
    const dates = note.slice(closedPrefix.length).trim().replace(/\.$/u,"").split(", ");
    const active = dates.filter(date => {
      if (/^\d{4}-\d{2}-\d{2}$/u.test(date)) return date >= today && date <= addDays(today, days - 1);
      // Older editions use day/month. Only accept dates in the current horizon.
      return Array.from({length:days},(_,i)=>addDays(today,i)).some(d =>
        date === Number(d.slice(8)) + "/" + Number(d.slice(5,7)));
    });
    return active.length ? [closedPrefix + " " + active.join(", ") + "."] : [];
  });
  if (!result && !priorEntry && !section.schedules && !priorNotes.length) return;
  section.schedules = (section.schedules ?? []).filter(item => item.title !== title || item.url !== url);
  if (section.visit) section.visit.notes = (section.visit.notes ?? []).filter(note => !closureNote(note));
  if (!result && (priorEntry || retained.length)) {
    if (priorEntry) section.schedules.push(priorEntry);
    section.visit ??= { notes: [], links: [] };
    section.visit.notes.push(...retained);
    return;
  }
  if (!result) return;
  const to = addDays(today, days - 1);
  if (result.windows.length) section.schedules.push({ title, url, checkedAt: stamp, from: today, to, windows: result.windows });
  if (result.closed.length) {
    section.visit ??= { notes: [], links: [] };
    section.visit.notes.push(closedPrefix + " " + result.closed
      .map(date => !result.windows.length ? date : Number(date.slice(8)) + "/" + Number(date.slice(5, 7))).join(", ") + ".");
  }
}
