import { load } from "cheerio";
import { dividedGroups, dividedLaneWindows, jarfallabadetShortCourses } from "./medley-divided-lanes.mjs";
import { hoursFor, noticeApplies, publicHoursFor, weekday } from "../src/availability.ts";
import { stockholmTime } from "./classes.mjs";

// A booking unit can contain several pools, divided lanes, outdoor areas or training rooms.
// Each reviewed group below represents whole lanes in one basin.
const groups = {
  centralbadet: "Simhall & Oasen", "fjaras-simhall": "2 Simhall", goco: "Simhall",
  harjagersbadet: "2. Simhall", hjortensbergsbadet: "4. Simhallen Internet", huvudstabadet: "Huvudstabadet",
  "lidingo-simhall": "1. Simhall", "ljungsbro-fritidscenter": "Simhall", "nacka-simhall": "Simhall",
  nackenbadet: "Simhall", "ramdalens-sportcenter": "6 Simhall internet", safiren: "1.Simhall",
  simstadion: "Simstadion", skarblackabadet: "1 Simhall", "sollentuna-sim-och-sporthall": "Simhall Internet",
  "solna-simhall": "1. Simhall", svedenbadet: "Simhall", "sora-simhall": "1 Simhall",
  tinnerbacksbadet: "2. 25:an", "tyreso-aquarena": "Simhall Internet", vilundabadet: "Simhall",
};
const zeroBased = new Set(["harjagersbadet", "lidingo-simhall", "solna-simhall"]);
const outdoor50m = new Set(["huvudstabadet", "simstadion"]);
const publicActivity = /^(?:motions?sim(?:ning)?(?: för allmänheten|\/crawl)?|crawlbana|snabb-?bana|snabbsim(?:\/crawl)?)$/iu;
const reservedActivity = /^(?:bokat|bokad(?: bana)?|simbana bokad|skol(?:sim|bad)|simskola|(?:sim)?förening|stängt|avstängt)$/iu;
const solnaSecondaryPools = [
  { pool: 2, title: "Bassängschema · Undervisningsbassängen (bassäng 2)", names: ["Bassäng 2A", "Bassäng 2B"] },
  { pool: 3, title: "Bassängschema · Multibassängen (bassäng 3)", names: ["Bassäng 3"] },
];
const lidingoMultiPool = {
  label: "Multibassängen",
  title: "Multibassängen · Schemalagda aktiviteter",
  names: ["Multibassäng"],
};

export function solnaMaintenancePool(text) {
  const match = /, (25:an \+ Bassäng 2|Bassäng 3) \(\d{1,2} [A-Za-z]{3}\)(?: · Stängt)?$/iu.exec(text);
  return match && Number(match[1].slice(-1));
}

function laneResources(resources, slug) {
  const pattern = slug === "tinnerbacksbadet" ? /^Bassäng 25:an Bana (\d{1,2})$/iu : /^(?:sim)?bana\s*(\d{1,2})$/iu;
  const lanes = [];
  for (const item of resources) {
    const name = item.name.trim(), number = name.match(pattern)?.[1];
    if (number !== undefined) lanes.push({ id: item.id, name, number: Number(number) });
    else if (/(?:^|\s)(?:sim)?bana\s*\d/iu.test(name) && !(slug === "fjaras-simhall" && /^Skola bana 4-6$/iu.test(name))) {
      throw new Error("Ambiguous Medley lane resource: " + name);
    }
  }
  lanes.sort((a, b) => a.number - b.number);
  const first = zeroBased.has(slug) ? 0 : 1;
  if (!lanes.length || new Set(lanes.map(lane => lane.id)).size !== lanes.length ||
    !lanes.every((lane, i) => Number.isInteger(lane.id) && lane.number === first + i)) throw new Error("Unrecognized Medley lane inventory");
  return lanes;
}

