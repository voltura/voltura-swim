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
