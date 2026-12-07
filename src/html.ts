import { swimDurations, type SharedSwimPlan } from "./availability.ts";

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

export function href(value: string) {
  return escape(httpsUrl(value));
}

export const base = import.meta.env?.BASE_URL ?? "/";
export const swedishPagePath = (path = "") => "sv/" + path;
export const isSwedishPage = (pathname = globalThis.location?.pathname ?? base) => pathname.slice(base.length).startsWith(swedishPagePath());
export function routedPath(pathname = location.pathname) {
  const path = pathname.slice(base.length);
  return isSwedishPage(pathname) ? path.slice(swedishPagePath().length) : path;
}
export const pagePath = (path = "", swedish = isSwedishPage()) => base + (swedish ? swedishPagePath(path) : path);
export const facilityPagePath = (id: string) => "bad/" + encodeURIComponent(id) + "/";
export const facilityPath = (id: string) => pagePath(facilityPagePath(id));
export const poolMapPath = "map/";
export const countyPagePath = (county = "") => county ? `counties/${county}/` : "counties/";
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
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== entry[1]) return undefined;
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
  return match?.[1];
}
