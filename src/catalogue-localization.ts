import type { Language } from "./i18n";
import { reviewedSource } from "./source-reviewed";
import { localizedSource as localizedBaseSource, sourceTextIsOriginal } from "./source-text";

let phrases: typeof import("./catalogue-phrases") | undefined;
let loading = false;

export async function loadCataloguePhrases(locale: Language, onReady: () => void) {
  if (locale === "sv" || phrases || loading) return;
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
  if (locale === "sv" || sourceTextIsOriginal()) return { text, lang: "sv" } as const;
  const phrase = phrases?.reviewedCatalogueEnglish(text);
  const translation = locale === "en" ? phrase : reviewedSource(phrase, locale);
  return translation ? { text: translation, lang: locale } : localizedBaseSource(text, locale, reviewedOnly);
}
