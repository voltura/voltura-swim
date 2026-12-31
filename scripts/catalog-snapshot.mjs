import { appendFile, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { isCatalogue } from "../src/catalogue-schema.mjs";

export function isCatalogSnapshot(data) {
  return isCatalogue(data, 19);
}

// Failure-only diagnostics: report exact safe identifiers, never source text,
// credentials, URLs or catalogue values. The candidate must still fail closed.
export function invalidCatalogSnapshotSummary(data) {
  const validId = value => typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/u.test(value);
  const safeId = value => validId(value) ? value : "<invalid-id>";
  const duplicates = values => {
    const seen = new Set(), repeated = new Set();
    for (const value of values) {
      if (!validId(value)) continue;
      if (seen.has(value)) repeated.add(value);
      seen.add(value);
    }
    return [...repeated].sort();
  };
  const facilities = Array.isArray(data?.facilities) ? data.facilities : [];
  const sections = facilities.flatMap(f => Array.isArray(f?.sections) ? f.sections : []);
  const base = { version: 1, generatedAt: "2000-01-01T00:00:00Z", directories: [] };
  const invalid = [], duplicateFacilities = duplicates(facilities.map(f=>f?.id)),
    duplicateSections = duplicates(sections.map(s=>s?.id));
  for (const facility of facilities) {
    if (isCatalogue({ ...base, facilities: [facility] })) continue;
    const badSections = Array.isArray(facility?.sections) ? facility.sections.filter(section =>
      !isCatalogue({ ...base, facilities: [{ ...facility, sections: [section] }] }))
      .map(section=>safeId(section?.id)) : [];
    invalid.push(safeId(facility?.id) + (badSections.length ? "/" + badSections.slice(0, 10).join(",") : ""));
  }
  const format = (key, values) => values.length ? key + "=" + values.slice(0, 20).join(";") +
    (values.length > 20 ? ";+" + (values.length - 20) : "") : "";
  return [format("invalid", invalid), format("duplicate-facilities", duplicateFacilities),
    format("duplicate-sections", duplicateSections), facilities.length < 19 ? "too-few-facilities=" + facilities.length : ""]
    .filter(Boolean).join(" | ") || "invalid catalogue metadata or cross-record constraint";
}

export function openingHoursChecked(facilities, stamp) {
  return facilities.filter(facility => facility.sections.some(section => section.sources.hours.checkedAt === stamp)).length;
}

export function assertOpeningHoursCoverage(refreshed, failed, ...snapshots) {
  const baseline = Math.max(0, ...snapshots.filter(Boolean)
    .map(snapshot => openingHoursChecked(snapshot.facilities, snapshot.generatedAt)));
  if (failed && refreshed < baseline * 0.75) {
    throw new Error(`Catalogue refresh verified opening hours for only ${refreshed} facilities. Previous successful coverage was ${baseline}. The new snapshot was not written.`);
  }
}

const refreshedSectionFields = new Set(["hours", "holidays", "exceptions", "notices", "closure", "schedules", "sources"]);

function reviewedFacts(catalogue) {
  const facilities = new Map(catalogue.facilities.map(facility => {
    const facts = Object.fromEntries(Object.entries(facility).filter(([key]) =>
      key !== "sections" && key !== "classes" && key !== "babysim"));
    const sections = new Map(facility.sections.map(section => {
      const facts = Object.fromEntries(Object.entries(section).filter(([key]) => !refreshedSectionFields.has(key)));
      const sourceUrls = Object.fromEntries(Object.entries(section.sources).map(([key, value]) => [key, value?.url]));
      return [section.id, { ...facts, sourceUrls, scheduleUrls: section.schedules.map(schedule => schedule.url).sort() }];
    }));
    return [facility.id, { ...facts, sections, babysimSource: facility.babysim?.url }];
  }));
  return { facilities, coverage: catalogue.coverage };
}

export function newerCompatibleSnapshot(checkedIn, published) {
  return isCatalogSnapshot(checkedIn) && isCatalogSnapshot(published)
    && Date.parse(published.generatedAt) > Date.parse(checkedIn.generatedAt)
    && isDeepStrictEqual(reviewedFacts(published), reviewedFacts(checkedIn));
}

async function recover() {
  let summary = "The scheduled refresh failed. The last deployed catalogue remains live.";
  if (process.env.GITHUB_EVENT_NAME !== "schedule" && process.env.SWIM_LENOVO_TIMER !== "true") {
    const target = new URL("../public/data/catalog.v1.json", import.meta.url);
    const checkedIn = JSON.parse(await readFile(target, "utf8"));
    if (!isCatalogSnapshot(checkedIn)) throw new Error("The checked-in catalogue is invalid.");
    summary = "The build is using the checked-in catalogue and its original source timestamps.";
    if (process.env.SWIM_PREVIOUS_CATALOG) {
      try {
        const response = await fetch(process.env.SWIM_PREVIOUS_CATALOG, { signal: AbortSignal.timeout(10_000) });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const published = await response.text();
        if (newerCompatibleSnapshot(checkedIn, JSON.parse(published))) {
          const temp = new URL("catalog.recovery.tmp", target);
          await writeFile(temp, published);
          await rename(temp, target);
          summary = "The build is using the newer published catalogue with the same reviewed facility data.";
        }
      } catch (error) {
        console.warn("No compatible published catalogue restored:", error.message);
      }
    }
  }
  console.log("::warning title=Catalogue refresh failed::" + summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, "### Catalogue refresh failed\n\n" + summary +
      " See the refresh step for the error.\n").catch(error => console.warn("Could not write the refresh summary:", error.message));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await recover();
