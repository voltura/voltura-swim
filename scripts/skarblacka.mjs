import { load } from "cheerio";
import { extractText } from "unpdf";
import { stockholmTime } from "./classes.mjs";

const municipalPage = "https://norrkoping.se/se-och-gora/uthyrning/idrottsanlaggningar";

async function municipalPool(fetchOfficial, checkedAt) {
  const $ = load(await fetchOfficial(municipalPage));
  const links = $("a[href]").toArray().filter(node => /Avgifter och hyror för idrottsanläggningar/iu.test($(node).text()));
  const pdf = links.map(node => new URL($(node).attr("href"), municipalPage))
    .find(url => url.origin === new URL(municipalPage).origin && /^\/download\/.*\.pdf$/iu.test(url.pathname));
  if (!pdf) throw new Error("Missing Norrköping sports facility fees PDF");
  const { text } = await extractText(await fetchOfficial(pdf.href, "bytes"));
  for (const [page, content] of text.entries()) {
    const row = /Skärblackabadet\s+Avgift per timme och bana\s+(\d{1,2})-metersbassäng inomhus/iu.exec(content);
    if (row && Number(row[1]) > 0) return { length: Number(row[1]), source: { url: pdf.href + "#page=" + (page + 1), checkedAt } };
  }
  return null;
}

function poolInventory(section, $, measurement) {
  const features = new Set($(".header-v2-facility-hero .feature-list li span[title]").map((_, node) => $(node).attr("title")).get());
  for (const [label, key] of [["Bastu", "sauna"], ["Café", "cafe"], ["Hopptorn & trampolin", "divingTower"], ["Vattenträning", "classes"]]) {
    if (features.has(label)) section.amenities[key] = { available: true };
  }
  const description = $("article.post-footer").filter((_, node) => /^Skärblackabadet driftas av Medley/iu.test($(node).find("h3").text())).find("p").text();
  const count = /Här finns (två|tre|fyra|\d+) bassänger/iu.exec(description)?.[1];
  if (count) section.poolCount = ({ två: 2, tre: 3, fyra: 4 })[count] ?? Number(count);
  if (measurement) {
    section.pools = section.pools.filter(pool => pool.kind !== "lap" || pool.length !== measurement.length);
    section.pools.unshift({ name: measurement.length + "-metersbassäng", kind: "lap", length: measurement.length });
    section.sources.details = measurement.source;
  }
  if (features.has("Barnplask") && !section.pools.some(pool => pool.name === "Barnplask")) section.pools.push({ name: "Barnplask", kind: "leisure" });
  if (features.size || count) section.sources.facts = { url: section.website, checkedAt: section.sources.hours.checkedAt };
}

export function medleyLaneWindows(resources, schedule, from, to) {
  const lanes = resources.filter(item => /^Bana [1-9]\d?$/u.test(item.name));
  lanes.sort((a, b) => Number(a.name.slice(5)) - Number(b.name.slice(5)));
  if (!lanes.length || new Set(lanes.map(lane => lane.id)).size !== lanes.length ||
    !lanes.every((lane, i) => Number.isInteger(lane.id) && lane.name === "Bana " + (i + 1))) throw new Error("Unrecognized Medley lane inventory");
  if (!Array.isArray(schedule)) throw new Error("Unrecognized Medley schedule response");
  if (!schedule.length) return { lanes: lanes.length, windows: [] };
  const events = [];
  for (const lane of lanes) {
    const rows = schedule.filter(row => row.resource?.id === lane.id && row.resource.name === lane.name);
    if (rows.length !== 1 || !Array.isArray(rows[0].resource.bookings)) throw new Error("Incomplete Medley lane timetable");
    for (const booking of rows[0].resource.bookings) {
      const start = stockholmTime(booking.duration?.start), end = stockholmTime(booking.duration?.end);
      const activity = booking.product?.name?.replace(/^\*+/u, "").trim();
      if (!activity || !start || !end || start.date !== end.date || start.minute >= end.minute) throw new Error("Unrecognized Medley lane booking");
      if (start.date >= from && start.date <= to) events.push({ date: start.date, start: start.minute, end: end.minute, activity, lane: lane.id });
    }
  }
  const windows = [];
  for (const date of [...new Set(events.map(booking => booking.date))].sort()) {
    const day = events.filter(booking => booking.date === date);
    const times = [...new Set(day.flatMap(booking => [booking.start, booking.end]))].sort((a, b) => a - b);
    for (const [i, start] of times.slice(0, -1).entries()) {
      const end = times[i + 1];
      const active = day.filter(item => item.start <= start && end <= item.end);
      if (!active.length) continue;
      const activities = [...new Set(active.map(item => item.activity))].sort();
      const publicCount = lanes.filter(lane => {
        const labels = active.filter(booking => booking.lane === lane.id);
        return labels.length && labels.every(booking => /^motionssim(?:ning)?$/iu.test(booking.activity));
      }).length;
      const restricted = new Set(active.filter(booking => /^(?:bokat|skolsim|simskola|förening)$/iu.test(booking.activity)).map(booking => booking.lane));
      const publicLanes = publicCount || (restricted.size === lanes.length && activities.every(label => /^(?:bokat|skolsim|simskola|förening)$/iu.test(label)) ? 0 : null);
      const last = windows.at(-1);
      if (last?.date === date && last.end === start && last.publicLanes === publicLanes && last.activities.join("\n") === activities.join("\n")) last.end = end;
      else windows.push({ date, start, end, publicLanes, activities });
    }
  }
  return { lanes: lanes.length, windows };
}

