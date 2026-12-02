import type { Language, Message } from "./i18n";

export const languageFlags: Record<Language, string> = {
  da: "dk", de: "de", en: "gb", es: "es", fr: "fr", is: "is", it: "it", ja: "jp",
  nl: "nl", nb: "no", pl: "pl", fi: "fi", "pt-BR": "br", "pt-PT": "pt", sv: "se", "zh-TW": "tw",
};

export type DistanceUnits = "metric" | "imperial";

export function formatLengths(metres: readonly number[], locale: Language, units: DistanceUnits) {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const imperial = units === "imperial";
  return metres.map(length => number.format(imperial ? length / 0.3048 : length)).join("/") + (imperial ? " ft" : " m");
}

export function installGuidance(nav: Pick<Navigator, "userAgent" | "platform" | "maxTouchPoints">, installed: boolean): Message {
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
  if (chrome) return "installDesktop";
  if (/Macintosh/iu.test(agent) && safari) return "installMac";
  return "installOther";
}
