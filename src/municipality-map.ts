import layouts from "./assets/municipality-map-layout.json";
import { base, escape as e } from "./html";

type Layout = { width: number; height: number; areas: Record<string, { color: number; label: number[] | null }> };
const countyLayouts: Record<string, Layout> = layouts;

export function municipalityMap(county: string, title: string, entries: readonly { code: string; name: string; countLabel: string }[],
  municipalityUrl: (code: string) => string, legendLabel: string) {
  const { width, height, areas } = countyLayouts[county];
  const active = new Map(entries.map(entry => [entry.code, entry]));
  const shapes = Object.entries(areas).map(([code, { color, label: position }]) => {
    const shape = `<use href="${base}municipality-maps/${county}.svg#municipality-${code}" class="municipality-shape municipality-color-${color}"/>`;
    const entry = active.get(code);
    if (!entry) return `<g class="municipality-muted" aria-hidden="true">${shape}</g>`;
    const label = position ? `<text x="${position[0]}" y="${position[1]}" text-anchor="middle" dy=".35em">${e(entry.name)}</text>` : "";
    return `<a href="${e(municipalityUrl(code))}" aria-label="${e(entry.name)}" class="county-link" data-municipality="${code}"
      data-tooltip="${e(entry.name + " · " + entry.countLabel)}" data-tooltip-immediate>${shape}${label}</a>`;
  }).join("");
  const names = entries.map(({ code, name, countLabel }) =>
    `<li><a href="${e(municipalityUrl(code))}" data-municipality="${code}"><span class="municipality-key municipality-color-${areas[code].color}" aria-hidden="true"></span>
      <img class="municipality-arm" src="${base}arms/${code}.png" width="26" height="30" loading="lazy" decoding="async" alt="">
      <span>${e(name)}<small>${e(countLabel)}</small></span></a></li>`).join("");
  return `<div class="municipality-map-layout">
    <svg class="municipality-map" viewBox="0 0 ${width} ${height}" role="group" aria-label="${e(title)}">${shapes}</svg>
    <ul class="municipality-legend" aria-label="${e(legendLabel)}">${names}</ul>
  </div>`;
}

export function installMunicipalityHighlight(root: HTMLElement) {
  const legendLink = (target: EventTarget | null) => target instanceof Element
    ? target.closest<HTMLAnchorElement>(".municipality-legend a[data-municipality]") : null;
  let hovered: HTMLAnchorElement | null = null;
  let focused: HTMLAnchorElement | null = null;
  let highlighted: Element | null = null;

  function update() {
    const link = hovered?.isConnected ? hovered : focused?.isConnected ? focused : null;
    const code = link?.dataset.municipality;
    const next = code ? link?.closest(".municipality-map-layout")
      ?.querySelector(`.municipality-map [data-municipality="${CSS.escape(code)}"]`) ?? null : null;
    if (highlighted === next) return;
    highlighted?.removeAttribute("data-legend-highlight");
    next?.setAttribute("data-legend-highlight", "");
    highlighted = next;
  }

  root.addEventListener("pointerover", event => {
    if (event.pointerType === "touch") return;
    const link = legendLink(event.target);
    if (!link || link === hovered) return;
    hovered = link;
    update();
  });
  root.addEventListener("pointerout", event => {
    if (event.pointerType === "touch" || !legendLink(event.target)) return;
    const next = legendLink(event.relatedTarget);
    if (next === hovered) return;
    hovered = next;
    update();
  });
  root.addEventListener("focusin", event => {
    const link = legendLink(event.target);
    if (!link?.matches(":focus-visible")) return;
    focused = link;
    update();
  });
  root.addEventListener("focusout", event => {
    if (!focused || focused !== legendLink(event.target)) return;
    focused = null;
    update();
  });
}
