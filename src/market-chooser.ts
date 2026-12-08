import { escape as e } from "./html.ts";
import { icon } from "./icons.ts";
import { translate, type Language } from "./i18n.ts";
import { updateLocationStatus } from "./location-status.ts";
import { availableMarkets, localizedMarketName, marketFlag, marketHome, markets, type Market } from "./markets.ts";

export type MarketSuggestion = "idle" | "locating" | "unavailable" | "failed" | Market;

export function marketChooserView(locale: Language) {
  return `<div class="market-chooser">
    <div class="title"><h1 id="market-heading">${e(translate(locale, "chooseMarket"))}</h1></div>
    <button class="button" type="button" id="suggest-market" data-action="suggest-market"
      ${availableMarkets.length < 2 ? "hidden" : ""}>${icon("nearby", 17)}${e(translate(locale, "useLocation"))}</button>
    <div id="market-status" role="status" aria-atomic="true"></div>
    <ul class="coverage-list" role="list">${availableMarkets.map(market => {
      const { native, language } = markets[market];
      const name = localizedMarketName(market, locale);
      const localName = name === native ? "" : ` · <span lang="${language}">${e(native)}</span>`;
      return `<li><a href="${marketHome(market)}" data-market="${market}"><span class="coverage-place market-place">${marketFlag(market)}<span>${e(name)}${localName}</span></span><span class="market-suggestion" hidden>${e(translate(locale, "suggestedMarket"))}</span></a></li>`;
    }).join("")}</ul>
  </div>`;
}

export function updateMarketSuggestion(root: HTMLElement, locale: Language, state: MarketSuggestion) {
  const status = root.querySelector<HTMLElement>("#market-status");
  if (!status) return;
  root.querySelector("#suggest-market")?.setAttribute("aria-disabled", String(state === "locating"));
  for (const badge of root.querySelectorAll<HTMLElement>(".market-suggestion")) {
    badge.hidden = badge.closest("a")?.dataset.market !== state;
  }
  const tone = state === "unavailable" || state === "failed" ? "warning" : state === "locating" ? "info" : undefined;
  const message = state === "idle" ? "" : state === "locating" ? translate(locale, "findingLocation")
    : state === "unavailable" ? translate(locale, "marketLocationUnavailable")
    : state === "failed" ? translate(locale, "marketSuggestionFailed")
    : translate(locale, "marketSuggested", { market: localizedMarketName(state, locale) });
  updateLocationStatus(status, message, tone);
}

export async function locateMarket(): Promise<MarketSuggestion> {
  if (!navigator.geolocation) return "unavailable";
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 0 }));
    const { suggestMarket } = await import("./market-location.ts");
    const market = await suggestMarket(position.coords);
    return market && availableMarkets.includes(market) ? market : "failed";
  } catch {
    return "failed";
  }
}
