import { appendFile, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { visitorAmenityKeys } from "../src/model.ts";

const source = value => typeof value?.url === "string" && typeof value.checkedAt === "string"
  && (value.referenceDate === undefined || /^\d{4}-\d{2}-\d{2}$/u.test(value.referenceDate));
const text = value => typeof value === "string";
const list = (value, check) => Array.isArray(value) && value.every(check);
const bounds = value => Number.isFinite(value?.start) && Number.isFinite(value?.end)
  && value.start >= 0 && value.start < value.end && value.end <= 1440;
const link = value => text(value?.url) && text(value.title ?? value.label);
const notice = value => text(value?.url) && text(value.text);

function isSection(section) {
  return typeof section?.id === "string" && typeof section.name === "string"
    && (section.address === undefined || text(section.address))
    && ["indoor", "outdoor", "mixed"].includes(section.environment)
    && source(section.sources?.hours) && source(section.sources?.facts)
    && list(section.hours, group => text(group?.label) && source(group.source) && list(group.notes, text)
      && list(group.week, day => day === null || list(day, bounds)) && group.week.length === 7)
    && list(section.holidays, value => text(value?.name))
    && list(section.exceptions, value => text(value?.from) && text(value.to)
      && (value.cap === undefined || (Number.isFinite(value.cap) && value.cap >= 0 && value.cap <= 1440))
      && (value.intervals === undefined || list(value.intervals, bounds)))
    && (!section.closure || notice(section.closure))
    && list(section.notices, notice)
    && list(section.pools, pool => text(pool?.name))
    && list(section.schedules, value => link(value) && (!value.windows || list(value.windows, bounds)))
    && list(section.booking, link)
    && (!section.visit || (list(section.visit.notes ?? [], text) && list(section.visit.links ?? [], link)))
    && (!section.photos || list(section.photos, photo => text(photo?.url) && text(photo.caption)))
    && ["sauna", "hotTub", "gym", "classes", ...visitorAmenityKeys.filter(key => Object.hasOwn(section.amenities ?? {}, key))].every(key => {
      const available = section.amenities?.[key]?.available;
      return typeof available === "boolean" || available === null;
    });
}

export function isCatalogSnapshot(data) {
  const valid = data?.version === 1 && Number.isFinite(Date.parse(data.generatedAt))
    && list(data.directories, source) && Array.isArray(data.facilities) && data.facilities.length >= 19
    && new Set(data.facilities.map(facility => facility?.id)).size === data.facilities.length
    && data.facilities.every(facility => typeof facility?.id === "string" && /^[a-z0-9-]+$/u.test(facility.id)
      && ["name", "municipality", "operator"].every(field => typeof facility[field] === "string")
      && Array.isArray(facility.sections) && facility.sections.length && facility.sections.every(isSection)
      && (!facility.classes || list(facility.classes.sessions, value => text(value?.name) && bounds(value))));
  if (!valid) return false;
  const sectionIds = data.facilities.flatMap(facility => facility.sections.map(section => section.id));
  return new Set(sectionIds).size === sectionIds.length;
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
