import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
import { amenityKeys } from "../src/model.ts";
import { facilityThumbnails } from "../src/photos.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { refreshNordicCatalogue } from "./prepare-nordic-catalogue.mjs";

const root = new URL("../", import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));
const sorted = items => [...items].sort();
const text = s => typeof s === "string" && s.trim().length > 0;
const web = s => {
  try {
    const u = new URL(s);
    return /^https?:$/u.test(u.protocol) && !u.username && !u.password;
  } catch { return false; }
};

// Classify directory links separately from primary venue evidence. A bookable
// operator page on a reservation service is not automatically an aggregator.
const aggregators = ["svom.no", "badelandene.no", "visitnorway.no", "visitnorway.com",
  "tripadvisor.com", "tripadvisor.no", "booking.com", "swimmersguide.com", "swimcheck.com", "badeplasser.no"];
export function aggregator(url) {
  const host = new URL(url).hostname;
  return aggregators.some(domain => host === domain || host.endsWith("." + domain));
}

export async function probe(url, request = fetch, timeout = 15000) {
  const steps = [];
  const signal = AbortSignal.timeout(timeout);
  try {
    let current = new URL(url);
    current.hash = "";
    while (true) {
      if (!web(current) || current.protocol !== "https:" && steps.length) return { steps, error: "unsafe redirect" };
      if (steps.some(step => step.url === current.href) || steps.length >= 6) return { steps, error: "redirect loop or limit" };
      const response = await request(current, { redirect: "manual", signal,
        headers: { "user-agent": "VolturaSwim/1.0 (+https://swim.voltura.se/)", accept: "*/*" } });
      const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      const step = { url: current.href, status: response.status, type };
      steps.push(step);
      await response.body?.cancel();
      if (![301,302,303,307,308].includes(response.status)) return { steps };
      const location = response.headers.get("location");
      if (!location) return { steps, error: "missing redirect location" };
      current = new URL(location, current);
      current.hash = "";
    }
  } catch (e) {
    return { steps, error: signal.aborted ? "timeout" : e.cause?.code ?? e.code ?? e.name };
  }
}

export function linkIssues(result, photo) {
  const { steps, error } = result;
  const last = steps.at(-1);
  const flags = [];
  if (steps.some(s => s.status >= 300 && s.status < 400)) flags.push("redirect");
  if (error) flags.push(error);
  if (last && last.status >= 400) flags.push("HTTP " + last.status);
  if (photo && last?.status >= 200 && last.status < 300 && (last.status === 204 || !last.type.startsWith("image/"))) flags.push("non-image response");
  return flags;
}

async function checkAll(urls) {
  const results = new Map(), hosts = new Map();
  for (const url of urls) {
    const key = new URL(url);
    key.hash = "";
    if (results.has(key.href)) continue;
    results.set(key.href, null);
    if (!hosts.has(key.hostname)) hosts.set(key.hostname, []);
    hosts.get(key.hostname).push(key.href);
  }
  // Serialize each origin and bound global concurrency. Long queues start first.
  const queues = [...hosts.values()].sort((a,b) => b.length - a.length);
  console.log(`Checking ${results.size} distinct addresses on ${queues.length} hosts`);
  async function worker() {
    while (queues.length) {
      const queue = queues.shift();
      for (const url of queue) {
        results.set(url, await probe(url));
        if (queue.length > 1) await wait(180);
      }
    }
  }
  await Promise.all(Array.from({ length: 12 }, worker));
  return Object.fromEntries(urls.map(url => {
    const key = new URL(url);
    key.hash = "";
    return [url, results.get(key.href)];
  }));
}

export function links(value, path = "", refs = []) {
  if (typeof value === "string" && /^https?:/iu.test(value)) {
    refs.push({ path, url: value, photo: /photos\[\d+\]\.(url|preview)$/u.test(path) });
  } else if (Array.isArray(value)) {
    value.forEach((v,i) => links(v, path + "[" + i + "]", refs));
  } else if (value && typeof value === "object") {
    for (const [k,v] of Object.entries(value)) links(v, path + "." + k, refs);
  }
  return refs;
}

