import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { reviewedCatalogueEnglish } from "../src/catalogue-phrases.ts";
import { englishForSource } from "../src/source-english.ts";
import { accessWording, hoursLabelNeedsReview } from "../src/source-policy.ts";

export function sourceTexts(catalogue) {
  const texts = new Map();
  const add = (value, operational = false) => {
    if (typeof value === "string" && value.trim()) texts.set(value, Boolean(operational || texts.get(value)));
  };
  const addOperational = value => add(value, true);
  const addIntervals = intervals => (intervals ?? []).forEach(interval => addOperational(interval.note));
  for (const facility of catalogue.facilities) {
    facility.classes?.sessions.forEach(item => add(item.name, accessWording(item.name)));
    for (const section of facility.sections) {
      for (const hours of section.hours) {
        add(hours.label, hoursLabelNeedsReview(hours.label));
        hours.notes.forEach(addOperational);
        hours.week.forEach(addIntervals);
      }
      for (const exception of section.exceptions) {
        add(exception.label, hoursLabelNeedsReview(exception.label ?? ""));
        addIntervals(exception.intervals);
      }
      for (const holiday of section.holidays) add(holiday.name);
      for (const pool of section.pools) add(pool.name, accessWording(pool.name));
      for (const notice of [section.closure, ...section.notices]) addOperational(notice?.text);
      for (const schedule of section.schedules) {
        add(schedule.title);
        schedule.windows?.forEach(window => window.activities.forEach(addOperational));
      }
      for (const link of [...section.booking, ...(section.visit?.links ?? [])]) add(link.title);
      section.visit?.notes?.forEach(addOperational);
      section.photos?.forEach(photo => add(photo.caption));
    }
  }
  return [...texts].sort(([a], [b]) => a.localeCompare(b, "sv"));
}

if (process.argv[2] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const catalogue = JSON.parse(await readFile(process.argv[2], "utf8"));
  const names = new Set(catalogue.facilities.flatMap(facility =>
    [facility.name, ...facility.sections.map(section => section.name)]));
  const items = sourceTexts(catalogue).filter(([text]) => !names.has(text)).map(([text, operational]) => ({
    text, operational, english: reviewedCatalogueEnglish(text) ?? englishForSource(text),
    names: [...names].filter(name => text.toLowerCase().includes(name.toLowerCase())),
  }));
  console.log(JSON.stringify(items));
}