export function medleyLaneWindows(resources, schedule, from, to, slug = "skarblackabadet") {
  const lanes = laneResources(resources, slug);
  if (!Array.isArray(schedule)) throw new Error("Unrecognized Medley schedule response");
  if (!schedule.length) return { lanes: lanes.length, windows: [] };
  const events = [];
  function add(row, laneIds, composite = false) {
    if (!Array.isArray(row.resource.bookings)) throw new Error("Incomplete Medley bookings");
    for (const booking of row.resource.bookings) {
      const start = stockholmTime(booking.duration?.start), end = stockholmTime(booking.duration?.end);
      const activity = booking.product?.name?.trim().replace(/^[*.]+|\.$/gu, "").trim();
      if (!activity || !start || !end || start.date !== end.date || start.minute >= end.minute) throw new Error("Unrecognized Medley lane booking");
      if (start.date >= from && start.date <= to) {
        for (const lane of laneIds) events.push({ date: start.date, start: start.minute, end: end.minute, activity, lane, composite });
      }
    }
  }
  for (const lane of lanes) {
    const rows = schedule.filter(row => row.resource?.id === lane.id && row.resource.name.trim() === lane.name);
    if (rows.length !== 1) throw new Error("Incomplete Medley lane timetable");
    add(rows[0], [lane.id]);
  }
  // Fjärås also offers school and whole-basin bookings as composite resources.
  if (slug === "fjaras-simhall") {
    for (const row of schedule) {
      const name = row.resource.name.trim();
      if (name === "Skola bana 4-6") add(row, lanes.filter(lane => lane.number >= 4 && lane.number <= 6).map(lane => lane.id), true);
      if (name === "Motionsbassäng" || name === "Simhallen") add(row, lanes.map(lane => lane.id), true);
    }
  }
  const windows = [];
  for (const date of [...new Set(events.map(booking => booking.date))].sort()) {
    const day = events.filter(booking => booking.date === date);
    const times = [...new Set(day.flatMap(booking => [booking.start, booking.end]))].sort((a, b) => a - b);
    for (const [i, start] of times.slice(0, -1).entries()) {
      const end = times[i + 1], active = day.filter(item => item.start <= start && end <= item.end);
      if (!active.length) continue;
      const activities = [...new Set(active.map(item => item.activity))].sort();
      const publicCount = lanes.filter(lane => {
        const labels = active.filter(booking => booking.lane === lane.id);
        return labels.some(booking => !booking.composite) && labels.every(booking => publicActivity.test(booking.activity));
      }).length;
      const allReserved = new Set(active.map(booking => booking.lane)).size === lanes.length && activities.every(label => reservedActivity.test(label));
      const publicLanes = publicCount || (allReserved ? 0 : null);
      const last = windows.at(-1);
      if (last?.date === date && last.end === start && last.publicLanes === publicLanes && last.activities.join("\n") === activities.join("\n")) last.end = end;
      else windows.push({ date, start, end, publicLanes, activities });
    }
  }
  return { lanes: lanes.length, windows };
}

const allmanhetActivity = label => /^\*?Allmänhet$/iu.test(label) ? "Allmänhet" : undefined;
const lidingoMultiActivities = new Map([["*motionssim", "Motionssim"], ["*lek", "Lek"]]);

function secondaryPoolWindows(resources, schedule, names, from, to, activityFor = allmanhetActivity) {
  const bookings = [];
  for (const name of names) {
    const matches = resources.filter(resource => resource.name.trim() === name);
    if (matches.length !== 1 || !Number.isInteger(matches[0].id)) return [];
    const rows = schedule.filter(row => row.resource?.id === matches[0].id && row.resource.name.trim() === name);
    if (rows.length !== 1 || !Array.isArray(rows[0].resource.bookings)) return [];
    for (const booking of rows[0].resource.bookings) {
      const start = stockholmTime(booking.duration?.start), end = stockholmTime(booking.duration?.end);
      if (!start || !end || start.date !== end.date || start.minute >= end.minute) return [];
      if (start.date >= from && start.date <= to) bookings.push({
        date: start.date, start: start.minute, end: end.minute, name,
        activity: activityFor(booking.product?.name?.trim() ?? ""),
      });
    }
  }
  const windows = [];
  for (const date of [...new Set(bookings.map(booking => booking.date))].sort()) {
    const day = bookings.filter(booking => booking.date === date);
    const times = [...new Set(day.flatMap(booking => [booking.start, booking.end]))].sort((a, b) => a - b);
    for (const [i, start] of times.slice(0, -1).entries()) {
      const end = times[i + 1], active = day.filter(booking => booking.start <= start && end <= booking.end);
      const activities = [...new Set(active.filter(booking => booking.activity
        && !active.some(other => other.name === booking.name && other.activity !== booking.activity))
        .map(booking => booking.activity))].sort();
      if (!activities.length) continue;
      const last = windows.at(-1);
      if (last?.date === date && last.end === start && last.activities.join("\n") === activities.join("\n")) last.end = end;
      else windows.push({ date, start, end, publicLanes: null, activities });
    }
  }
  return windows;
}

