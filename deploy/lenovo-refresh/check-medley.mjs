import { readFile } from "node:fs/promises";
import { importMedleyClasses, medleyClassesLink } from "../../scripts/classes.mjs";
import { fetchSourceResponse, readSourceResponse } from "../../scripts/source-response.mjs";

const catalogue = JSON.parse(await readFile(new URL("../../public/data/catalog.v1.json", import.meta.url), "utf8"));
const facility = catalogue.facilities.find(item => medleyClassesLink(item));
if (!facility) throw new Error("The catalogue has no public Medley booking page");

const checkedAt = new Date().toISOString();
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short" })
  .format(new Date(checkedAt));
const results = await importMedleyClasses(async (url, format) => {
  const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(16000) });
  if (!response.ok) throw new Error(`Medley facility directory returned HTTP ${response.status}`);
  return readSourceResponse(response, format);
}, (_url, run) => run(), [facility], date, checkedAt);
const timetable = results.get(facility.id);
if (timetable?.source.checkedAt !== checkedAt || timetable.date !== date || !Array.isArray(timetable.sessions)) {
  throw new Error("Medley did not return a freshly parsed timetable for the Stockholm date");
}
console.log(`Medley ${facility.id}: ${timetable.sessions.length} sessions for ${date}, checked at ${checkedAt}`);
