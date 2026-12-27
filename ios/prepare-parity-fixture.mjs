import { registerHooks } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const { findFacilities, initialFilters } = await import("../src/directory.ts");
const { localClock } = await import("../src/availability.ts");
const local = process.env.SWIM_PARITY_CATALOGUE;
const catalogue = JSON.parse(await readFile(local || new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
const now = new Date(catalogue.generatedAt);
const clock = localClock(now);
const stockholm = [59.33, 18.06];
const cases = [
  { label: "all", filters: {} },
  { label: "accent-insensitive Swedish search", filters: { query: "balsta" } },
  { label: "municipality suffix", filters: { query: "Stockholm kommun" } },
  { label: "opening within an hour with lap lanes", filters: { open: 60, length: 25 } },
  { label: "heated pool arrival", filters: { temperature: 29, plan: { ...clock, duration: 30 } } },
  { label: "open now", filters: { open: true } },
  { label: "opening within two hours", filters: { open: 120 } },
  { label: "stale and offline", filters: { county: "01" }, online: false },
  { label: "spa", filters: { spa: true } },
  { label: "indoor access and amenities", filters: { environment: "indoor", access: "withoutMembership", amenities: ["accessible", "sauna"] } },
  { label: "near Stockholm 25 m pools", filters: { length: 25, radius: 25 }, location: stockholm },
  { label: "warm 25 m pools", filters: { length: 25, temperature: 27 } },
  { label: "Stockholm 30 minute plan", filters: { county: "01", length: 25, plan: { ...clock, duration: 30, length: 25 } } },
];

const material = cases.map(test => {
  const filters = { ...initialFilters(), ...test.filters, amenities: new Set(test.filters.amenities) };
  const results = findFacilities(catalogue.facilities, filters, "name", test.location, now, test.online ?? true);
  const statuses = Object.fromEntries(results.map(({ facility, status, sections }) => [
    facility.id, [status.kind, status.start ?? null, status.end ?? null, status.date ?? null, sections.map(({ id }) => id),
      status.today.map(({ start, end }) => [start, end]), Boolean(status.lastEntry), Boolean(status.entryUnknown),
      (status.bookingSlots ?? status.bookingWindows ?? (status.kind === "booking" ? [status] : [])).map(({ start, end }) => [start, end])],
  ]));
  return { ...test, expected: statuses };
});

const directory = new URL("App/Generated/", import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(new URL(local ? "parity-local.json" : "parity.json", directory), JSON.stringify({ generatedAt: catalogue.generatedAt, cases: material }));
console.log(`Prepared ${material.length} Swift comparison cases against the web directory.`);