function venueConfig($) {
  const config = $("script").map((_, node) => $(node).text().match(/const facility\s*=\s*(\{[^;]+\});/u)?.[1]).get().at(0);
  try { return config && JSON.parse(config); } catch { return undefined; }
}

async function readLaneSchedule(link, slug, home, fetchOfficial, from, to, divided) {
  const $ = load(await fetchOfficial(link.url)), venue = venueConfig($);
  if ($("link[rel=canonical]").attr("href") !== link.url || !$("medley-pool-schedule").length || venue?.slug !== slug || venue.key !== home.key) return null;
  if (!Number.isInteger(venue.key)) throw new Error("Missing Medley booking unit");
  const api = "https://api-brp.medley.se/BusinessUnits/" + venue.key + "/BookableResources";
  const poolGroups = await fetchOfficial(api, "json");
  const requested = divided ?? [groups[slug]];
  const selected = requested.map(name => poolGroups.filter(pool => pool.name === name));
  if (selected.some(matches => !matches.length)) return null;
  if (selected.some(matches => matches.length !== 1 || !Number.isInteger(matches[0].id))) throw new Error("Ambiguous Medley swim hall resource");
  const responses = await Promise.all(selected.map(async ([group]) => {
    const base = api + "/" + group.id;
    const [resources, schedule] = await Promise.all([fetchOfficial(base + "/Items", "json"),
      fetchOfficial(base + "/Schedule?itemId=0&periodStart=" + from + "&periodEnd=" + to, "json")]);
    if (!Array.isArray(resources) || !Array.isArray(schedule)) throw new Error("Unrecognized Medley lane resources");
    return [group.name, { resources, schedule }];
  }));
  if (responses.some(([, group]) => !group.resources.length)) return null;
  if (divided) return dividedLaneWindows(slug, new Map(responses), from, to);
  const { resources, schedule } = responses[0][1];
  const result = medleyLaneWindows(resources, schedule, from, to, slug);
  if (slug === "solna-simhall") result.secondary = solnaSecondaryPools.map(({ pool, title, names }) =>
    ({ pool, title, windows: secondaryPoolWindows(resources, schedule, names, from, to) }));
  if (slug === "lidingo-simhall") result.multi = secondaryPoolWindows(resources, schedule, lidingoMultiPool.names, from, to,
    label => lidingoMultiActivities.get(label.toLowerCase()));
  return result;
}

function addLidingoMultiSchedule(section, schedule, today) {
  const group = section.hours.find(item => item.kind === "swim" && item.poolKind === "teaching" && item.label === lidingoMultiPool.label);
  if (!group?.validTo || !schedule?.windows || section.reservationOnly) return;
  const admissions = section.hours.filter(item => item.kind === "entry");
  const windows = schedule.windows.filter(window => window.date > group.validTo && window.date >= today).flatMap(window => {
    const date = window.date;
    if (section.exceptions.some(override => override.unconfirmed && noticeApplies(override, date)
      && [group, ...admissions].some(scope => (!override.kind || override.kind === scope.kind)
        && (!override.label || override.label === scope.label)))) return [];
    // The operator's dated activities do not replace the expired admission timetable.
    // If admission is independently published for this date, keep only the overlap.
    const published = publicHoursFor(section, group, date);
    const entries = admissions.map(admission => hoursFor(section, admission, date));
    const slots = published ?? hoursFor(section, group, date) ?? (entries.length && entries.every(Boolean) ? entries.flat() : null);
    if (slots === null) return [window];
    return slots.filter(slot => !slot.restricted).flatMap(slot => {
      const start = Math.max(window.start, slot.start), end = Math.min(window.end, slot.end);
      return start < end ? [{ ...window, start, end }] : [];
    });
  });
  if (windows.length) section.schedules.push({ ...schedule, from: windows[0].date, windows });
}

