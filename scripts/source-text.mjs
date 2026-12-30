import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { languages } from "../src/i18n.ts";
import { reviewedBooking, reviewedCatalogueEnglish } from "../src/catalogue-phrases.ts";
import { englishForSource } from "../src/source-english.ts";
import { accessWording, hoursLabelNeedsReview } from "../src/source-policy.ts";

// Combine the per-language app assets for the publisher and iPhone bundle.
export async function reviewedLabels(catalogue) {
  const localized = Object.create(null);
  const contacts = catalogue ? sourceTexts(catalogue).filter(([text]) => reviewedBooking(text, "en")) : [];
  for (const locale of ["*", ...Object.keys(languages).filter(key => key !== "sv" && key !== "en")]) {
    const file = locale === "*" ? "common" : "label-" + locale;
    const url = new URL(`../data/catalogue-localized/${file}.json`, import.meta.url);
    for (const [source, copy] of Object.entries(JSON.parse(await readFile(url, "utf8")))) {
      (localized[source] ??= {})[locale] = copy;
    }
    if (locale !== "*") for (const [source] of contacts) {
      (localized[source] ??= {})[locale] = reviewedBooking(source, locale);
    }
  }
  return localized;
}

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
      for (const holiday of section.holidays) add(typeof holiday === "string" ? holiday : holiday.name);
      for (const pool of section.pools) add(pool.name, accessWording(pool.name));
      for (const notice of [section.closure, ...section.notices]) addOperational(notice?.text);
      for (const schedule of section.schedules) {
        add(schedule.title ?? schedule.label);
        schedule.windows?.forEach(window => window.activities.forEach(addOperational));
      }
      for (const link of [...section.booking, ...(section.visit?.links ?? [])]) add(link.title ?? link.label);
      for (const admission of section.admission ?? []) {
        // Prices and conditions may only use reviewed wording, even if an
        // identical string also occurs in an unrestricted photo caption.
        addOperational(admission.title);
        addOperational(admission.scope);
        admission.prices.forEach(addOperational);
        admission.terms.forEach(addOperational);
      }
      addOperational(section.amenities?.classes?.guidance);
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
  const localized = await reviewedLabels(catalogue);
  const foldedNames = [...names].map(name => [name, name.toLowerCase()]);
  const items = sourceTexts(catalogue).filter(([text]) => !names.has(text)).map(([text, operational]) => {
    const folded = text.toLowerCase();
    return {
      text, operational, english: reviewedCatalogueEnglish(text) ?? englishForSource(text),
      reviewed: Object.hasOwn(localized, text) ? localized[text] : undefined,
      names: foldedNames.filter(([, key]) => folded.includes(key)).map(([name]) => name),
    };
  });
  console.log(JSON.stringify(items));
}
