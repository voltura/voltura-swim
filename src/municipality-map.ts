import layouts from "./assets/municipality-map-layout.json";
import { base, escape as e } from "./html";

type Layout = { width: number; height: number; areas: Record<string, { color: number; label: number[] | null }> };
const countyLayouts: Record<string, Layout> = layouts;

export function municipalityMap(county: string, title: string, entries: readonly { code: string; name: string; countLabel: string }[],
  municipalityUrl: (code: string) => string, legendLabel: string, sourceLabel: string) {
  const { width, height, areas } = countyLayouts[county];
  const active = new Map(entries.map(entry => [entry.code, entry]));
  const shapes = Object.entries(areas).map(([code, { color, label: position }]) => {
    const shape = `<use href="${base}municipality-maps/${county}.svg#municipality-${code}" class="municipality-shape county-color-${color}"/>`;
    const entry = active.get(code);
    if (!entry) return `<g class="municipality-muted" aria-hidden="true">${shape}</g>`;
    const label = position ? `<text x="${position[0]}" y="${position[1]}" text-anchor="middle" dy=".35em">${e(entry.name)}</text>` : "";
    return `<a href="${e(municipalityUrl(code))}" aria-label="${e(entry.name)}" class="county-link"><title>${e(entry.name)} · ${e(entry.countLabel)}</title>${shape}${label}</a>`;
  }).join("");
  const names = entries.map(({ code, name, countLabel }) =>
    `<li><a href="${e(municipalityUrl(code))}"><span class="municipality-key county-color-${areas[code].color}" aria-hidden="true"></span>
      <span>${e(name)}<small>${e(countLabel)}</small></span></a></li>`).join("");
  return `<div class="municipality-map-layout">
    <svg class="municipality-map" viewBox="0 0 ${width} ${height}" role="group" aria-label="${e(title)}">${shapes}</svg>
    <ul class="municipality-legend" aria-label="${e(legendLabel)}">${names}</ul>
    <p class="coverage-credits"><a href="https://www.scb.se/hitta-statistik/regional-statistik-och-kartor/regionala-indelningar/digitala-granser/">${e(sourceLabel)}</a></p>
  </div>`;
}
