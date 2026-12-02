import { base } from "./html";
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

export async function refreshSourceText(locale: Language) {
  if (locale === "sv") return;
  try {
    const response = await fetch(`${base}data/source-text/${locale}.v1.json`, { cache: "no-cache" });
    if (!response.ok) return;
    const data = await response.json() as { version: number; locale: string; texts: Record<string, unknown> };
    if (data.version !== 1 || data.locale !== locale || !data.texts || typeof data.texts !== "object" || Array.isArray(data.texts)) return;
    const entries = Object.entries(data.texts).filter((entry): entry is [string, string] => typeof entry[1] === "string" && !!entry[1]);
    sourceTexts.set(locale, new Map(entries));
  } catch {
    // Keep the last locale catalogue while offline or when the translation refresh fails.
  }
}

export function localizedSource(text: string, locale: Language, reviewedOnly = false) {
  if (original || locale === "sv") return { text, lang: "sv" } as const;
  const english = englishForSource(text);
  const translation = (locale === "en" ? english : reviewedSource(english, locale))
    ?? (reviewedOnly ? undefined : sourceTexts.get(locale)?.get(text));
  return translation ? { text: translation, lang: locale } : { text, lang: "sv" } as const;
}
