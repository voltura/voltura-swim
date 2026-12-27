import type { Language } from "./i18n";
import { danishListingCopy } from "./danish-listing-copy";
import { activeMarket, marketInfo } from "./markets";
import { poolLabel } from "./pool-labels";
import { reviewedSource } from "./source-reviewed";
import { localizedSource as localizedBaseSource, sourceTextIsOriginal } from "./source-text";

let phrases: typeof import("./catalogue-phrases") | undefined;
let loading = false;

export async function loadCataloguePhrases(locale: Language, onReady: () => void) {
  if (locale === marketInfo.language || phrases || loading) return;
  loading = true;
  try {
    phrases = await import("./catalogue-phrases");
  } catch {
    // Keep source text readable if the visitor loses connectivity before offline setup finishes.
    return;
  } finally {
    loading = false;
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
  const translation = locale === "en" ? phrase : reviewedSource(phrase, locale);
  return translation ? { text: translation, lang: locale } : localizedBaseSource(text, locale, reviewedOnly || loading);
}

export function localizedPoolLabel(text: string, locale: Language, reviewedOnly = false) {
  const translated = !sourceTextIsOriginal() && poolLabel(text, locale, marketInfo.language);
  return translated ? { text: translated, lang: locale } : localizedSource(text, locale, reviewedOnly);
}
