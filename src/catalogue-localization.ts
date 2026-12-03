import { reviewedCatalogueEnglish } from "./catalogue-phrases";
import type { Language } from "./i18n";
import { reviewedSource } from "./source-reviewed";
import { localizedSource as localizedBaseSource, sourceTextIsOriginal } from "./source-text";

export function localizedSource(text: string, locale: Language, reviewedOnly = false) {
  if (locale === "sv" || sourceTextIsOriginal()) return { text, lang: "sv" } as const;
  const phrase = reviewedCatalogueEnglish(text);
  const translation = locale === "en" ? phrase : reviewedSource(phrase, locale);
  return translation ? { text: translation, lang: locale } : localizedBaseSource(text, locale, reviewedOnly);
}
