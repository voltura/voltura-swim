import { activeMarket, marketInfo } from "./markets";
import { sourceDictionary } from "./live-catalogue";
import type { Language } from "./i18n";
import { englishForSource } from "./source-english";
import { reviewedSource } from "./source-reviewed";

const sourceTexts = new Map<Language, Map<string, string>>();
let original = false;

export function sourceTextIsOriginal() {
  return original;
}

export function toggleSourceOriginal() {
  original = !original;
}

let sequence = 0, currentRelease = "";
export async function refreshSourceText(locale: Language, release: string, changed: () => void) {
  const request = ++sequence;
  if (release !== currentRelease) { sourceTexts.clear(); currentRelease = release; }
  if (!release || locale === marketInfo.language || sourceTexts.has(locale)) return;
  try {
    const entries = await sourceDictionary(release, locale, () => { if (request === sequence) changed(); });
    if (request === sequence && entries) sourceTexts.set(locale, entries);
  } catch {
    // Keep the last locale catalogue while offline or when the translation refresh fails.
  }
}

export function localizedSource(text: string, locale: Language, reviewedOnly = false) {
  if (activeMarket !== "se" && activeMarket !== "ax") {
    const translation = !original && sourceTexts.get(locale)?.get(text);
    return translation ? { text: translation, lang: locale } : { text, lang: marketInfo.language };
  }
  if (original || locale === "sv") return { text, lang: "sv" } as const;
  const english = englishForSource(text);
  const translation = (locale === "en" ? english : reviewedSource(english, locale))
    ?? (reviewedOnly ? undefined : sourceTexts.get(locale)?.get(text));
  return translation ? { text: translation, lang: locale } : { text, lang: "sv" } as const;
}
