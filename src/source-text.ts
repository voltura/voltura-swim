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

const incomplete = new Set<Language>();
let sequence = 0, currentRelease = "";
let pending: { locale: Language; promise: Promise<void> } | undefined;

export async function refreshSourceText(locale: Language, release: string, changed: () => void) {
  if (release === currentRelease && pending?.locale === locale) return pending.promise;
  const request = ++sequence;
  pending = undefined;
  if (release !== currentRelease) {
    sourceTexts.clear();
    incomplete.clear();
    currentRelease = release;
  }
  if (!release || locale === marketInfo.language || sourceTexts.has(locale) && !incomplete.has(locale)) return;
  let partial = false;
  const promise = sourceDictionary(release, locale, () => {
    if (request === sequence) changed();
  }, () => { partial = true; }).then(entries => {
    if (request !== sequence || !entries) return;
    if (partial) {
      incomplete.add(locale);
      sourceTexts.set(locale, new Map([...(sourceTexts.get(locale) ?? []), ...entries]));
    } else {
      incomplete.delete(locale);
      sourceTexts.set(locale, entries);
    }
  }).catch(() => { /* Keep the last readable entries until the next catalogue check. */ });
  pending = { locale, promise };
  try { await promise; }
  finally { if (request === sequence) pending = undefined; }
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
