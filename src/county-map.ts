import boundaries from "./assets/county-boundaries.svg?url";
import { summarizeCoverage } from "./coverage-sort";
import { counties, municipalities } from "./geography";
import { escape as e } from "./html";
import type { Catalog } from "./model";
import type { ViewContext } from "./views";

type Label = {
  color: number;
  x: number;
  y: number;
  align?: "start" | "end";
  leader?: string;
  wrap?: boolean;
};

// Coordinates use the same SWEREF 99 TM projection and scale as the SVG.
const labels: Record<string, Label> = {
  "01": { color: 0, x: 371, y: 614, align: "start", leader: "346,612 361,614 367,614" },
  "03": { color: 3, x: 353, y: 578, align: "start", leader: "320,590 342,578 349,578" },
  "04": { color: 1, x: 325, y: 653, align: "start", leader: "292,655 316,653 321,653" },
  "05": { color: 2, x: 307, y: 691, align: "start", leader: "259,695 297,691 303,691" },
  "06": { color: 0, x: 119, y: 747, align: "end", leader: "225,750 132,747 123,747" },
  "07": { color: 2, x: 307, y: 806, align: "start", leader: "231,801 297,806 303,806" },
  "08": { color: 1, x: 360, y: 717, align: "start", leader: "278,731 301,717 356,717" },
  "09": { color: 0, x: 380, y: 767, align: "start", leader: "354,751 372,767 376,767" },
  "10": { color: 0, x: 280, y: 850, align: "start", leader: "253,827 269,850 276,850" },
  "12": { color: 1, x: 147, y: 871, align: "end", leader: "186,848 157,871 151,871" },
  "13": { color: 3, x: 135, y: 795, align: "end", leader: "159,783 145,795 139,795" },
  "14": { color: 1, x: 133, y: 692, align: "end", leader: "164,723 142,692 137,692", wrap: true },
  "17": { color: 2, x: 138, y: 575, align: "end", leader: "183,604 148,575 142,575" },
  "18": { color: 0, x: 146, y: 626, align: "end", leader: "233,651 159,626 150,626" },
  "19": { color: 2, x: 313, y: 537, align: "start", leader: "274,607 301,537 309,537" },
  "20": { color: 1, x: 194, y: 518 },
  "21": { color: 0, x: 308, y: 477, align: "start", leader: "272,483 297,477 304,477" },
  "22": { color: 1, x: 331, y: 396, align: "start", leader: "312,377 324,396 327,396" },
  "23": { color: 2, x: 194, y: 419 },
  "24": { color: 0, x: 314, y: 285 },
  "25": { color: 1, x: 364, y: 144 },
};

const municipalityCounts = new Map<string, number>();
for (const { code } of municipalities) {
  const county = code.slice(0, 2);
  municipalityCounts.set(county, (municipalityCounts.get(county) ?? 0) + 1);
}

function countyTooltips(t: ViewContext["t"], catalog?: Catalog) {
  const totals = catalog && summarizeCoverage(catalog.facilities, new Map()).totals;
  const listed = new Set<string>();
  const labels = new Map(counties.map(({ code, name }) => {
    const municipalities = municipalityCounts.get(code) ?? 0;
    const details = [name, t(municipalities === 1 ? "oneMunicipality" : "municipalityCount", { count: municipalities })];
    if (totals) {
      const count = totals.get(code)?.count ?? 0;
      if (count) listed.add(code);
      details.push(t(count === 1 ? "oneListedPool" : "listedPoolsCount", { count }));
    }
    return [code, details.join(" · ")];
  }));
  return { labels, listed };
}

// Retain the focused SVG and its open tooltip only while the same links
// and listed-only control still apply. Otherwise the caller rebuilds both.
export function updateCountyMapTooltips(map: Element, t: ViewContext["t"], catalog: Catalog | undefined,
  onlyListed: boolean, hasToggle: boolean) {
  const { labels, listed } = countyTooltips(t, catalog);
  if (hasToggle !== (listed.size !== counties.length)) return false;
  const links = map.querySelectorAll("[data-county-code]");
  if (onlyListed && links.length !== listed.size) return false;
  for (const link of links) {
    const code = link.getAttribute("data-county-code") ?? "";
    if (onlyListed && !listed.has(code)) return false;
    const label = labels.get(code);
    if (!label) return false;
    if (label !== link.getAttribute("data-tooltip")) link.setAttribute("data-tooltip", label);
  }
  return true;
}

export function countyMap(title: string, countyPath: (code: string) => string | undefined, t: ViewContext["t"], catalog?: Catalog,
  tooltips = countyTooltips(t, catalog).labels) {
  const shape = (code: string) => `href="${e(boundaries)}#county-${code}"`;
  const land = counties.map(({ code }) =>
    `<use class="county-color-${labels[code].color}" ${shape(code)}/>`).join("");
  const links = counties.map(({ code, name }) => {
    const { x, y, align = "middle", leader, wrap } = labels[code];
    const [first, ...rest] = name.split(" ");
    const label = wrap ? `<tspan x="${x}" dy="-.5em">${e(first)}</tspan> <tspan x="${x}" dy="1.1em">${e(rest.join(" "))}</tspan>` : e(name);
    const caption = (leader ? `<polyline class="county-leader" points="${leader}"/>` : "") +
      `<text x="${x}" y="${y}" text-anchor="${align}" dy=".35em">${label}</text>`;
    const url = countyPath(code);
    if (!url) return `<g class="county-label" aria-hidden="true">${caption}</g>`;
    return `<a href="${e(url)}" aria-label="${e(name)}" class="county-link" data-county-code="${code}"
      data-tooltip="${e(tooltips.get(code))}" data-tooltip-immediate>
      <use class="county-shape" ${shape(code)}/>${caption}</a>`;
  });
  return `<svg class="county-map" viewBox="-22 0 542 904" role="group" aria-label="${e(title)}">
    <g class="county-land" aria-hidden="true">${land}</g>${links.join("")}</svg>`;
}
