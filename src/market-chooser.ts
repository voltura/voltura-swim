import { listedPoolCountLabel } from "./coverage-list.ts";
import { escape as e } from "./html.ts";
import { icon } from "./icons.ts";
import { translate, type Language } from "./i18n.ts";
import { acquireLocation, browserLocation, refineLocation, type LocationFix } from "./location.ts";
import { updateLocationStatus } from "./location-status.ts";
import { marketCountLoader } from "./market-count-loader.ts";
import { liveListedPoolCount } from "./live-catalogue";
import { marketMap } from "./market-map";
import { availableMarkets, isMarket, localizedMarketName, marketChooser, marketFlag, marketHome, markets, publishedMarkets, type Market } from "./markets.ts";

declare const __SWIM_MARKET_COUNTS__: Readonly<Record<Market, number>>;
const liveCount = marketCountLoader(market => isMarket(market) ? liveListedPoolCount(market) : Promise.resolve(undefined));

export type MarketLocationStatus = "idle" | "locating" | "unavailable" | "failed";

export function snapshotMarketCount(market: Market) {
  return __SWIM_MARKET_COUNTS__[market];
}

export function marketChooserView(locale: Language) {
  const map = new URLSearchParams(location.search).get("view") === "map";
  return `<div class="market-chooser">
    <div class="title"><h1 id="market-heading">${e(translate(locale, "chooseMarket"))}</h1></div>
    <div class="market-chooser-controls">
      <nav class="tabs county-switch" aria-labelledby="market-heading">
        <a class="button" href="${marketChooser()}" data-chooser-view${map ? "" : ' aria-current="page"'}>${icon("list", 20)}${e(translate(locale, "list"))}</a>
        <a class="button" href="${marketChooser()}&amp;view=map" data-chooser-view${map ? ' aria-current="page"' : ""}>${icon("map", 20)}${e(translate(locale, "map"))}</a>
      </nav>
      <button class="button" type="button" id="suggest-market" data-action="suggest-market"
        ${availableMarkets.length < 2 ? "hidden" : ""}>${icon("nearby", 17)}${e(translate(locale, "useLocation"))}</button>
    </div>
    <div id="market-status" role="status" aria-atomic="true"></div>
    ${map ? marketMap(locale) : `<ul class="coverage-list" role="list">${availableMarkets.map(market => {
      const { native, language } = markets[market];
      const name = localizedMarketName(market, locale);
      const localName = name === native ? "" : ` · <span lang="${language}">${e(native)}</span>`;
      const count = listedPoolCountLabel(locale, snapshotMarketCount(market));
      return `<li><a href="${marketHome(market)}" data-market="${market}">
        <span class="coverage-place market-place">${marketFlag(market)}<span>${e(name)}${localName}</span></span>
        <span class="coverage-count">${e(count)}</span>
      </a></li>`;
    }).join("")}</ul>`}
  </div>`;
}

export function updateMarketCounts(root: HTMLElement, locale: Language) {
  if (import.meta.env.DEV) return;
  for (const link of root.querySelectorAll<HTMLAnchorElement>(".market-chooser .coverage-list a[data-market]")) {
    const market = link.dataset.market ?? "";
    if (!isMarket(market) || market !== "se" && !publishedMarkets.includes(market)) continue;
    const request = liveCount(market);
    const label = link.querySelector(".coverage-count");
    void request.then(count => {
      if (count !== undefined && label?.isConnected) label.textContent = listedPoolCountLabel(locale, count);
    });
  }
}

export function updateMarketLocationStatus(root: HTMLElement, locale: Language, state: MarketLocationStatus) {
  const status = root.querySelector<HTMLElement>("#market-status");
  if (!status) return;
  root.querySelector("#suggest-market")?.setAttribute("aria-disabled", String(state === "locating"));
  const tone = state === "unavailable" || state === "failed" ? "warning" : state === "locating" ? "info" : undefined;
  const message = state === "idle" ? "" : state === "locating" ? translate(locale, "findingLocation")
    : state === "unavailable" ? translate(locale, "marketLocationUnavailable") : translate(locale, "marketSuggestionFailed");
  updateLocationStatus(status, message, tone);
}

export async function locateMarket(signal: AbortSignal): Promise<Market | "failed" | "unavailable"> {
  const geo = browserLocation();
  if (!geo || signal.aborted) return "unavailable";
  const request = new AbortController();
  const cancel = () => request.abort();
  signal.addEventListener("abort", cancel, { once: true });
  let permission: PermissionStatus | undefined;
  const checkPermission = () => {
    if (permission?.state === "denied") cancel();
  };
  try {
    void navigator.permissions?.query({ name: "geolocation" }).then(value => {
      if (request.signal.aborted) return;
      permission = value;
      checkPermission();
      if (!request.signal.aborted) permission.addEventListener("change", checkPermission, { signal: request.signal });
    }).catch(() => {});
  } catch {
    // A browser can provide location even without Permissions API support.
  }
  try {
    const [fix, { suggestMarket }] = await Promise.all([
      new Promise<LocationFix | undefined>(resolve => {
        const stop = acquireLocation(geo, resolve, () => resolve(undefined), () => permission?.state);
        request.signal.addEventListener("abort", () => { stop(); resolve(undefined); }, { once: true });
      }),
      import("./market-location.ts"),
    ]);
    if (!fix || request.signal.aborted || permission?.state === "denied") return "unavailable";
    const identify = ({ point: [latitude, longitude], accuracy }: LocationFix) =>
      suggestMarket({ latitude, longitude, accuracy });
    const market = identify(fix);
    if (market) return availableMarkets.includes(market) ? market : "failed";
    const result = await new Promise<Market | "failed">(resolve => {
      let stop: (() => void) | undefined;
      let found = false;
      stop = refineLocation(geo, fix, improved => {
        const suggestion = identify(improved);
        if (!suggestion) return;
        found = true;
        resolve(availableMarkets.includes(suggestion) ? suggestion : "failed");
        stop?.();
      }, () => resolve("failed"));
      if (found) stop?.();
      else if (stop) request.signal.addEventListener("abort", stop, { once: true });
    });
    checkPermission();
    return request.signal.aborted ? "unavailable" : result;
  } catch {
    return "failed";
  } finally {
    signal.removeEventListener("abort", cancel);
    cancel();
  }
}
