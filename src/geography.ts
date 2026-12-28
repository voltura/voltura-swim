import { geographyForMarket } from "./market-geography.ts";
import { activeMarket } from "./markets.ts";

let geography = geographyForMarket(activeMarket);
const regionsFor = (data: typeof geography) => data.regions.map(([code, name]) => ({ code, name }));
const townsFor = (data: typeof geography) => data.municipalities.map(([code, name, region, alias]) => ({ code, name, region, alias }));
export let counties = regionsFor(geography);
export let municipalities = townsFor(geography);
let municipalityRegions = new Map(municipalities.map(({ code, region }) => [code, region]));
const municipalityAliases = new Map(municipalities.map(({ code, alias }) => [code, alias]));
export const countyForMunicipality = (code: string) => municipalityRegions.get(code) ?? (activeMarket === "se" ? code.slice(0, 2) : "");
export const municipalityAlias = (code: string) => municipalityAliases.get(code) ?? "";
export const municipalityNames = new Map(municipalities.map(({ code, name }) => [code, name]));
const municipalityCodes = new Map(municipalities.map(({ code, name }) => [name, code]));
let countyNames = new Map(counties.map(({ code, name }) => [code, name]));

// Denmark's regional merger changes region assignments only. Municipality
// codes, names and aliases remain valid for tabs opened before the change.
export function refreshRegions() {
  if (activeMarket !== "dk") return false;
  const next = geographyForMarket(activeMarket);
  if (next === geography) return false;
  geography = next;
  counties = regionsFor(next);
  municipalities = townsFor(next);
  municipalityRegions = new Map(municipalities.map(({ code, region }) => [code, region]));
  countyNames = new Map(counties.map(({ code, name }) => [code, name]));
  return true;
}

export function municipalityCode(facility: { municipalityCode?: string; municipality: string }) {
  return facility.municipalityCode ?? municipalityCodes.get(facility.municipality) ?? "";
}

export const municipalityName = (code: string) => municipalityNames.get(code) ?? "";
export const countyName = (code: string) => countyNames.get(code) ?? "";

export const cities = (activeMarket === "se" ? [
  { slug: "stockholm", code: "0180" },
  { slug: "goteborg", code: "1480" },
  { slug: "malmo", code: "1280" },
] : []).map(city => ({ ...city, name: municipalityName(city.code) }));

export const cityPagePath = (slug: string) => `cities/${slug}/`;
export function municipalityPagePath(code: string) {
  const city = cities.find(city => city.code === code);
  return city ? cityPagePath(city.slug) : `municipalities/${code}/`;
}

export function municipalityForPath(path: string) {
  const city = cities.find(city => cityPagePath(city.slug) === path);
  if (city) return city;
  const code = /^municipalities\/(\d{3,4})\/$/u.exec(path)?.[1];
  if (!code || municipalityPagePath(code) !== path) return;
  const name = municipalityName(code);
  if (name) return { code, name };
}

export const facilityPageTitle = (name: string, area: string, locale: string) =>
  !area || name === area ? name : locale === "sv" ? `${name} i ${area}` : locale === "en" ? `${name} in ${area}` : `${name} · ${area}`;
