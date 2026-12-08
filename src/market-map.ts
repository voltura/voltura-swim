import boundaries from "./assets/market-boundaries.svg?url";
import { escape as e } from "./html";
import { availableMarkets, localizedMarketName, marketHome, type Market } from "./markets";
import type { Language } from "./i18n";

const labels: Record<Market, { x: number; y: number; color: number; leader?: string }> = {
  se: { x: 392, y: 233, color: 0 },
  ax: { x: 508, y: 330, color: 4, leader: "427,291 459,330 474,330" },
  no: { x: 241, y: 152, color: 3, leader: "281,152 315,152 354,143" },
  fi: { x: 525, y: 193, color: 1 },
  dk: { x: 290, y: 438, color: 2 },
  is: { x: 106, y: 239, color: 5 },
};

export function marketMap(locale: Language) {
  const land = availableMarkets.map(market =>
    `<use class="county-color-${labels[market].color}" href="${e(boundaries)}#market-${market}"/>`).join("");
  const links = availableMarkets.map(market => {
    const { x, y, leader } = labels[market];
    const name = localizedMarketName(market, locale);
    return `<a class="county-link" href="${e(marketHome(market))}" data-market="${market}" aria-label="${e(name)}">
      <use class="county-shape" href="${e(boundaries)}#market-${market}"/>
      ${leader ? `<polyline class="county-leader" points="${leader}"/>` : ""}
      ${market === "ax" ? '<rect x="428" y="299" width="160" height="96" fill="transparent"/><circle class="market-map-pin" cx="427" cy="291" r="7"/>' : ""}
      <text x="${x}" y="${y}" text-anchor="middle" dy=".35em">${e(name)}</text>
    </a>`;
  }).join("");
  return `<svg class="county-map market-map" viewBox="0 0 640 465" role="group" aria-labelledby="market-heading">
    <g class="county-land" aria-hidden="true">${land}</g>${links}</svg>`;
}
