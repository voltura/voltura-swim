import type { Language } from "./i18n.ts";

export const markets = {
  se: { name: "Sweden", native: "Sverige", language: "sv", zone: "Europe/Stockholm", currency: "SEK", centre: [59.33, 18.02], region: "Län", municipality: "Kommun" },
  ax: { name: "Åland", native: "Åland", language: "sv", zone: "Europe/Mariehamn", currency: "EUR", centre: [60.10, 19.94], region: "Landskap", municipality: "Kommun" },
  no: { name: "Norway", native: "Norge", language: "nb", zone: "Europe/Oslo", currency: "NOK", centre: [59.91, 10.75], region: "Fylke", municipality: "Kommune" },
  fi: { name: "Finland", native: "Suomi", language: "fi", zone: "Europe/Helsinki", currency: "EUR", centre: [60.17, 24.94], region: "Maakunta / landskap", municipality: "Kunta / kommun" },
  dk: { name: "Denmark", native: "Danmark", language: "da", zone: "Europe/Copenhagen", currency: "DKK", centre: [55.68, 12.57], region: "Region", municipality: "Kommune" },
  is: { name: "Iceland", native: "Ísland", language: "is", zone: "Atlantic/Reykjavik", currency: "ISK", centre: [64.15, -21.94], region: "Landsvæði", municipality: "Sveitarfélag" },
} as const satisfies Record<string, { name: string; native: string; language: Language; zone: string; currency: string;
  centre: readonly [number, number]; region: string; municipality: string }>;

export type Market = keyof typeof markets;
export const marketPreferenceKey = "voltura-swim-market";
export const isMarket = (value: string): value is Market => Object.hasOwn(markets, value);
export const base = import.meta.env?.BASE_URL ?? "/";
export const publishedMarkets = (import.meta.env?.VITE_SWIM_PUBLISHED_MARKETS ?? "").split(",")
  .filter((id: string): id is Market => isMarket(id) && id !== "se") as Market[];
export const availableMarkets: Market[] = import.meta.env?.DEV || import.meta.env?.VITE_SWIM_PILOTS === "1"
  ? Object.keys(markets) as Market[] : ["se", ...publishedMarkets];
export const marketHome = (market: Market) => base + market + "/";
export const marketChooser = () => base + "?choose=1";
export function saveMarketPreference(market: Market) {
  try { localStorage.setItem(marketPreferenceKey, market); } catch {}
}
export function preferredMarket() {
  try {
    const value = localStorage.getItem(marketPreferenceKey) ?? "";
    if (isMarket(value) && availableMarkets.includes(value)) return value;
  } catch {}
}

export function isMarketChooser() {
  return !availableMarkets.includes(marketRoute(location.pathname).market) ||
    location.pathname === base && (new URLSearchParams(location.search).has("choose") ||
      availableMarkets.length > 1 && !location.search && !location.hash);
}
// Keep names consistent in browsers with limited locale data and in generated pages.
const marketNameIndex = { se: 0, ax: 1, no: 2, fi: 3, dk: 4, is: 5 } as const;
const marketNames = {
  en: ["Sweden", "Åland Islands", "Norway", "Finland", "Denmark", "Iceland"],
  da: ["Sverige", "Åland", "Norge", "Finland", "Danmark", "Island"],
  de: ["Schweden", "Ålandinseln", "Norwegen", "Finnland", "Dänemark", "Island"],
  es: ["Suecia", "Islas Åland", "Noruega", "Finlandia", "Dinamarca", "Islandia"],
  fi: ["Ruotsi", "Ahvenanmaa", "Norja", "Suomi", "Tanska", "Islanti"],
  fr: ["Suède", "Îles Åland", "Norvège", "Finlande", "Danemark", "Islande"],
  is: ["Svíþjóð", "Álandseyjar", "Noregur", "Finnland", "Danmörk", "Ísland"],
  it: ["Svezia", "Isole Åland", "Norvegia", "Finlandia", "Danimarca", "Islanda"],
  ja: ["スウェーデン", "オーランド諸島", "ノルウェー", "フィンランド", "デンマーク", "アイスランド"],
  nb: ["Sverige", "Åland", "Norge", "Finland", "Danmark", "Island"],
  nl: ["Zweden", "Ålandeilanden", "Noorwegen", "Finland", "Denemarken", "IJsland"],
  pl: ["Szwecja", "Wyspy Alandzkie", "Norwegia", "Finlandia", "Dania", "Islandia"],
  "pt-BR": ["Suécia", "Ilhas Åland", "Noruega", "Finlândia", "Dinamarca", "Islândia"],
  "pt-PT": ["Suécia", "Ilhas Åland", "Noruega", "Finlândia", "Dinamarca", "Islândia"],
  sv: ["Sverige", "Åland", "Norge", "Finland", "Danmark", "Island"],
  "zh-TW": ["瑞典", "奧蘭群島", "挪威", "芬蘭", "丹麥", "冰島"],
} satisfies Record<Language, readonly [string, string, string, string, string, string]>;

export const localizedMarketName = (market: Market, locale: Language) => marketNames[locale][marketNameIndex[market]];
export const marketFlag = (market: Market, assetBase = base) =>
  `<img class="market-flag" src="${assetBase}flags/${market}.svg" width="32" height="24" alt="">`;

export function marketRoute(pathname: string) {
  const relative = pathname.slice(base.length);
  const slash = relative.indexOf("/");
  const first = slash === -1 ? relative : relative.slice(0, slash);
  if (!isMarket(first) || slash === -1) return { market: "se" as Market, explicit: false, path: relative };
  return { market: first, explicit: true, path: relative.slice(slash + 1) };
}

export const activeMarket = marketRoute(globalThis.location?.pathname ?? base).market;
export const marketInfo = markets[activeMarket];

export function marketLanguage(path: string, market: Market): Language | undefined {
  const prefix = path.split("/")[0];
  return prefix === markets[market].language || market === "fi" && prefix === "sv" ? prefix : undefined;
}
