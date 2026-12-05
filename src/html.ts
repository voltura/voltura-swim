export function escape(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/gu, character =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export function ordinalOptions(items: [string | number, string][], active: string | number) {
  return items.map(([value, name]) => `<option value="${escape(value)}"${value === active ? " selected" : ""}>${escape(name)}</option>`).join("");
}

export function href(value: string) {
  try { return new URL(value).protocol === "https:" ? escape(value) : "#"; }
  catch { return "#"; }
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
export function areaPath(id: string, area?: string, when?: { date: string; minute: number }) {
  const params = new URLSearchParams();
  if (area) params.set("area", area);
  if (when) params.set("when", `${when.date}T${String(Math.floor(when.minute / 60)).padStart(2, "0")}:${String(when.minute % 60).padStart(2, "0")}`);
  const query = params.toString();
  return facilityPath(id) + (query ? "?" + query : "");
}

export function plannedVisit() {
  const field = new URLSearchParams(location.search).get("when");
  const entry = field?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/u);
  if (!entry || Number(entry[2]) > 23 || Number(entry[3]) > 59) return undefined;
  const date = new Date(entry[1]);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== entry[1]) return undefined;
  return { date: entry[1], minute: Number(entry[2]) * 60 + Number(entry[3]) };
}
export function facilityId(pathname = location.pathname) {
  const match = routedPath(pathname).match(/^bad\/([a-z0-9-]+)\/?$/u);
  return match?.[1];
}