async function collect() {
  const seed = await read("public/pilots/no/catalog.v1.json");
  const photos = await read("data/reviewed-photos.json");
  const base = "https://voltura.se/swim/data/no/";
  const get = async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(url + " HTTP " + response.status);
    return response.json();
  };
  const pointer = await get(base + "current.v1.json");
  if (!/^\d{8}T\d{9}Z$/u.test(pointer.release)) throw Error("Invalid Norway publication");
  const live = await get(base + "releases/" + pointer.release + "/catalog.v1.json");
  if (live.market !== "no" || live.generatedAt !== pointer.generatedAt || !Array.isArray(live.facilities)) throw Error("Wrong catalogue");
  const routes = new Map();
  const now = new Date();
  const unexpected = () => { throw Error("Unexpected source fetch during planning"); };
  await refreshNordicCatalogue(structuredClone(seed), { now, plan(id, field, adapter, url) {
    if (!routes.has(id)) routes.set(id, []);
    routes.get(id).push({ field, adapter, url });
  }, download: unexpected, fetchImpl: unexpected, canStartSource: unexpected, norwegianBrowser: unexpected, report() {} });
  const seedById = new Map(seed.facilities.map(f => [f.id, f]));
  const liveById = new Map(live.facilities.map(f => [f.id, f]));
  const entries = sorted(new Set([...seedById.keys(), ...liveById.keys()])).map(id => {
    const local = seedById.get(id), published = liveById.get(id);
    const facility = published ?? local;
    const refs = [...links(local, "seed"), ...links(published, "live")];
    for (const section of facility.sections) {
      for (const photo of section.photos ?? []) {
        const thumbnail = live.cardThumbnails?.[photo.url];
        if (thumbnail) refs.push({ path: "live." + section.id + ".thumbnail", url: thumbnail + "-400.webp", photo: true });
      }
      links(photos[section.id], "reviewed." + section.id + ".photos", refs);
      links(routes.get(section.id), "collectors." + section.id, refs);
    }
    return { facility, local, published, refs };
  });
  const shared = [seed,live].flatMap(c => links({ directories: c.directories, coverage: c.coverage }, c === seed ? "seed" : "live"));
  const urls = sorted(new Set([...shared,...entries.flatMap(e => e.refs)].map(r => r.url).filter(web)));
  const checks = await checkAll(urls);
  return { entries, shared, checks, release: pointer.release, checkedAt: now.toISOString(),
    schema: { seed: isCatalogue(seed), live: isCatalogue(live) } };
}

// A null day means unknown and [] means closed. Neither is invalid.
function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}
export function validGroup(group) {
  return !!group && ["swim","entry","gym"].includes(group.kind) && text(group.label) &&
    web(group.source?.url) && Number.isFinite(Date.parse(group.source?.checkedAt)) &&
    [group.validFrom, group.validTo].every(d => d === undefined || validDate(d)) &&
    (!group.validFrom || !group.validTo || group.validFrom <= group.validTo) &&
    Array.isArray(group.week) && group.week.length === 7 &&
    group.week.every(day => day === null || Array.isArray(day) && day.every(slot =>
      Number.isInteger(slot?.start) && Number.isInteger(slot?.end) &&
      slot.start >= 0 && slot.start < slot.end && slot.end <= 1440));
}

function metadata(section, today) {
  const issues = [];
  if (!web(section.website)) issues.push("missing or invalid official website");
  if (!Array.isArray(section.hours)) issues.push("malformed hours");
  else {
    const swim = section.hours.filter(h => h?.kind === "swim");
    if (!swim.length) issues.push(section.reservationOnly ? "booking only, no swim timetable" : "no swim timetable");
    section.hours.forEach((g,i) => {
      if (!validGroup(g)) issues.push("malformed hours group " + (i + 1));
    });
    const good = swim.filter(validGroup);
    if (good.length && good.every(g => g.validTo && g.validTo < today)) issues.push("expired swim timetable");
    const current = good.filter(g => (!g.validFrom || g.validFrom <= today) && (!g.validTo || g.validTo >= today));
    if (good.length && !current.length && !issues.includes("expired swim timetable")) issues.push("no current swim timetable");
    if (current.length && current.every(g => g.week.every(d => d === null))) issues.push("all swim days unknown");
  }
  if (!section.pools?.length) issues.push("no basin records");
  const pools = (section.pools ?? []).map((p,i) => {
    const missing = [];
    if (!Number.isFinite(p.length) || p.length <= 0) missing.push("length");
    if (p.temperatureMinimum == null && p.temperature == null) missing.push("temperature");
    else if (p.temperature != null && !(Number.isFinite(p.temperature) ||
      Array.isArray(p.temperature) && p.temperature.length === 2 && p.temperature.every(Number.isFinite) &&
      p.temperature[0] <= p.temperature[1])) missing.push("invalid temperature");
    return { name: p.name || "Basin " + (i + 1), missing };
  });
  const unknown = amenityKeys.filter(k => typeof section.amenities?.[k]?.available !== "boolean");
  if (unknown.length === amenityKeys.length) issues.push("no confirmed amenities");
  const photos = (section.photos ?? []).map(p => {
    const missing = [];
    if (!web(p.url)) missing.push("image URL");
    if (!web(p.source)) missing.push("source URL");
    if (!text(p.publisher)) missing.push("publisher");
    if (!text(p.caption)) missing.push("caption");
    if (p.license && (!text(p.license.name) || !web(p.license.url))) missing.push("licence details");
    return { url: p.url, missing };
  });
  if (!photos.length) issues.push("no photos");
  return { id: section.id, issues, unknown, pools, photos };
}

