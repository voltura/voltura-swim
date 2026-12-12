import type { Facility } from "./model.ts";

export type Counts = { listedPools: number; spa: number; sauna: number; hotTub: number };
export type Statistics = Record<string, Counts>;

export const emptyCounts = (): Counts => ({ listedPools: 0, spa: 0, sauna: 0, hotTub: 0 });
const fields = Object.keys(emptyCounts()) as (keyof Counts)[];

export function sumCounts(rows: Counts[]) {
  const result = emptyCounts();
  for (const row of rows) for (const key of fields) result[key] += row[key];
  return result;
}

// Aggregate at publication time. Keeping municipality codes lets the UI apply
// region changes without re-publishing the source catalogue.
export function poolStatistics(facilities: Facility[]) {
  const rows: Statistics = Object.create(null);
  for (const { municipalityCode, sections } of facilities) {
    const row = rows[municipalityCode ?? ""] ??= emptyCounts();
    row.listedPools++;
    if (sections.some(section => section.spaSource)) row.spa++;
    for (const key of ["sauna", "hotTub"] as const) {
      if (sections.some(section => section.amenities[key]?.available === true)) row[key]++;
    }
  }
  return rows;
}

export function validStatistics(value: unknown, total: number): value is Statistics {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const rows = Object.entries(value);
  return rows.every(([code, row]) => /^\d{3,4}$/u.test(code) && row?.listedPools > 0 &&
    fields.every(key => Number.isSafeInteger(row[key]) && row[key] >= 0 && row[key] <= row.listedPools)) &&
    sumCounts(Object.values(value)).listedPools === total;
}
