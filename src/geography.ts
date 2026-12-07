import data from "../data/sweden-geography.json" with { type: "json" };

export const counties = data.counties.map(([code, name]) => ({ code, name }));
export const municipalities = data.municipalities.map(([code, name]) => ({ code, name }));
export const municipalityNames = new Map(municipalities.map(({ code, name }) => [code, name]));
const municipalityCodes = new Map(municipalities.map(({ code, name }) => [name, code]));
const countyNames = new Map(counties.map(({ code, name }) => [code, name]));

export function municipalityCode(facility: { municipalityCode?: string; municipality: string }) {
  return facility.municipalityCode ?? municipalityCodes.get(facility.municipality) ?? "";
}

export const municipalityName = (code: string) => municipalityNames.get(code) ?? "";
export const countyName = (code: string) => countyNames.get(code) ?? "";

export const cities = [
  { slug: "stockholm", code: "0180" },
  { slug: "goteborg", code: "1480" },
  { slug: "malmo", code: "1280" },
].map(city => ({ ...city, name: municipalityName(city.code) }));

export const cityPagePath = (slug: string) => `cities/${slug}/`;
export function municipalityPagePath(code: string) {
  const city = cities.find(city => city.code === code);
  return city ? cityPagePath(city.slug) : `municipalities/${code}/`;
}

export function municipalityForPath(path: string) {
  const city = cities.find(city => cityPagePath(city.slug) === path);
  if (city) return city;
  const code = /^municipalities\/(\d{4})\/$/u.exec(path)?.[1];
  if (!code || municipalityPagePath(code) !== path) return;
  const name = municipalityName(code);
  if (name) return { code, name };
}

export const facilityPageTitle = (name: string, area: string, swedish: boolean) =>
  swedish ? `${name} i ${area}` : `${name} in ${area}`;