function summarizeLinks(refs, checks) {
  const index = new Map();
  for (const { url, path, photo } of refs) {
    if (!index.has(url)) index.set(url, { url, paths: [], photo: false });
    const item = index.get(url);
    item.paths.push(path);
    item.photo ||= photo;
  }
  return [...index.values()].map(({url, paths, photo}) => {
    const result = checks[url];
    const flags = result ? linkIssues(result, photo) : ["invalid URL"];
    const directory = paths.every(path => path.endsWith(".directory") || path.endsWith(".sources.directory.url") || path.includes(".coverage[") ||
      path.includes(".directories["));
    if (result && !photo && (aggregator(url) || result.steps.some(s => aggregator(s.url)))) {
      flags.push(directory ? "directory reference" : "aggregator evidence");
    }
    if (url.startsWith("http:")) flags.push("insecure URL");
    return { url, paths, photo, flags };
  });
}

export function buildReport({ entries, shared, checks, release, checkedAt, schema }) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(new Date(checkedAt));
  const covers = facilityThumbnails(entries.map(e => e.facility));
  const groups = new Map();
  for (const { facility: f, local, published, refs } of entries) {
    const code = f.municipalityCode;
    if (!groups.has(code)) groups.set(code, { code, name: f.municipality, venues: [] });
    const sections = f.sections.map(s => metadata(s, today));
    const links = summarizeLinks(refs, checks);
    const issues = [];
    if (!local) issues.push("missing from seed");
    if (!published) issues.push("missing from publication");
    if (!f.sections.some(s => covers.has(s.id))) issues.push("no eligible cover");
    if (links.some(l => l.flags.some(flag => flag !== "directory reference"))) issues.push("URL review");
    if (sections.some(s => s.issues.length || s.unknown.length ||
        s.pools.some(p => p.missing.length) || s.photos.some(p => p.missing.length))) issues.push("metadata review");
    groups.get(code).venues.push({ id: f.id, name: f.name, issues, sections, links });
  }
  const municipalities = [...groups.values()].sort((a,b) => a.name.localeCompare(b.name, "nb"));
  for (const group of municipalities) group.venues.sort((a,b) => a.name.localeCompare(b.name, "nb"));
  const venues = municipalities.flatMap(m => m.venues);
  const count = test => venues.filter(test).length;
  const anySection = test => count(v => v.sections.some(test));
  const anyLink = test => count(v => v.links.some(test));
  const summary = {
    municipalities: municipalities.length, venues: venues.length, urls: Object.keys(checks).length,
    httpErrors: anyLink(l => l.flags.some(f => /^HTTP [45]/u.test(f))),
    redirects: anyLink(l => l.flags.includes("redirect")),
    transportErrors: anyLink(l => checks[l.url]?.error),
    aggregators: anyLink(l => l.flags.includes("aggregator evidence")),
    imageIssues: anyLink(l => l.photo && l.flags.some(f => f !== "redirect")),
    noPhotos: anySection(s => !s.photos.length),
    missingAttribution: anySection(s => s.photos.some(p => p.missing.length)),
    missingCover: count(v => v.issues.includes("no eligible cover")),
    noTimetable: anySection(s => s.issues.includes("no swim timetable")),
    bookingOnlyWithoutTimetable: anySection(s => s.issues.includes("booking only, no swim timetable")),
    invalidHours: anySection(s => s.issues.some(f => f.startsWith("malformed hours"))),
    noBasinData: anySection(s => s.issues.includes("no basin records")),
    missingLength: anySection(s => s.pools.some(p => p.missing.includes("length"))),
    missingTemperature: anySection(s => s.pools.some(p => p.missing.some(field => field.includes("temperature")))),
    noAmenityAnswers: anySection(s => s.unknown.length === amenityKeys.length),
    unknownAmenities: anySection(s => s.unknown.length),
  };
  return { release, checkedAt, schema, summary, municipalities, shared: summarizeLinks(shared, checks), checks };
}

