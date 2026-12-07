import { counties, countyName, municipalityCode } from "./geography.ts";
import { spaGuideArea, spaGuideText } from "./guide-copy.ts";
import type { Facility } from "./model.ts";

export const spaPagePath = (county = "") => county ? `spas/${county}/` : "spas/";
export const spaCountyIndexPath = "spas/counties/";

export function spaCountyForPath(path: string) {
  if (path === spaPagePath()) return "";
  const code = /^spas\/(\d{2})\/$/u.exec(path)?.[1];
  if (code && countyName(code)) return code;
}

export function spaFacilities(facilities: Facility[]) {
  return facilities.filter(facility => facility.sections.some(section => section.spaSource));
}

export function spaCounties(facilities: Facility[]) {
  const codes = new Set(spaFacilities(facilities).map(facility => municipalityCode(facility).slice(0, 2)));
  return counties.filter(county => codes.has(county.code)).sort((a, b) => a.name.localeCompare(b.name, "sv"));
}

export function spaGuideCopy(county: string, locale: "en" | "sv") {
  const area = spaGuideArea(county, locale);
  const words = spaGuideText(locale, county);
  if (locale === "sv") return {
    ...words,
    description: `Hitta spa i ${area} som tar emot daggäster. Se anläggningar, öppettider och länkar till bokningsinformation.`,
    official: "Spats besöksinformation",
    booking: "Förbokning krävs",
  };
  return {
    ...words,
    description: `Find spas in ${area} that welcome day visitors. Browse facilities, opening hours and links to booking information.`,
    official: "Official spa visitor information",
    booking: "Advance booking required",
  };
}
