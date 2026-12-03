import { load } from "cheerio";
import { addDays, publicHoursFor, weekday } from "../src/availability.ts";
import { minute, normal } from "./stockholm.mjs";

const basinNames = [
  [/\bmotionsbassäng(?:en)?\b/iu, "Motionsbassängen", "lap"],
  [/\btävlingsbassäng(?:en)?\b/iu, "Tävlingsbassängen", "lap"],
  [/\bterapibassäng(?:en)?\b/iu, "Terapibassängen", "teaching"],
  [/\bvågbassäng(?:en)?\b/iu, "Vågbassängen", "leisure"],
  [/\bPigges lagun\b/iu, "Pigges lagun", "leisure"],
  [/\bbubbelpool(?:en)?\b/iu, "Bubbelpoolen", "leisure"],
];

function bathPage(html) {
  const $ = load(html);
  const intro = $(".page-component-center-bath-top").filter((_, node) =>
    normal($(node).find("h1").text()) === "Bada & simma på Actic Sydpoolen");
  const description = normal(intro.children("p").text());
  const pools = basinNames.filter(([pattern]) => pattern.test(description)).map(([, name, kind]) => ({ name, kind }));
  if (!pools.length) throw new Error("Missing Sydpoolen swimming description");
  const offerings = $(".page-component-center-bath h3").filter((_, node) => normal($(node).text()) === "Utbud")
    .next(".page-component-center-benefits").children().map((_, node) => normal($(node).text())).get();
  const amenities = [["sauna", "Bastu"], ["cafe", "Café"], ["hotTub", "Bubbelpool"]]
    .filter(([, label]) => offerings.includes(label)).map(([key]) => key);
  return { pools, amenities, dates: calendarDates($, 102) };
}

function calendarDates($, center) {
  const calendar = $("#bassangschema.page-component-bathcalendar[data-centerid='" + center + "']");
  if (calendar.length !== 1) throw new Error("Missing Actic pool calendar");
  return calendar.find(".jsChangeDateBath[data-date]").map((_, node) => $(node).attr("data-date")).get();
}

function availabilityWindows(lanes, date, open, limit) {
  const slots = [...lanes.values()].flat().concat(open, limit ?? []);
  const boundaries = [...new Set(slots.flatMap(slot => [slot.start, slot.end]))].sort((a, b) => a - b);
  const windows = [];
  for (let i = 1; i < boundaries.length; i++) {
    const start = boundaries[i - 1], end = boundaries[i];
    if (!open.some(slot => slot.start <= start && end <= slot.end)) continue;
    const limited = limit && limit.start <= start && end <= limit.end;
    const applicable = limited ? limit.lanes.map(lane => lanes.get(lane) ?? []) : [...lanes.values()];
    const covering = applicable.map(row => row.filter(slot => slot.start <= start && end <= slot.end));
    if (!covering.every(matches => matches.length === 1)) continue;
    const publicLanes = covering.filter(([slot]) => slot.free).length;
    if (limited && !publicLanes) continue;
    const prior = windows.at(-1);
    if (prior?.end === start && prior.publicLanes === publicLanes) prior.end = end;
    else windows.push({ date, start, end, publicLanes, activities: [] });
  }
  return windows;
}

function readCalendar(html, names, allowGroupedLanes) {
  const $ = load(html);
  const rows = $("#page-component-bathcalendar-main-holder .page-component-bathcalendar-bath-row");
  if (!rows.length) throw new Error("Missing Actic pool calendar rows");
  const byPool = new Map(names.map(name => [name, new Map()]));
  let teachingPool = false;
  for (const node of rows) {
    const row = $(node), [name, lane] = row.children().first().children().map((_, child) => normal($(child).text())).get();
    if (name === "Undervisningsbassängen") teachingPool = true;
    if (!byPool.has(name)) continue;
    const laneNumbers = (allowGroupedLanes
      ? /^(?:25\s?m )?bana ([1-9]\d?)(?:\s*(?:\+|[-–])\s*([1-9]\d?))?$/iu : /^bana ([1-9]\d?)$/iu).exec(lane);
    if (!laneNumbers) throw new Error("Unrecognized Actic lane");
    const lanes = byPool.get(name);
    const first = Number(laneNumbers[1]), last = Number(laneNumbers[2] ?? first);
    if (last < first || laneNumbers[2] && last !== first + 1) throw new Error("Invalid Actic lane grouping");
    const slots = [];
    for (const cell of row.children(".page-component-bathcalendar-times").children()) {
      const [range, state] = $(cell).children().map((_, field) => normal($(field).text())).get();
      const time = /^([01]\d:[0-5]\d|2[0-3]:[0-5]\d)-([01]\d:[0-5]\d|2[0-3]:[0-5]\d|24:00)$/u.exec(range);
      if (!time || !["Ledig", "Upptaget"].includes(state) || minute(time[1]) >= minute(time[2])) throw new Error("Unrecognized Actic lane interval");
      slots.push({ start: minute(time[1]), end: minute(time[2]), free: state === "Ledig" });
    }
    for (let id = first; id <= last; id++) {
      if (lanes.has(id)) throw new Error("Duplicate Actic lane");
      lanes.set(id, slots);
    }
  }
  for (const lanes of byPool.values()) {
    if (!lanes.size || Math.max(...lanes.keys()) !== lanes.size) throw new Error("Incomplete Actic lane inventory");
  }
  return { byPool, teachingPool };
}

