import { addDays } from "../src/availability.ts";
import { addOverride, minutes } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const official = "https://www.sundbyberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall-och-gym/oppettider";
const headings = { Simhall: "Simhallens öppettider", Gym: "Gymmets öppettider", Reception: "Kaféet och receptionens öppettider" };
const slotSuffixes = ["", "2", "3", "4", "5"];
const key = ({ from, kind, label }) => JSON.stringify([from, kind, label]);
const isEmpty = value => value === "" || value == null;

function rowHours(row) {
  const out = [];
  if (typeof row.closed !== "boolean") throw new Error("Missing Sundbyberg holiday state");
  for (const suffix of slotSuffixes) {
    const opens = row["open" + suffix], closes = row["close" + suffix], note = row["text" + suffix];
    if (isEmpty(opens) && isEmpty(closes) && isEmpty(note)) continue;
    const startClock = typeof opens === "string" && opens.match(/^(\d{2}):(\d{2})$/u);
    const endClock = typeof closes === "string" && closes.match(/^(\d{2}):(\d{2})$/u);
    if (!startClock || !endClock || row.closed || !isEmpty(note)) throw new Error("Unclear Sundbyberg holiday access");
    const start = minutes(startClock[1], startClock[2]), end = minutes(endClock[1], endClock[2]);
    if (!Number.isFinite(start) || end > 1440 || !(start < end) || out.at(-1)?.end > start) {
      throw new Error("Invalid Sundbyberg holiday clocks");
    }
    out.push({ start, end });
  }
  if (!row.closed && !out.length) throw new Error("Undated Sundbyberg holiday closure");
  return out;
}

export function sundbybergHolidayRows($, section, source, today) {
  const canonical = $("link[rel=canonical]").attr("href");
  if (canonical !== official || source.url !== official || section.hours.length !== 3 ||
      $("meta[http-equiv=refresh i]").length) throw new Error("Unrecognized Sundbyberg opening page");
  const fetchLimit = addDays(today, 35);
  const visible = new Map(section.exceptions.map(item => [key(item), item.intervals]));
  const overrides = [];
  for (const group of section.hours) {
    const caption = headings[group.label];
    const widget = $("main .sv-se-soleil-openingHours-week").filter((_, node) =>
      caption && normal($(node).find("h2").text()) === caption);
    const inline = widget.children("script").toArray().map(node => $(node).text())
      .filter(script => script.includes("AppRegistry.registerInitialState"));
    const state = inline[0]?.match(/^\s*AppRegistry\.registerInitialState\('([\da-f]+\.[\da-f]+)',\s*(\{[\s\S]*\})\);\s*$/u);
    if (widget.length !== 1 || inline.length !== 1 || !state ||
        widget.attr("id") !== "svid" + state[1].replace(".", "_")) throw new Error("Unrecognized Sundbyberg hours widget");
    const data = JSON.parse(state[2]);
    if (data.heading !== caption || !Array.isArray(data.deviantHours)) throw new Error("Missing Sundbyberg dated hours");
    const dates = new Set();
    for (const row of data.deviantHours) {
      const day = row?.date;
      if (typeof day !== "string" || !/^20\d{2}-\d{2}-\d{2}$/u.test(day) || !Number.isFinite(Date.parse(day)) ||
          new Date(day).toISOString().slice(0, 10) !== day) throw new Error("Invalid Sundbyberg holiday date");
      if (day < today || day > fetchLimit) continue;
      if (dates.has(day)) throw new Error("Duplicate Sundbyberg holiday date");
      dates.add(day);
      const intervals = rowHours(row);
      const observed = visible.get(key({ from: day, label: group.label, kind: group.kind }));
      if (observed !== undefined) {
        if (JSON.stringify(observed) !== JSON.stringify(intervals)) throw new Error("Sundbyberg widget conflicts with displayed hours");
      } else {
        addOverride(overrides, group, day, intervals);
      }
    }
  }
  return overrides;
}

export function mergeSundbybergHolidayRows($, section, prior, source, today) {
  const priorStatus = prior?.sources.status;
  const visible = new Set(section.exceptions.map(key));
  let additions, status;
  try {
    additions = sundbybergHolidayRows($, section, source, today);
    status = source;
  } catch {
    if (priorStatus?.url !== official || !priorStatus.checkedAt) return;
    status = priorStatus;
    additions = prior.exceptions.filter(item => item.from >= today && item.to <= addDays(today, 35) &&
      headings[item.label] && !visible.has(key(item)));
  }
  section.exceptions.push(...additions);
  section.sources.status = status;
}
