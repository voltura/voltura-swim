import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { isIP } from "node:net";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { load } from "cheerio";
import { extractText } from "unpdf";
import { amenityKeys, facilityAmenity, sectionAmenity } from "../src/model.ts";
import { noticeApplies, visitDisruption } from "../src/availability.ts";
import registry from "../data/registered-venues.json" with { type: "json" };
import babysim from "../data/babysim.json" with { type: "json" };
import { isCatalogSnapshot } from "./catalog-snapshot.mjs";
import { fetchSourceResponse, readSourceResponse, sourceDiagnostic } from "./source-response.mjs";
import { facilityPageText, reviewedAmenityOffers, visitorInfoLines } from "./visitor-amenities.mjs";

const dataUrl = "https://voltura.se/swim/data/";
const releasePattern = /^\d{8}T\d{9}Z$/u;
const terms = {
  sauna: /bastu|sauna/iu,
  hotTub: /bubbel(?:pool|bad)|jacuzzi|whirlpool|spabad|hot tub|massagepool/iu,
  gym: /\bgym(?:met)?\b|styrketräning/iu,
  classes: /gruppträning|vattengymp|vattenträning|vattenaerobics|aquafun/iu,
  babysim: /babysim|babybad|småbarnssim|baby- och minisim/iu,
  divingTower: /hopptorn|hoppplattform|svikt|trampolin/iu,
  cafe: /café|kafé|cafeteria|kiosk|bistro|servering|fikabröd/iu,
  accessible: /tillgänglig|bassänglift|poollift|bassänglyft|badrullstol|(?<!\p{L})ramp|handikapp|duschstol|rullstol|rwc|hwc/iu,
  relaxArea: /relax|spaavdelning|spaområde/iu,
  spa: /(?<!\p{L})(?:(?:dag|kväll|weekend|day|evening|havs|kust|hotel[l]?)\s*[-–‑]?\s*)?spa(?:et|n|ar|\s*[-–‑]?\s*(?:avdelning|område|behandling|entré|besök|ritual|paket|hotell|upplevelse)\p{L}*)?(?!\p{L})|wellness(?:\s+(?:area|centre|center))?|badhusritual/iu,
};
const normalize = text => text.replace(/[\s\u00a0]+/gu, " ").trim();
const host = url => url.hostname.replace(/^www\./u, "");
const stockholm = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" });

function publicUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.port || url.username || url.password ||
      !url.hostname.includes(".") || isIP(url.hostname) ||
      /\.(?:local|localhost|internal|test|invalid|lan|home|private)$/iu.test(url.hostname)) {
    throw new Error("Expected a public HTTPS source");
  }
  return url;
}

function sourceUrl(value) {
  const parsed = publicUrl(value);
  parsed.hash = "";
  return parsed.href;
}

