import { appendFile, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = value => typeof value?.url === "string" && typeof value.checkedAt === "string";

function isSection(section) {
  return typeof section?.id === "string" && typeof section.name === "string"
    && ["indoor", "outdoor", "mixed"].includes(section.environment)
    && source(section.sources?.hours) && source(section.sources?.facts)
    && ["hours", "holidays", "exceptions", "notices", "pools", "schedules", "booking"]
      .every(field => Array.isArray(section[field]))
    && section.hours.every(group => typeof group?.label === "string" && Array.isArray(group.week))
    && ["sauna", "hotTub", "gym", "classes"].every(key => {
      const available = section.amenities?.[key]?.available;
      return typeof available === "boolean" || available === null;
    });
}

export function isCatalogSnapshot(data) {
  return data?.version === 1 && Number.isFinite(Date.parse(data.generatedAt))
    && Array.isArray(data.directories) && Array.isArray(data.facilities) && data.facilities.length >= 19
    && new Set(data.facilities.map(facility => facility?.id)).size === data.facilities.length
    && data.facilities.every(facility => typeof facility?.id === "string" && /^[a-z0-9-]+$/u.test(facility.id)
      && ["name", "municipality", "operator"].every(field => typeof facility[field] === "string")
      && Array.isArray(facility.sections) && facility.sections.length && facility.sections.every(isSection));
}

function inventory(catalogue) {
  return catalogue.facilities.map(facility => JSON.stringify([facility.id, facility.name, facility.operator,
    facility.municipalityCode, facility.sections.map(section => JSON.stringify([
      section.id, section.name, section.sources.hours.url, section.sources.facts.url,
    ])).sort()])).sort().join("\n");
}

export function newerCompatibleSnapshot(checkedIn, published) {
  return isCatalogSnapshot(checkedIn) && isCatalogSnapshot(published)
    && Date.parse(published.generatedAt) > Date.parse(checkedIn.generatedAt)
    && inventory(published) === inventory(checkedIn);
}

async function recover() {
  let summary = "The scheduled refresh failed. The last deployed catalogue remains live.";
  if (process.env.GITHUB_EVENT_NAME !== "schedule") {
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
          summary = "The build is using the newer published catalogue with the same facilities and sources.";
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
