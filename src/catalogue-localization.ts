import type { Language } from "./i18n";
import { danishListingCopy } from "./danish-listing-copy";
import { activeMarket, marketInfo } from "./markets";
import { poolLabel } from "./pool-labels";
import { reviewedSource } from "./source-reviewed";
import { localizedSource as localizedBaseSource, sourceTextIsOriginal } from "./source-text";

let phrases: typeof import("./catalogue-phrases") | undefined;
const loading = new Set<Language>();
const labels = new Map<Language, Map<string, string>>();

export async function loadCataloguePhrases(locale: Language, onReady: () => void) {
  if (locale === marketInfo.language || loading.has(locale)) return;
  const additional = activeMarket === "se" && locale !== "en" && !labels.has(locale);
  if (phrases && !additional) return;
  loading.add(locale);
  let firstVisit: ServiceWorkerContainer | undefined;
  if (additional && import.meta.env?.PROD) {
    // Denied worker storage must not block importing the requested language.
    try {
      const workers = navigator.serviceWorker;
      if (workers && !workers.controller) firstVisit = workers;
    } catch { /* Continue without the optional offline cache hint. */ }
  }
  // Load only the requested language. A previous release may have cached an
  // incorrect automatic translation. Either asset can still work offline.
  await Promise.allSettled([
    !phrases && import("./catalogue-phrases").then(module => { phrases = module; }),
    additional && import(`../data/catalogue-localized/label-${locale}.json`, { with: { type: "json" } })
      .then(module => { labels.set(locale, new Map(Object.entries(module.default))); }),
  ]);
  loading.delete(locale);
  if (firstVisit && labels.has(locale)) {
    // The module may have loaded before the first worker could intercept it.
    void firstVisit.ready.then(registration => registration.active?.postMessage({ type: "CACHE_LANGUAGE", locale }))
      .catch(() => {});
  }
  onReady();
}

export function localizedSource(text: string, locale: Language, reviewedOnly = false) {
  if (activeMarket === "dk" && !sourceTextIsOriginal() && (locale !== "da" || text === "Simbassäng")) {
    const translation = danishListingCopy(text, locale);
    if (translation) return { text: translation, lang: locale };
  }
  if (locale === marketInfo.language || sourceTextIsOriginal()) return { text, lang: marketInfo.language };
  const phrase = phrases?.reviewedCatalogueEnglish(text);
  const translation = labels.get(locale)?.get(text)
    ?? (activeMarket === "se" && locale !== "en" ? phrases?.reviewedBooking(text, locale) : undefined)
    ?? (locale === "en" ? phrase : reviewedSource(phrase, locale))
    ?? (activeMarket === "se" ? phrases?.reviewedCatalogueName(text) : undefined);
  return translation ? { text: translation, lang: locale } : localizedBaseSource(text, locale, reviewedOnly || loading.has(locale));
}

export function localizedPoolLabel(text: string, locale: Language, reviewedOnly = false) {
  const translated = !sourceTextIsOriginal() && poolLabel(text, locale, marketInfo.language);
  return translated ? { text: translated, lang: locale } : localizedSource(text, locale, reviewedOnly);
}
