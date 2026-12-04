import type { Language, Message } from "./i18n";

export const languageFlags: Record<Language, string> = {
  da: "dk", de: "de", en: "gb", es: "es", fr: "fr", is: "is", it: "it", ja: "jp",
  nl: "nl", nb: "no", pl: "pl", fi: "fi", "pt-BR": "br", "pt-PT": "pt", sv: "se", "zh-TW": "tw",
};

export type DistanceUnits = "metric" | "imperial";

export function formatLengths(metres: readonly number[], locale: Language, units: DistanceUnits) {
  const imperial = units === "imperial";
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: imperial ? 0 : 2 });
  return metres.map(length => number.format(imperial ? length / 0.3048 : length)).join("/") + (imperial ? " ft" : " m");
}

export function formatDistance(kilometres: number, locale: Language, units: DistanceUnits) {
  const metres = kilometres * 1_000;
  const miles = metres / 1_609.344;
  let value: number;
  let unit: string;
  if (units === "imperial") {
    if (miles >= 0.25) [value, unit] = [miles, "mi"];
    else [value, unit] = [metres / 0.9144, "yd"];
  } else if (metres >= 10_000 && (locale === "sv" || locale === "nb")) [value, unit] = [metres / 10_000, "mil"];
  else if (metres >= 1_000) [value, unit] = [kilometres, "km"];
  else [value, unit] = [metres, "m"];

  const digits = unit === "km" || unit === "mil" || unit === "mi" ? 2 : 0;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value) + " " + unit;
}

export function installGuidance(nav: Pick<Navigator, "userAgent" | "platform" | "maxTouchPoints">, installed: boolean, canPrompt = false): Message {
  if (installed) return "installInstalled";
  const agent = nav.userAgent;
  const embedded = /GSA\/|FBAN|FBAV|Instagram|Line\/|; wv\)|\bVersion\/.*Chrome\//iu.test(agent);
  const safari = !embedded && /Safari\//iu.test(agent) && /Version\//iu.test(agent) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/iu.test(agent);
  const chrome = !embedded && /Chrome\//iu.test(agent) && !/Edg|OPR|SamsungBrowser|Vivaldi|DuckDuckGo/iu.test(agent);
  if (/iPhone|iPad|iPod/iu.test(agent) || nav.platform === "MacIntel" && nav.maxTouchPoints > 1) {
    return !embedded && /CriOS\//iu.test(agent) ? "installIOSChrome" : safari ? "ios" : "installIOSOther";
  }
  if (/Android/iu.test(agent)) return chrome ? "android" : "installAndroidOther";
  if (/Edg\//iu.test(agent)) return "installEdge";
  if (chrome) return canPrompt ? "installDesktopPrompt" : "installDesktop";
  if (/Macintosh/iu.test(agent) && safari) return "installMac";
  return "installOther";
}
