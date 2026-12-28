import names from "../data/catalogue-localized/common.json" with { type: "json" };
import phrases from "../data/catalogue-english.json" with { type: "json" };

const phraseKey = (text: string) => text.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
const english = new Map(Object.entries(phrases).map(([original, translation]) => [phraseKey(original), translation]));

export function reviewedCatalogueName(text: string) {
  return Object.hasOwn(names, text) ? text : undefined;
}

export function reviewedCatalogueEnglish(text: string) {
  const key = phraseKey(text);
  const week = key.match(/^kombibassängen · vecka (\d{1,2}) \(pdf\)$/u)?.[1];
  const guestPrice = key.match(/^gästbiljett kostar (\d{1,4}) kr\.$/u)?.[1];
  const freeAge = key.match(/^barn och unga under (\d{1,2}) år badar gratis i målsmans sällskap\.$/u)?.[1];
  return english.get(key) ?? (week && `Combination pool · week ${week} (PDF)`)
    ?? (guestPrice && `Guest admission costs SEK ${guestPrice}.`)
    ?? (freeAge && `Under-${freeAge}s swim free when accompanied by a parent or guardian.`);
}
