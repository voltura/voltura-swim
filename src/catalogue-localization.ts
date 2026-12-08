import type { Language } from "./i18n";
import { marketInfo } from "./markets";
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
  if (locale === marketInfo.language || sourceTextIsOriginal()) return { text, lang: marketInfo.language };
  const phrase = phrases?.reviewedCatalogueEnglish(text);
  const translation = locale === "en" ? phrase : reviewedSource(phrase, locale);
  return translation ? { text: translation, lang: locale } : localizedBaseSource(text, locale, reviewedOnly);
}