// Preserve complete HTTP evidence in JSON and keep the reading copy focused on exceptions.
export function markdown(report) {
  const { summary: s, checks } = report;
  const lines = ["# Norway venue audit", "",
    `Published release \`${report.release}\` checked at ${report.checkedAt}.`, "",
    `**${s.venues} venues · ${s.municipalities} municipalities · ${s.urls} distinct URLs**`, "",
    "Metadata reflects the public release, falling back to the seed for unpublished venues. Link checks also include seed evidence, reviewed images and scheduled collectors. JSON paths identify which records use each address.",
    "", "Counts below are venues and can overlap. A failed GET may indicate a temporary block. Redirects and known directories need review, and a successful response alone does not establish authority or image rights. Unknown amenities are not negative answers. Basin measurements may be inapplicable at saunas.", "",
    "| Review item | Venues |", "| --- | ---: |"];
  for (const [label, key] of [
    ["HTTP 4xx or 5xx", "httpErrors"], ["Redirects", "redirects"], ["Transport errors or timeouts", "transportErrors"],
    ["Aggregator outside a directory field", "aggregators"], ["Photo request or content issue", "imageIssues"],
    ["No photos", "noPhotos"], ["Missing photo details", "missingAttribution"], ["No eligible cover", "missingCover"],
    ["No swim timetable outside booking-only venues", "noTimetable"], ["Booking only without a timetable", "bookingOnlyWithoutTimetable"],
    ["Malformed hours", "invalidHours"], ["No basin records", "noBasinData"], ["Basin length missing", "missingLength"],
    ["Basin temperature missing or invalid", "missingTemperature"], ["All amenities unknown", "noAmenityAnswers"],
    ["One or more unknown amenities", "unknownAmenities"],
  ]) lines.push(`| ${label} | ${s[key]} |`);
  function describe(link) {
    const trace = checks[link.url]?.steps.map(step => step.status).join(" → ");
    const type = link.photo && checks[link.url]?.steps.at(-1)?.type;
    return [link.photo ? "Image" : "Source", sorted(new Set(link.paths.map(p => p.split(".")[0]))).join("/"),
      link.flags.join(", "), trace, type, "<" + link.url + ">"].filter(Boolean).join(" · ");
  }
  for (const group of report.municipalities) {
    lines.push("", `## ${group.name} (${group.code})`);
    for (const venue of group.venues) {
      lines.push("", `### ${venue.name} · \`${venue.id}\``, "");
      if (!venue.issues.length) lines.push("- No issues detected by these checks.");
      for (const issue of venue.issues.filter(i => !i.endsWith(" review"))) lines.push("- " + issue);
      for (const link of venue.links) if (link.flags.some(flag => flag !== "directory reference")) lines.push("- " + describe(link));
      for (const section of venue.sections) {
        if (venue.sections.length > 1) lines.push("- Section " + section.id);
        for (const issue of section.issues) lines.push("- " + issue);
        if (section.unknown.length) lines.push("- Unknown filters · " + section.unknown.join(", "));
        for (const pool of section.pools) if (pool.missing.length) lines.push("- " + pool.name + " · check " + pool.missing.join(", "));
        for (const p of section.photos) if (p.missing.length) lines.push("- Check " + p.missing.join(", ") + " · " + (p.url ?? "missing image URL"));
      }
    }
  }
  lines.push("", "## Shared directories and municipal sources", "");
  for (const link of report.shared) if (link.flags.length) lines.push("- " + describe(link));
  return lines.join("\n") + "\n";
}

async function main() {
  const report = buildReport(await collect());
  const directory = new URL("reports/", root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("norway-venue-audit.json", directory), JSON.stringify(report, null, 2) + "\n");
  await writeFile(new URL("norway-venue-audit.md", directory), markdown(report));
  console.log(report.summary);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