function publicWindows(section, windows, length, today, solnaPool) {
  if (section.reservationOnly) return [];
  const swim = section.hours.filter(group => group.kind === "swim");
  const dedicated = length ? swim.filter(group => group.poolLength === length || !group.poolLength && group.poolKind === "lap") : [];
  const groups = dedicated.length ? dedicated : swim.filter(group => !group.poolLength && !group.poolKind);
  const open = new Map();
  return windows.filter(window => window.date >= today).flatMap(window => {
    const maintenance = solnaPool && section.notices.some(notice =>
      solnaMaintenancePool(notice.text) === solnaPool && noticeApplies(notice, window.date));
    if (maintenance && !length) return [];
    if (!open.has(window.date)) {
      const slots = groups.flatMap(group => publicHoursFor(section, group, window.date) ?? []).filter(slot => !slot.restricted);
      const merged = [];
      for (const { start, end } of slots.sort((a, b) => a.start - b.start)) {
        const last = merged.at(-1);
        if (last && last.end >= start) last.end = Math.max(last.end, end);
        else merged.push({ start, end });
      }
      open.set(window.date, merged);
    }
    return open.get(window.date).flatMap(slot => {
      const start = Math.max(window.start, slot.start), end = Math.min(window.end, slot.end);
      return start < end ? [{ ...window, start, end, ...(maintenance && { publicLanes: 0, activities: ["Stängt"] }) }] : [];
    });
  });
}

function tabyPublicWindows(section, windows, today) {
  if (section.reservationOnly) return [];
  return windows.filter(window => window.date >= today).flatMap(window => {
    let segments = [window];
    // Both halves are under a single order. Only publish counts during the
    // 50 m hours that Medley advertises for each activity in that count.
    for (const activity of window.activities) {
      const label = activity.toLowerCase() === "snabbana" ? "50-m snabbsim" : "50-m motionssim";
      const group = section.hours.find(item => item.kind === "swim" && item.poolLength === 50 && item.label.toLowerCase() === label);
      if (!group) return [];
      const slots = (publicHoursFor(section, group, window.date) ?? []).filter(slot => !slot.restricted);
      segments = segments.flatMap(segment => slots.flatMap(slot => {
        const start = Math.max(segment.start, slot.start), end = Math.min(segment.end, slot.end);
        return start < end ? [{ ...segment, start, end }] : [];
      }));
    }
    return segments;
  });
}

function sollentunaPublicWindows(section, windows) {
  const group = section.hours.find(item => item.kind === "swim" && item.label === "Simhallen (25 m bassäng)");
  const days = ["måndagar", "tisdagar", "onsdagar", "torsdagar", "fredagar", "lördagar", "söndagar"];
  const restrictions = (group?.notes ?? []).flatMap(note => {
    const match = /^(\p{L}+)\s+(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})\s+(?:lek \(ingen motionssim\)|familjebad \(inga motionsbanor\))/iu.exec(note);
    if (!match) return [];
    const [, day, hourFrom, minuteFrom, hourTo, minuteTo] = match;
    return [{ day: days.indexOf(day.toLowerCase()), start: Number(hourFrom) * 60 + Number(minuteFrom),
      end: Number(hourTo) * 60 + Number(minuteTo) }];
  });
  return windows.flatMap(window => {
    const restriction = restrictions.find(item => item.day === weekday(window.date) && item.start < window.end && item.end > window.start);
    if (!restriction) return [window];
    // Both official sources apply here. Keep the known counts outside the disputed period.
    return [{ ...window, end: Math.min(window.end, restriction.start) },
      { ...window, start: Math.max(window.start, restriction.end) }].filter(item => item.start < item.end);
  });
}