function publicSwim(section, label, date) {
  const group = section.hours.find(item => item.kind === "swim" && item.label === label);
  return group ? publicHoursFor(section, group, date)?.filter(slot => !slot.restricted) ?? [] : [];
}

function publishedDates(dates, today) {
  return [...new Set(dates)].filter(date => /^\d{4}-\d{2}-\d{2}$/u.test(date) && date >= today && date <= addDays(today, 6)).sort();
}

async function collectCalendar(section, previous, link, center, dates, names, label, today, checkedAt, fetchOfficial, trySource, limits,
  allowGroupedLanes = false) {
  const week = publishedDates(dates, today);
  const snapshots = await Promise.all(week.map(async date => {
    const api = "https://www.actic.se/wp-admin/admin-ajax.php?action=get_bath_calendar&centerId=" + center + "&date=" + date;
    return trySource(api, async () => {
      const { html } = await fetchOfficial(api, "json");
      return { date, ...readCalendar(html, names, allowGroupedLanes) };
    });
  }));
  if (!snapshots.length || snapshots.some(day => !day)) {
    const prior = previous?.schedules.filter(schedule => schedule.url === link.url && schedule.to >= today && schedule.checkedAt);
    const schedules = prior?.map(schedule => ({ ...schedule,
      windows: schedule.windows?.filter(window => window.date >= today).flatMap(window =>
        publicSwim(section, label, window.date).flatMap(slot => {
          const start = Math.max(slot.start, window.start), end = Math.min(slot.end, window.end);
          const limit = limits?.[weekday(window.date)];
          if (start >= end) return [];
          return !limit || end <= limit.start || start >= limit.end ? [{ ...window, start, end }] :
            [{ ...window, start, end: limit.start }, { ...window, start: limit.end, end }].filter(slot => slot.start < slot.end);
        })),
    }));
    return { schedules: schedules?.length ? schedules : [link] };
  }
  const counts = new Map();
  const schedules = names.map(name => {
    const sizes = new Set(snapshots.map(day => day.byPool.get(name).size));
    if (sizes.size === 1) counts.set(name, sizes.values().next().value);
    const windows = sizes.size === 1 ? snapshots.flatMap(({ date, byPool }) =>
      availabilityWindows(byPool.get(name), date, publicSwim(section, label, date), limits?.[weekday(date)])) : [];
    return { title: "Bassängschema · " + name, url: link.url, from: week[0], to: week.at(-1), checkedAt, windows };
  });
  return { counts, schedules, teachingPool: snapshots.some(day => day.teachingPool) };
}

export async function collectActicLaneCalendar(section, previous, config, today, checkedAt, fetchOfficial, trySource) {
  const { url, center, pools, closedLaneNotices } = config;
  const link = { title: "Bassängschema", url: url + "#bassangschema" };
  const page = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    return { dates: calendarDates($, center), $ };
  });
  const dates = page?.dates ?? [];
  const calendar = await collectCalendar(section, previous, link, center, dates, Object.values(pools), undefined,
    today, checkedAt, fetchOfficial, trySource, undefined, true);
  section.pools = section.pools.map(pool => {
    const name = pools[pool.name];
    if (!name || pool.lanes) return pool;
    const count = calendar.counts?.get(name);
    if (count) return { ...pool, lanes: count, lanesSource: { url: link.url, checkedAt } };
    const prior = !calendar.counts && previous?.pools.find(item => item.name === pool.name && item.lanesSource?.url === link.url);
    return prior ? { ...pool, lanes: prior.lanes, lanesSource: prior.lanesSource } : pool;
  });
  section.schedules = [];
  if (closedLaneNotices === "grosvad") {
    section.schedules = page ? grosvadLaneClosures(page.$, section, link, dates, today, checkedAt)
      : (previous?.schedules ?? []).filter(schedule => schedule.url === link.url && schedule.to >= today && schedule.checkedAt)
        .map(schedule => ({ ...schedule, windows: clipLaneClosures(section, (schedule.windows ?? []).filter(window => window.date >= today)) }));
  }
  if (!section.schedules.length) section.schedules = [link];
}

function clipLaneClosures(section, closures) {
  return closures.flatMap(window => publicSwim(section, "Bad", window.date).flatMap(slot => {
    const start = Math.max(slot.start, window.start), end = Math.min(slot.end, window.end);
    return start < end ? [{ ...window, start, end }] : [];
  }));
}

