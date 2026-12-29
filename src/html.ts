import type { Section } from "./model.ts";
import { activeMarket, availableMarkets, base, marketLanguage, marketRoute } from "./markets.ts";
import { skippedHour, swimDurations, type SharedSwimPlan } from "./availability.ts";

export function escape(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/gu, character =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export function ordinalOptions(items: [string | number, string][], active: string | number) {
  return items.map(([value, name]) => `<option value="${escape(value)}"${value === active ? " selected" : ""}>${escape(name)}</option>`).join("");
}

export function httpsUrl(value: string) {
  try { return new URL(value).protocol === "https:" ? value : "#"; }
  catch { return "#"; }
}

// LIPAS supplies the HTTP URL for Kaupunkisillan maauimala. The same
// municipal page is verified on HTTPS. Keep other unverified URLs out.
const hyvinkaaBeaches = "http://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/virkistys-ja-ulkoilu1/uimarannat/";
export function sectionWebsite({ website, sources }: Pick<Section, "website" | "sources">) {
  if (website === hyvinkaaBeaches) return website.replace("http:", "https:");
  return website && httpsUrl(website) !== "#" ? website : sources.hours.url;
}

export function href(value: string) {
  return escape(httpsUrl(value));
}

export { base };

export function isArmsCreditsPage() {
  return location.pathname === base + "arms/credits.html";
}
export const swedishPagePath = (path = "") => "sv/" + path;
export const isSwedishPage = (pathname = globalThis.location?.pathname ?? base) => marketLanguage(marketRoute(pathname).path, marketRoute(pathname).market) === "sv";
export function routedPath(pathname = location.pathname) {
  const { market, path } = marketRoute(pathname);
  const language = marketLanguage(path, market);
  return language ? path.slice(language.length + 1) : path;
}
export function pagePath(path = "", languageOverride?: boolean | string) {
  const { market, explicit, path: current } = marketRoute(globalThis.location?.pathname ?? base);
  const language = languageOverride === undefined ? marketLanguage(current, market) :
    typeof languageOverride === "string" ? languageOverride === "en" ? undefined : languageOverride : languageOverride ? "sv" : undefined;
  // The unprefixed root is the country chooser when multiple catalogues are enabled.
  const swedishCatalogueHome = !path && (explicit || !language && availableMarkets.length > 1);
  const prefix = market !== "se" || swedishCatalogueHome ? market + "/" : "";
  return base + prefix + (language ? language + "/" : "") + path;
}
export const facilityPagePath = (id: string) => "bad/" + encodeURIComponent(activeMarket !== "se" && id.startsWith(activeMarket + "-") ? id.slice(activeMarket.length + 1) : id) + "/";
export const facilityPath = (id: string) => pagePath(facilityPagePath(id));
export const poolMapPath = "map/";
export const countyPagePath = (county = "") => {
  const route = marketRoute(globalThis.location?.pathname ?? base).market === "se" ? "counties/" : "regions/";
  return county ? route + county + "/" : route;
};
export const filteredResultsHash = "#matching-results-heading";
export const browseAreaParam = "browseArea";
export function areaPath(id: string, area?: string, when?: SharedSwimPlan) {
  const params = new URLSearchParams();
  if (area) params.set("area", area);
  if (when) params.set("when", `${when.date}T${String(Math.floor(when.minute / 60)).padStart(2, "0")}:${String(when.minute % 60).padStart(2, "0")}`);
  if (when?.duration) params.set("duration", String(when.duration));
  if (when?.length) params.set("length", String(when.length));
  if (when?.temperature) params.set("temperature", String(when.temperature));
  if (when?.programme) params.set("programme", when.programme);
  const query = params.toString();
  return facilityPath(id) + (query ? "?" + query : "");
}

export function plannedVisit(params = new URLSearchParams(location.search)): SharedSwimPlan | undefined {
  const field = params.get("when");
  const entry = field?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/u);
  if (!entry || Number(entry[2]) > 23 || Number(entry[3]) > 59) return undefined;
  const date = new Date(entry[1]);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== entry[1] || Number(entry[2]) === skippedHour(entry[1])) return undefined;
  const duration = swimDurations.find(value => String(value) === params.get("duration"));
  const length = Number(params.get("length"));
  const temperature = Number(params.get("temperature"));
  const programme = params.get("programme");
  return { date: entry[1], minute: Number(entry[2]) * 60 + Number(entry[3]),
    ...(duration && { duration }), ...(Number.isFinite(length) && length > 0 && { length }),
    ...(Number.isFinite(temperature) && temperature > 0 && { temperature }), ...(programme && { programme }) };
}
export function facilityId(pathname = location.pathname) {
  const match = routedPath(pathname).match(/^bad\/([a-z0-9-]+)\/?$/u);
  return match && (marketRoute(pathname).market === "se" ? match[1] : marketRoute(pathname).market + "-" + match[1]) || undefined;
}
