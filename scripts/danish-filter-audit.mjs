import { fresh } from "../src/availability.ts";
import { geographyForMarket } from "../src/market-geography.ts";
import { amenityKeys, sectionAmenity, swimmingLength } from "../src/model.ts";

const regions = new Map(geographyForMarket("dk").municipalities.map(([code, , region]) => [code, region]));
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });

export function auditDanishFilters(catalogue, now, refreshCheckedAt, filterSources) {
  const date = localDate.format(now);
  const totals = {};
  const sections = catalogue.facilities.flatMap(facility => facility.sections.map(section => {
    const sources = section.sources;
    // Keep individual sources for basins. A source on one basin cannot verify
    // another basin's measurements.
    const pools = section.pools.filter(pool => !pool.restricted);
    const values = (items, getValue, getSource) => items.flatMap(item => {
      const value = getValue(item);
      return value == null ? [] : [{ value, source: getSource(item) }];
    });
    const field = (value, source) => value == null || value === "" ? [] : [{ value, source }];
    const filters = {
      opening: values(section.hours.filter(group => group.kind === "swim" &&
        group.week.some(day => day?.some(interval => !interval.restricted))), group => group.label, group => group.source),
      closure: field(section.closure?.text, Object.values(sources).find(source => source?.url === section.closure?.url && source?.checkedAt)),
      spa: field(section.spaSource, sources.spa ?? (section.spaSource ? { url: section.spaSource } : undefined)),
      environment: field(section.environment),
      booking: field(section.reservationOnly, sources.booking),
      memberSwimming: field(section.memberSwimming, sources.membership),
      length: values(pools, swimmingLength, () => sources.poolMeasurements),
      temperature: values(pools, pool => (Array.isArray(pool.temperature) ? pool.temperature[0] : pool.temperature) ??
        pool.temperatureMinimum, pool => pool.temperatureSource ?? pool.temperatureMinimumSource),
      operator: field(facility.operator),
      municipality: field(facility.municipalityCode),
      region: field(regions.get(facility.municipalityCode)),
      distance: field(section.location),
      search: field(section.name),
      laneSchedule: values(section.schedules.filter(schedule => schedule.windows?.length),
        schedule => schedule.title, ({ url, checkedAt }) => ({ url, checkedAt })),
    };
    for (const key of amenityKeys) {
      const configured = section.amenities[key];
      const effective = sectionAmenity(section, key, date);
      filters[key] = field(configured?.available ?? effective.available, configured?.source);
    }
    if (facility.sections.length === 1 && facility.babysim && (!facility.babysim.validTo || date <= facility.babysim.validTo)) {
      filters.babysim.push({ value: true, source: facility.babysim });
    }
    for (const [key, entries] of Object.entries(filters)) {
      const count = totals[key] ??= { recorded: 0, missing: 0, withCheckedSource: 0, withRecentSource: 0,
        ...(refreshCheckedAt && { refreshed: 0 }) };
      count[entries.length ? "recorded" : "missing"]++;
      if (entries.some(({ source }) => source?.checkedAt)) count.withCheckedSource++;
      if (entries.some(({ source }) => fresh(source, now))) count.withRecentSource++;
      if (refreshCheckedAt && entries.some(({ source }) => source?.checkedAt === refreshCheckedAt)) count.refreshed++;
    }
    return {
      facility: facility.name, id: section.id, website: section.website, filters,
      ...(filterSources && { dedicatedFilterSources: filterSources.get(section.id) ?? [] }),
      amenityOutages: amenityKeys.filter(key => section.amenities[key]?.available === true &&
        sectionAmenity(section, key, date).available === false),
    };
  }));
  return { totals, sections };
}