async function download(url) {
  const response = await fetchSourceResponse(url, {
    headers: { "User-Agent": "VolturaSwim/1.0 (+https://swim.voltura.se)" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("HTTP " + response.status);
  }
  const format = (response.headers.get("content-type") ?? "").includes("application/pdf") || /\.pdf$/iu.test(new URL(url).pathname)
    ? "bytes" : "text";
  const body = await readSourceResponse(response, format);
  return { finalUrl: response.url || url, body, status: response.status };
}

function readPage({ finalUrl, status, body }) {
  if (typeof body !== "string") {
    return extractText(body, { mergePages: false }).then(({ text }) => ({
      finalUrl, status, pdf: text.map(normalize),
    }));
  }
  const $ = load(body);
  $("script,style,template,noscript").remove();
  return { finalUrl, status, $, lines: visitorInfoLines($) };
}

function cachePages(fetchPage) {
  const pages = new Map();
  const hostQueues = new Map();
  return url => {
    const key = sourceUrl(url);
    if (!pages.has(key)) {
      const hostname = host(new URL(key));
      const queue = hostQueues.get(hostname) ?? [Promise.resolve(), Promise.resolve(), Promise.resolve()];
      const page = queue.shift().then(() => fetchPage(key)).then(readPage).catch(error => ({
        error: sourceDiagnostic(error.message + (error.cause?.code ? " (" + error.cause.code + ")" : "")),
      }));
      queue.push(page);
      hostQueues.set(hostname, queue);
      pages.set(key, page);
    }
    return pages.get(key);
  };
}

function entrySources(facility, section, entry, venue, today) {
  const configured = venue ? [
    ...(venue.amenitiesPage ? [venue.amenitiesPage] : []),
    ...(venue.amenitiesPages ?? []),
    ...(venue.spaAmenityPages ?? []),
  ].filter(source => (!source.validTo || source.validTo >= today) &&
    (!source.keys?.length || source.keys.some(key => entry.amenities.includes(key)))) : [];
  const baby = entry.amenities.includes("babysim") && babysim[facility.id];
  const known = [
    ...(baby && (!baby.validTo || baby.validTo >= today) ? [baby.url] : []),
    ...entry.amenities.flatMap(key => [section.amenities[key]?.source?.url]),
    ...configured.map(source => source.url),
    section.sources.accessibility?.url, section.sources.amenities?.url, section.website,
    section.sources.facts.url, section.sources.details?.url, facility.directory,
  ].filter(Boolean);
  return [
    ...entry.sources.filter(source => !source.sectionId || source.sectionId === section.id),
    ...known.map(url => ({ url })),
  ];
}

function relatedPages(page, keys) {
  const $ = page.$;
  if (!$) return [];
  const region = $("main").length ? $("main") : $("article").first().length ? $("article").first() : $("body");
  const home = new URL(page.finalUrl);
  return region.find("a[href]").toArray().flatMap(node => {
    const link = $(node);
    if (link.closest("nav,aside,footer,header,[role='navigation']").length) return [];
    const label = normalize(link.text());
    if (/tillgänglighetsredogörelse|webbplatsens tillgänglighet/iu.test(label)) return [];
    if (!label || !keys.some(key => terms[key].test(label)) &&
        !/inför besöket|om (?:badet|spa)|(?:läs mer|boka).*(?:sim|spa)|bassänger|aktiviteter|frågor och svar|besöksinformation/iu.test(label)) return [];
    try {
      const url = publicUrl(new URL(link.attr("href"), home).href);
      if (host(url) !== host(home) || sourceUrl(url) === sourceUrl(home)) return [];
      return [{ url: url.href, label }];
    } catch { return []; }
  });
}

function evidence(page, source, facility, section, key) {
  if (page.error) return { url: source.url, outcome: "source-failure", error: page.error };
  const pageNumber = Number(new URL(source.url).hash.match(/^#page=(\d+)$/u)?.[1]);
  const titles = source.heading ? [source.heading] : facility.sections.length === 1 ? [section.name, facility.name]
    : facility.sections.filter(item => item.name === section.name).length === 1 ? [section.name] : [];
  const named = page.$ ? titles.map(title => facilityPageText(page.$, title)).find(lines => lines.length) : undefined;
  const lines = page.pdf ? (pageNumber ? [page.pdf[pageNumber - 1]].filter(Boolean) : page.pdf) : named ?? page.lines;
  const hits = lines.filter(line => terms[key].test(line));
  // Unscoped text and keyword matches are leads. Reviewers confirm the venue and visitor access.
  const offer = named && reviewedAmenityOffers(named, facility.name)[key];
  const queried = hits.slice(0, 4).map(line => {
    const stop = terms[key].exec(line).index;
    const start = Math.max(0, stop - 85);
    return line.slice(start, start + 300);
  });
  return {
    url: source.url, finalUrl: page.finalUrl, status: page.status,
    ...(named && { scopedTo: named[0] }),
    fingerprint: createHash("sha256").update(lines.join("\n")).digest("hex"),
    candidateValue: offer?.available ?? null,
    excerpts: queried,
    outcome: !lines.some(Boolean) ? "unreadable" : hits.length ? "review" : "no-evidence",
  };
}

function parseBatch(batch, catalogue) {
  if (!Array.isArray(batch) || !batch.length || batch.length > 100) throw new Error("Batch must contain 1–100 facilities");
  const facilities = new Map(catalogue.facilities.map(facility => [facility.id, facility]));
  const seen = new Set();
  return batch.map(value => {
    const entry = typeof value === "string" ? { id: value } : value;
    const facility = facilities.get(entry?.id);
    if (!facility || seen.has(entry.id)) throw new Error("Unknown or duplicate facility: " + entry?.id);
    seen.add(entry.id);
    const amenities = entry.amenities ?? amenityKeys;
    if (!Array.isArray(amenities) || !amenities.length || new Set(amenities).size !== amenities.length ||
        amenities.some(key => !amenityKeys.includes(key))) throw new Error("Invalid amenities for " + entry.id);
    const sources = entry.sources ?? [];
    if (!Array.isArray(sources) || sources.length > 6) throw new Error("Expected up to six candidate URLs for " + entry.id);
    for (const source of sources) {
      publicUrl(source?.url);
      if (source.heading !== undefined && (typeof source.heading !== "string" || !source.heading.trim()) ||
          source.sectionId !== undefined && !facility.sections.some(section => section.id === source.sectionId) ||
          source.heading && facility.sections.length > 1 && !source.sectionId) {
        throw new Error("Invalid source scope for " + entry.id);
      }
    }
    return { facility, amenities, sources };
  });
}

export function amenityBaseline(catalogue, date) {
  return Object.fromEntries(amenityKeys.map(key => {
    const counts = { yes: 0, no: 0, unknown: 0 };
    for (const facility of catalogue.facilities) {
      const value = facilityAmenity(facility, key, date).available;
      counts[value === null ? "unknown" : value ? "yes" : "no"]++;
    }
    return [key, counts];
  }));
}

export function amenityChanges(before, after, date) {
  const latest = new Map(after.facilities.map(facility => [facility.id, facility]));
  const old = new Set(before.facilities.map(facility => facility.id));
  const facilityChanges = [];
  const sectionChanges = [];
  for (const prior of before.facilities) {
    const current = latest.get(prior.id);
    if (!current) continue;
    const sections = new Map([...prior.sections, ...current.sections].map(section => [section.id, section.name]));
    for (const key of amenityKeys) {
      const previous = facilityAmenity(prior, key, date).available;
      const next = facilityAmenity(current, key, date).available;
      if (previous !== next) facilityChanges.push({ id: current.id, name: current.name, amenity: key, previous, next });
      for (const [sectionId, sectionName] of sections) {
        const oldSection = prior.sections.find(section => section.id === sectionId);
        const newSection = current.sections.find(section => section.id === sectionId);
        const oldValue = oldSection ? sectionAmenity(oldSection, key, date) : { available: null };
        const newValue = newSection ? sectionAmenity(newSection, key, date) : { available: null };
        if (oldValue.available === newValue.available && oldValue.count === newValue.count &&
            oldValue.source?.url === newValue.source?.url) continue;
        sectionChanges.push({ id: current.id, sectionId, sectionName, amenity: key, previous: oldValue, next: newValue });
      }
    }
  }
  return {
    generatedAt: after.generatedAt, baseline: amenityBaseline(after, date),
    addedFacilities: after.facilities.filter(facility => !old.has(facility.id)).map(facility => facility.id),
    removedFacilities: before.facilities.filter(facility => !latest.has(facility.id)).map(facility => facility.id),
    facilityChanges, sectionChanges,
  };
}

export function amenityConflicts(catalogue, date) {
  const rows = [];
  for (const facility of catalogue.facilities) {
    const { id, name, babysim: offer, classes, sections } = facility;
    for (const [amenity, end, source] of [
      ["babysim", offer?.validTo, offer], ["classes", classes?.date, classes?.source],
    ]) {
      if (end && end < date && facilityAmenity(facility, amenity).available === true &&
        facilityAmenity(facility, amenity, date).available !== true) {
        rows.push({ id, name, amenity, outcome: "excluded", reason: "expired-offer", url: source.url, to: end });
      }
    }
    for (const section of sections) {
      for (const notice of [section.closure, ...section.notices]) {
        if (!notice || !noticeApplies(notice, date)) continue;
        const isClosure = notice === section.closure;
        const renovation = isClosure && section.environment !== "outdoor" &&
          /renover|tills\s*vidare|tillfälligt stängt|planerat underhåll|stängt för allmänheten/iu.test(notice.text);
        const namesDisruption = !isClosure && visitDisruption(section, notice, date) &&
          /stäng|ur funktion|avstäng|inställ|flytt|uppehåll/iu.test(notice.text);
        const keys = notice.unavailableAmenities ?? amenityKeys.filter(key =>
          renovation || namesDisruption && terms[key].test(notice.text));
        for (const amenity of keys) {
          const listed = sectionAmenity(section, amenity).available === true ||
            sections.length === 1 && facilityAmenity(facility, amenity).available === true;
          if (!listed) continue;
          const outcome = !notice.unavailableAmenities ? "review"
            : facilityAmenity(facility, amenity, date).available === true ? "section-excluded" : "excluded";
          rows.push({ id, name, sectionId: section.id, amenity, outcome, reason: "status-notice",
            url: notice.url, excerpt: notice.text, from: notice.from, to: notice.to });
        }
      }
    }
  }
  return rows;
}

export async function auditAmenities(catalogue, batch, { fetchPage = download, checkedAt = new Date().toISOString(), onlyUnknown = false } = {}) {
  const venues = new Map(registry.map(venue => [venue.id, venue]));
  const getPage = cachePages(fetchPage);
  const review = [];
  const today = stockholm.format(new Date(checkedAt));
  const revisitOn = stockholm.format(new Date(Date.parse(checkedAt) + 90 * 86_400_000));
  const entries = parseBatch(batch, catalogue);
  async function reviewFacility(entry) {
    const rows = [];
    const { facility } = entry;
    const amenities = onlyUnknown ? entry.amenities.filter(key => facilityAmenity(facility, key, today).available === null) : entry.amenities;
    if (!amenities.length) return rows;
    for (const section of facility.sections) {
      const sources = new Map();
      const addSource = source => {
        if (sources.size >= 6) return;
        try {
          const key = publicUrl(source.url).href;
          if (!sources.has(key)) sources.set(key, source);
        } catch { /* Older catalogue URLs are not suitable for this fetcher. */ }
      };
      const seedSources = entrySources(facility, section, { ...entry, amenities }, venues.get(section.id), today);
      for (const source of seedSources) {
        if (sources.size >= (entry.sources.length === 6 ? 6 : 5)) break;
        addSource(source);
      }
      const knownPages = await Promise.all([...sources.values()].map(source => getPage(source.url)));
      knownPages.flatMap(page => relatedPages(page, amenities)).forEach(addSource);
      const pages = await Promise.all([...sources.values()].map(async source => [source, await getPage(source.url)]));
      for (const key of amenities) {
        const observations = pages.map(([source, page]) => evidence(page, source, facility, section, key));
        const values = [...new Set(observations.map(item => item.candidateValue).filter(value => typeof value === "boolean"))];
        const filter = facilityAmenity(facility, key, today);
        rows.push({
          id: facility.id, facility: facility.name, operator: facility.operator,
          sectionId: section.id, section: section.name, environment: section.environment,
          amenity: key, filterValue: filter.available, filterSource: filter.source, current: sectionAmenity(section, key, today),
          candidateValue: values.length === 1 ? values[0] : null, checkedAt,
          outcome: values.length > 1 ? "conflicting-leads"
            : observations.some(item => item.outcome === "review") ? "review"
            : observations.some(item => item.outcome === "source-failure" || item.outcome === "unreadable") ? "incomplete" : "unresolved",
          revisitOn, observations,
        });
      }
    }
    return rows;
  }
  for (let i = 0; i < entries.length; i += 4) {
    const batchRows = await Promise.all(entries.slice(i, i + 4).map(reviewFacility));
    review.push(...batchRows.flat());
  }
  return review;
}

export async function auditSpas(catalogue, { fetchPage = download } = {}) {
  const venues = new Map(registry.map(venue => [venue.id, venue]));
  const getPage = cachePages(fetchPage);
  const rows = catalogue.facilities.flatMap(facility => facility.sections.map(section => ({ facility, section })));
  const review = [];
  async function reviewSection({ facility, section }) {
    const venue = venues.get(section.id);
    const urls = new Set();
    const addSource = value => {
      try { urls.add(publicUrl(value).href); }
      catch { /* Older catalogue URLs are not suitable for this fetcher. */ }
    };
    for (const url of [section.spaSource, section.website, section.sources.facts.url, section.sources.details?.url,
      venue?.spaAmenityPages?.[0]?.url, ...section.visit?.links.filter(link => terms.spa.test(link.title)).map(link => link.url) ?? []]) {
      if (url) addSource(url);
      if (urls.size === 3) break;
    }
    const pages = await Promise.all([...urls].map(async url => [{ url }, await getPage(url)]));
    const link = pages.flatMap(([, page]) => relatedPages(page, ["spa"])).find(({ url, label }) =>
      terms.spa.test(label) && !urls.has(url));
    if (link) pages.push([link, await getPage(link.url)]);
    const observations = pages.map(([source, page]) => evidence(page, source, facility, section, "spa"));
    return {
      id: facility.id, facility: facility.name, sectionId: section.id, section: section.name, spaSource: section.spaSource,
      outcome: observations.some(item => item.outcome === "review") ? "review"
        : !observations.length || observations.some(item => item.outcome !== "no-evidence") ? "incomplete" : "no-evidence",
      observations,
    };
  }
  for (let i = 0; i < rows.length; i += 16) {
    review.push(...await Promise.all(rows.slice(i, i + 16).map(reviewSection)));
  }
  return review;
}

async function readJson(path) {
  return JSON.parse((await readFile(path, "utf8")).replace(/^\uFEFF/u, ""));
}

async function remoteJson(url) {
  const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(20_000), cache: "no-cache" });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("HTTP " + response.status + " for " + url);
  }
  return readSourceResponse(response, "json");
}

async function main() {
  const { values } = parseArgs({ options: {
    release: { type: "string" }, catalog: { type: "string" }, batch: { type: "string" },
    compare: { type: "string" }, conflicts: { type: "boolean" }, "only-unknown": { type: "boolean" }, spas: { type: "boolean" }, help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("Usage: node scripts/audit-amenities.mjs [--release current|RELEASE | --catalog PATH] [--batch PATH] [--only-unknown] [--spas] [--conflicts] [--compare PATH]");
    return;
  }
  if (values.release && values.catalog) throw new Error("Select --release or --catalog");
  const checkedAt = new Date().toISOString();
  const today = stockholm.format(new Date(checkedAt));
  let release;
  let catalogue;
  if (values.catalog) {
    catalogue = await readJson(values.catalog);
  } else {
    release = values.release && values.release !== "current" ? values.release : (await remoteJson(dataUrl + "current.v1.json")).release;
    if (!releasePattern.test(release)) throw new Error("Invalid catalogue release ID");
    catalogue = await remoteJson(dataUrl + "releases/" + release + "/catalog.v1.json");
  }
  if (!isCatalogSnapshot(catalogue)) throw new Error("Invalid catalogue snapshot");
  const report = { checkedAt, release, generatedAt: catalogue.generatedAt, facilities: catalogue.facilities.length, baseline: amenityBaseline(catalogue, today) };
  if (values.conflicts) report.conflicts = amenityConflicts(catalogue, today);
  if (values.batch) report.review = await auditAmenities(catalogue, await readJson(values.batch), { checkedAt, onlyUnknown: values["only-unknown"] });
  if (values.spas) report.spaReview = await auditSpas(catalogue);
  if (values.compare) {
    const candidate = await readJson(values.compare);
    if (!isCatalogSnapshot(candidate)) throw new Error("Invalid comparison catalogue");
    report.comparison = amenityChanges(catalogue, candidate, today);
  }
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(sourceDiagnostic(error.message));
    process.exitCode = 1;
  });
}