async function readLaneSchedule(section, link, fetchOfficial, from, to) {
  const $ = load(await fetchOfficial(link.url));
  const config = $("script").map((_, node) => $(node).text().match(/const facility\s*=\s*(\{[^;]+\});/u)?.[1]).get().at(0);
  const venue = config && JSON.parse(config);
  if ($("link[rel=canonical]").attr("href") !== link.url || !$("medley-pool-schedule").length || venue?.slug !== section.website.split("/").at(-2) ||
    !Number.isInteger(venue.key)) throw new Error("Unexpected Medley schedule location");
  const api = "https://api-brp.medley.se/BusinessUnits/" + venue.key + "/BookableResources";
  const pools = (await fetchOfficial(api, "json")).filter(pool => /^\d+ Simhall$/iu.test(pool.name));
  if (pools.length !== 1 || !Number.isInteger(pools[0].id)) throw new Error("Ambiguous Medley swim hall resource");
  const base = api + "/" + pools[0].id;
  const [resources, schedule] = await Promise.all([fetchOfficial(base + "/Items", "json"),
    fetchOfficial(base + "/Schedule?itemId=0&periodStart=" + from + "&periodEnd=" + to, "json")]);
  return medleyLaneWindows(resources, schedule, from, to);
}

export async function collectSkarblacka(section, previous, home, fetchOfficial, trySource, checkedAt, today) {
  const $ = load(home);
  if ($("link[rel=canonical]").attr("href") !== section.website) return;
  const link = section.schedules.find(item => item.url === section.website + "bassangschema/");
  const to = new Date(Date.parse(today) + 6 * 86_400_000).toISOString().slice(0, 10);
  const [current, laneSchedule] = await Promise.all([trySource(municipalPage, () => municipalPool(fetchOfficial, checkedAt)),
    link && trySource(link.url, () => readLaneSchedule(section, link, fetchOfficial, today, to))]);
  let measurement = current;
  if (measurement === undefined && previous?.sources.details?.url.startsWith("https://norrkoping.se/download/")) {
    const pool = previous.pools.find(item => item.kind === "lap" && item.length);
    if (pool) measurement = { length: pool.length, source: previous.sources.details };
  }
  poolInventory(section, $, measurement);
  if (!link) return;
  let lanes;
  if (laneSchedule) {
    Object.assign(link, { from: today, to, windows: laneSchedule.windows, checkedAt });
    lanes = laneSchedule.lanes;
  } else {
    const old = previous?.schedules.find(item => item.url === link.url && item.from <= today && item.to >= today && item.checkedAt);
    if (old) {
      Object.assign(link, { from: old.from, to: old.to, windows: old.windows, checkedAt: old.checkedAt });
      if (measurement?.length === old.length && old.length) {
        lanes = previous.pools.find(pool => pool.kind === "lap" && pool.length === old.length)?.lanes;
      }
    }
  }
  if (measurement && lanes) {
    link.length = measurement.length;
    section.pools.find(pool => pool.kind === "lap" && pool.length === measurement.length).lanes = lanes;
  }
}
