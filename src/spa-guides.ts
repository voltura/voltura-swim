import { municipalityCode } from "./geography.ts";
import { spaGuideArea, spaGuideText } from "./guide-copy.ts";
import { geographyForMarket } from "./market-geography.ts";
import { activeMarket, type Market } from "./markets.ts";
import type { Facility } from "./model.ts";

export const spaPagePath = (county = "") => county ? `spas/${county}/` : "spas/";
export const spaCountyIndexPath = "spas/counties/";
export const spaRegionIndexPath = (market = activeMarket) => market === "se" ? spaCountyIndexPath : "spas/regions/";

export function spaCountyForPath(path: string, market = activeMarket) {
  if (path === spaPagePath()) return "";
  const code = /^spas\/(\d{1,3})\/$/u.exec(path)?.[1];
  if (code && geographyForMarket(market).regions.some(([id]) => id === code)) return code;
}

export function spaFacilities(facilities: Facility[]) {
  return facilities.filter(facility => facility.sections.some(section => section.spaSource));
}

export function spaCounties(facilities: Facility[], market: Market = activeMarket) {
  const { regions, municipalities } = geographyForMarket(market);
  const regionForMunicipality = new Map(municipalities.map(([code, , region]) => [code, region]));
  const codes = new Set(spaFacilities(facilities).map(facility => regionForMunicipality.get(
    facility.municipalityCode ?? (market === "se" ? municipalityCode(facility) : ""))));
  return regions.filter(([code]) => codes.has(code)).map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "sv"));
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
