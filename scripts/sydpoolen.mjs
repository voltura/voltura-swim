import { load } from "cheerio";
import { noticeApplies, publicHoursFor } from "../src/availability.ts";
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
  const calendar = $("#bassangschema.page-component-bathcalendar[data-centerid='102']");
  return { pools, amenities, calendar: calendar.length === 1,
    dates: calendar.find(".jsChangeDateBath[data-date]").map((_, node) => $(node).attr("data-date")).get() };
}

function availabilityWindows(lanes, date, open) {
  const boundaries = [...new Set([...lanes.flat(), ...open].flatMap(slot => [slot.start, slot.end]))].sort((a, b) => a - b);
  const windows = [];
  for (let i = 1; i < boundaries.length; i++) {
    const start = boundaries[i - 1], end = boundaries[i];
    if (!open.some(slot => slot.start <= start && end <= slot.end)) continue;
    const covering = lanes.map(row => row.filter(slot => slot.start <= start && end <= slot.end));
    if (!covering.every(matches => matches.length === 1)) continue;
    const publicLanes = covering.filter(([slot]) => slot.free).length;
    const prior = windows.at(-1);
    if (prior?.end === start && prior.publicLanes === publicLanes) prior.end = end;
    else windows.push({ date, start, end, publicLanes, activities: [] });
  }
  return windows;
}

function readCalendar(html, pools, url, today, checkedAt, open) {
  const $ = load(html);
  const rows = $("#page-component-bathcalendar-main-holder .page-component-bathcalendar-bath-row");
  if (!rows.length) throw new Error("Missing Sydpoolen pool calendar rows");
  const byPool = new Map();
  for (const node of rows) {
    const row = $(node), [name, lane] = row.children().first().children().map((_, child) => normal($(child).text())).get();
    if (name === "Undervisningsbassängen" && !pools.some(pool => pool.name === name)) pools.push({ name, kind: "teaching" });
    if (!pools.some(pool => pool.name === name && pool.kind === "lap")) continue;
    const laneNumber = /^bana ([1-9]\d?)$/iu.exec(lane);
    if (!laneNumber) throw new Error("Unrecognized Sydpoolen lane");
    const lanes = byPool.get(name) ?? new Map();
    const id = Number(laneNumber[1]);
    if (lanes.has(id)) throw new Error("Duplicate Sydpoolen lane");
    const slots = [];
    for (const cell of row.children(".page-component-bathcalendar-times").children()) {
      const [range, state] = $(cell).children().map((_, field) => normal($(field).text())).get();
      const time = /^([01]\d:[0-5]\d|2[0-3]:[0-5]\d)-([01]\d:[0-5]\d|2[0-3]:[0-5]\d|24:00)$/u.exec(range);
      if (!time || !["Ledig", "Upptaget"].includes(state) || minute(time[1]) >= minute(time[2])) throw new Error("Unrecognized Sydpoolen lane interval");
      slots.push({ start: minute(time[1]), end: minute(time[2]), free: state === "Ledig" });
    }
    lanes.set(id, slots);
    byPool.set(name, lanes);
  }
  const schedules = [];
  for (const [name, lanes] of byPool) {
    if (Math.max(...lanes.keys()) !== lanes.size) throw new Error("Incomplete Sydpoolen lane inventory");
    pools.find(pool => pool.name === name).lanes = lanes.size;
    schedules.push({ title: "Bassängschema · " + name, url, from: today, to: today, checkedAt,
      windows: availabilityWindows([...lanes.values()], today, open) });
  }
  return schedules;
}

export async function collectSydpoolenDetails(section, previous, url, today, stamp, fetchOfficial, trySource) {
  const page = await trySource(url, async () => bathPage(await fetchOfficial(url)));
  const link = { title: "Bassängschema", url: url + "#bassangschema" };
  const api = "https://www.actic.se/wp-admin/admin-ajax.php?action=get_bath_calendar&centerId=102&date=" + today;
  const bad = section.hours.find(group => group.kind === "swim" && group.label === "Bad");
  const closed = section.closure && noticeApplies(section.closure, today);
  const open = bad && !closed ? publicHoursFor(section, bad, today)?.filter(slot => !slot.restricted) ?? [] : [];
  const dated = page?.dates.includes(today) ? await trySource(api, async () => {
    const { html } = await fetchOfficial(api, "json");
    const pools = page.pools.map(pool => ({ ...pool }));
    return { pools, schedules: readCalendar(html, pools, link.url, today, stamp, open) };
  }) : undefined;
  if ((!page || page.dates.includes(today) && !dated) && previous?.sources.details?.url === url) {
    section.pools = previous.pools;
    section.sources.details = previous.sources.details;
    section.schedules = previous.schedules.filter(schedule => !schedule.to || schedule.to === today).map(schedule =>
      schedule.windows ? { ...schedule, windows: schedule.windows.flatMap(window => open.flatMap(slot => {
        const start = Math.max(slot.start, window.start), end = Math.min(slot.end, window.end);
        return start < end ? [{ ...window, start, end }] : [];
      })) } : schedule);
    if (!section.schedules.length && previous.schedules.length) section.schedules = [link];
    for (const key of ["sauna", "cafe", "hotTub"]) {
      if (previous.amenities[key]?.available) section.amenities[key] = previous.amenities[key];
    }
  } else if (page) {
    section.pools = dated?.pools ?? page.pools;
    section.sources.details = { url, checkedAt: stamp };
    section.schedules = dated?.schedules.length ? dated.schedules : page.calendar ? [link] : [];
    for (const key of page.amenities) section.amenities[key] = { available: true };
  }
}