function grosvadLaneClosures($, section, link, dates, today, checkedAt) {
  const calendarNotice = normal($("#bassangschema h2").next("p").text());
  const thursday = /^OBS!\s*Torsdagar kl\.\s*(\d{1,2}:\d{2})[-–](\d{1,2}:\d{2}) är samtliga våra banor upptagna\.$/iu.exec(calendarNotice);
  const playNote = $("main .site-content li").toArray().map(node => normal($(node).text()))
    .find(text => /^Leklördag\b.*Varje lördag, tillsvidare,.*Vi tar bort linorna i 25-metersbassängen\b/iu.test(text));
  const saturday = playNote?.match(/\bMellan kl\.\s*(\d{1,2}:\d{2}) (?:och|till) (\d{1,2}:\d{2})\b/iu);
  const closures = { 3: thursday, 5: saturday };
  const week = publishedDates(dates, today);
  const windows = clipLaneClosures(section, week.flatMap(date => {
    const rule = closures[weekday(date)];
    return rule ? [{ date, start: minute(rule[1]), end: minute(rule[2]), publicLanes: 0, activities: [] }] : [];
  }));
  return windows.length ? [{ ...link, from: week[0], to: week.at(-1), length: 25, checkedAt, windows }] : [];
}

export async function collectSydpoolenDetails(section, previous, url, today, stamp, fetchOfficial, trySource) {
  const page = await trySource(url, async () => bathPage(await fetchOfficial(url)));
  const link = { title: "Bassängschema", url: url + "#bassangschema" };
  const names = page?.pools.filter(pool => pool.kind === "lap").map(pool => pool.name) ?? [];
  const calendar = await collectCalendar(section, previous, link, 102, page?.dates ?? [], names, "Bad", today, stamp, fetchOfficial, trySource);
  section.schedules = calendar.schedules;
  if ((!page || !calendar.counts) && previous?.sources.details?.url === url) {
    section.pools = previous.pools;
    section.sources.details = previous.sources.details;
    for (const key of ["sauna", "cafe", "hotTub"]) {
      if (!section.amenities[key]?.source && previous.amenities[key]?.available) section.amenities[key] = previous.amenities[key];
    }
  } else if (page) {
    section.pools = page.pools.map(pool => calendar.counts?.has(pool.name) ? { ...pool, lanes: calendar.counts.get(pool.name) } : pool);
    if (calendar.teachingPool) section.pools.push({ name: "Undervisningsbassängen", kind: "teaching" });
    section.sources.details = { url, checkedAt: stamp };
    for (const key of page.amenities) {
      if (!section.amenities[key]?.source) section.amenities[key] = { available: true };
    }
  }
}

export async function collectMorbybadetCalendar(section, previous, url, today, checkedAt, fetchOfficial, trySource) {
  const page = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    const dates = calendarDates($, 9271);
    const activityItems = $(".page-component-accordion-content").filter((_, node) =>
      normal($(node).children("h2").text()) === "Aktiviteter i bassängen").next().find(".page-component-accordion-item-content");
    const laneInfo = normal($("#bassangschema h2").next("p").text());
    const notes = [...(laneInfo ? [laneInfo] : []),
      ...activityItems.map((_, node) => $(node).children().map((_, item) => normal($(item).text())).get().join(" · ")).get()];
    const rule = /Måndagar och onsdagar (\d{1,2}[.:]\d{2})[-–](\d{1,2}[.:]\d{2}), samt fredagar (\d{1,2}[.:]\d{2})[-–](\d{1,2}[.:]\d{2}) är det endast motionssim på våra två lediga banor\. Bana ([1-9]\d?) är avsedd för crawl och Bana ([1-9]\d?) för bröstsim\./iu.exec(laneInfo);
    const limits = {};
    if (rule) {
      const [mondayStart, mondayEnd, fridayStart, fridayEnd] = rule.slice(1, 5).map(time => minute(time.replace(".", ":")));
      const lanes = rule.slice(5).map(Number);
      if (mondayStart < mondayEnd && fridayStart < fridayEnd && lanes[0] !== lanes[1]) {
        limits[0] = limits[2] = { start: mondayStart, end: mondayEnd, lanes };
        limits[4] = { start: fridayStart, end: fridayEnd, lanes };
      }
    }
    return { dates, notes, limits };
  });
  const link = { title: "Bassängschema", url: url + "#bassangschema" };
  const calendar = await collectCalendar(section, previous, link, 9271, page?.dates ?? [], ["Motionsbassängen"], "Bassängen", today, checkedAt, fetchOfficial, trySource, page?.limits);
  const pool = section.pools.find(item => item.kind === "lap" && item.length === 25);
  const count = calendar.counts?.get("Motionsbassängen");
  section.schedules = calendar.schedules.map(schedule => {
    if (!schedule.windows || !pool || pool.lanes && count && pool.lanes !== count) return link;
    return { ...schedule, length: 25 };
  });
  const hours = section.hours.find(item => item.kind === "swim" && item.label === "Bassängen");
  if (hours && page) hours.notes.push(...page.notes.filter(note => !hours.notes.includes(note)));
}
