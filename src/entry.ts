import "./style.css";
import { escape as e } from "./html.ts";
import { availableMarkets, base, isMarket, localizedMarketName, marketFlag, marketHome, marketPreferenceKey, marketRoute, markets } from "./markets.ts";
import { resolveLanguage, translate, type Message } from "./i18n.ts";
import { settingsPreferenceKey } from "./preferences.ts";
import { watchForAppUpdates } from "./updates.ts";

const params = new URLSearchParams(location.search);
const route = marketRoute(location.pathname);
const selection = location.pathname === base && (params.has("choose") ||
  availableMarkets.length > 1 && !location.search && !location.hash);

if (selection || !availableMarkets.includes(route.market)) {
  let preferred = "";
  try { preferred = localStorage.getItem(marketPreferenceKey) ?? ""; } catch {}
  if (selection && !params.has("choose") && isMarket(preferred) && availableMarkets.includes(preferred)) {
    location.replace(marketHome(preferred));
  } else {
    let preference = "auto";
    try { preference = JSON.parse(localStorage.getItem(settingsPreferenceKey) || "{}")?.language ?? "auto"; } catch {}
    const locale = resolveLanguage(preference, navigator.languages);
    const t = (message: Message, values?: Record<string, string>) => translate(locale, message, values);
    document.documentElement.lang = locale;
    document.title = t("chooseMarket") + " · Voltura Swim";
    const root = document.querySelector<HTMLElement>("#app")!;
    root.innerHTML = `<header class="topbar"><div class="topbar-inner"><a class="brand" href="${base}?choose=1"><img src="${base}icon.svg" width="38" height="38" alt="">Voltura Swim</a></div></header>
      <main class="page market-chooser"><div class="title"><h1>${e(t("chooseMarket"))}</h1></div>
        <button class="button" type="button" id="suggest-market">${e(t("useLocation"))}</button>
        <p id="market-status" role="status"></p>
        <ul class="coverage-list" role="list">${availableMarkets.map(market => {
          const info = markets[market];
          const label = localizedMarketName(market, locale);
          const native = label === info.native ? "" : ` · <span lang="${info.language}">${e(info.native)}</span>`;
          return `<li><a href="${marketHome(market)}" data-market="${market}"><span class="coverage-place market-place">${marketFlag(market)}<span>${e(label)}${native}</span></span><span class="market-suggestion" hidden>${e(t("suggestedMarket"))}</span></a></li>`;
        }).join("")}</ul>
      </main>`;
    root.addEventListener("click", event => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("[data-market]");
      if (link) {
        try { localStorage.setItem(marketPreferenceKey, link.dataset.market!); } catch {}
      }
    });
    const button = root.querySelector<HTMLButtonElement>("#suggest-market")!;
    const status = root.querySelector<HTMLElement>("#market-status")!;
    button.hidden = availableMarkets.length < 2;
    button.addEventListener("click", () => {
      if (!navigator.geolocation) {
        status.textContent = t("marketLocationUnavailable");
        return;
      }
      button.disabled = true;
      status.textContent = t("findingLocation");
      for (const badge of root.querySelectorAll<HTMLElement>(".market-suggestion")) badge.hidden = true;
      const fail = () => {
        button.disabled = false;
        status.textContent = t("marketSuggestionFailed");
      };
      navigator.geolocation.getCurrentPosition(async ({ coords }) => {
        try {
          const { suggestMarket } = await import("./market-location.ts");
          const market = await suggestMarket(coords);
          const badge = market && root.querySelector<HTMLElement>(`[data-market="${market}"] .market-suggestion`);
          if (!market || !badge) return fail();
          badge.hidden = false;
          status.textContent = t("marketSuggested", { market: localizedMarketName(market, locale) });
          button.disabled = false;
        } catch { fail(); }
      }, fail, { timeout: 8000, maximumAge: 0 });
    });
    watchForAppUpdates(base + "sw.js", () => {});
  }
} else {
  void import("./main.ts");
}