export async function collectMedleyLanes(section, previous, homeHtml, fetchOfficial, trySource, checkedAt, today) {
  const slug = section.website?.split("/").at(-2);
  const isSolna = slug === "solna-simhall";
  const isTaby = slug === "taby-simhall";
  const divided = dividedGroups(slug);
  if (!divided && !Object.hasOwn(groups, slug)) return;
  const url = section.website + "bassangschema/";
  // A facts-page outage may have left these schedule-derived counts in the prior pool inventory.
  section.pools = section.pools.map(pool => {
    if (pool.lanesSource?.url !== url) return pool;
    const { lanes: _lanes, lanesSource: _source, ...facts } = pool;
    return facts;
  });
  const link = section.schedules.find(item => item.url === url);
  if (!link) return;
  const $ = load(homeHtml), home = venueConfig($);
  if ($('link[rel=canonical]').attr('href') !== section.website || home?.slug !== slug || !Number.isInteger(home.key)) return;
  const to = new Date(Date.parse(today) + 6 * 86_400_000).toISOString().slice(0, 10);
  const current = await trySource(url, () => readLaneSchedule(link, slug, home, fetchOfficial, today, to, divided));
  if (slug === "lidingo-simhall") {
    const title = lidingoMultiPool.title;
    const schedule = current ? { title, url, to, checkedAt, windows: current.multi }
      : current === undefined ? previous?.schedules.find(item => item.url === url && item.title === title && item.to >= today && item.checkedAt) : undefined;
    addLidingoMultiSchedule(section, schedule, today);
  }
  const length = divided || outdoor50m.has(slug) ? 50 : 25;
  const pools = section.pools.filter(pool => pool.length === length && (!pool.kind || pool.kind === "lap"));
  const pool = pools.length === 1 ? pools[0] : undefined;
  const admittedLanes = windows => {
    if (isTaby) return tabyPublicWindows(section, windows, today);
    const admitted = publicWindows(section, windows, length, today, isSolna ? 2 : undefined);
    return slug === "sollentuna-sim-och-sporthall" ? sollentunaPublicWindows(section, admitted) : admitted;
  };
  let lanes;
  if (current) {
    if (pool?.lanes && current.lanes && pool.lanes !== current.lanes) return;
    const windows = admittedLanes(current.windows);
    Object.assign(link, { from: today, to, windows, checkedAt });
    lanes = current.lanes;
    for (const { title, length, windows } of current.shortCourses ?? []) {
      const admitted = publicWindows(section, windows, length, today);
      if (admitted.length) section.schedules.push({ title, url, length, from: today, to, checkedAt, windows: admitted });
    }
    for (const { pool, title, windows } of current.secondary ?? []) {
      const admitted = publicWindows(section, windows, undefined, today, pool);
      if (admitted.length) section.schedules.push({ title, url, from: today, to, checkedAt, windows: admitted });
    }
  } else if (current === undefined) {
    const old = previous?.schedules.find(item => item.url === url && item.title !== lidingoMultiPool.title
      && !jarfallabadetShortCourses.some(course => course.title === item.title)
      && item.from <= today && item.to >= today && item.windows && item.checkedAt);
    if (!old) return;
    const windows = admittedLanes(old.windows);
    Object.assign(link, { from: old.from, to: old.to, windows, checkedAt: old.checkedAt });
    if (old.length === length) lanes = previous.pools.find(item => item.length === length)?.lanes;
    if (slug === "jarfallabadet") {
      for (const { title, length } of jarfallabadetShortCourses) {
        const schedule = previous.schedules.find(item => item.url === url && item.title === title && item.length === length
          && item.from <= today && item.to >= today && item.windows && item.checkedAt);
        if (!schedule) continue;
        const windows = publicWindows(section, schedule.windows, length, today);
        if (windows.length) section.schedules.push({ ...schedule, windows });
      }
    }
    if (isSolna) for (const { pool, title } of solnaSecondaryPools) {
      const schedule = previous.schedules.find(item => item.url === url && item.title === title && item.from <= today && item.to >= today && item.windows && item.checkedAt);
      if (!schedule) continue;
      const windows = publicWindows(section, schedule.windows, undefined, today, pool);
      if (windows.length) section.schedules.push({ ...schedule, windows });
    }
  } else return;
  if (pool) {
    link.length = length;
    if (lanes && !pool.lanes) {
      section.pools = section.pools.map(item => item === pool ? { ...pool, lanes, lanesSource: { url, checkedAt: link.checkedAt } } : item);
    }
  }
}
