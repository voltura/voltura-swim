import phrases from "../data/catalogue-english.json" with { type: "json" };

const phraseKey = (text: string) => text.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
const english = new Map(Object.entries(phrases).map(([original, translation]) => [phraseKey(original), translation]));

export function reviewedCatalogueEnglish(text: string) {
  const key = phraseKey(text);
  const week = key.match(/^kombibassängen · vecka (\d{1,2}) \(pdf\)$/u)?.[1];
  return english.get(key) ?? (week && `Combination pool · week ${week} (PDF)`);
}
